"use client";

import { Cinzel, Cormorant_Garamond } from "next/font/google";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mythFor } from "@/content/slideshow/myth";
import type { Lang } from "@/i18n/config";
import { MythScene } from "./MythScenes";

type Phase = "idle" | "playing" | "done";

/* Roman capitals for the names, a soft old-style serif for the phrases. */
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600"], display: "swap", variable: "--font-cinzel" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], display: "swap", variable: "--font-cormorant" });

const copy = {
  en: {
    title: "Who was Elara?",
    sub: "A Greek myth in three minutes",
    play: "Play",
    pause: "Pause",
    prev: "Previous chapter",
    next: "Next chapter",
    chapter: "Chapter",
    chaptersLabel: "Chapters",
    replay: "Replay",
    narrated: "Narrated.",
    rotate: "Best viewed with the phone turned sideways.",
    keys: "Space play/pause · ← → chapters · C captions · M mute · F fullscreen",
    sound: "Sound",
    muted: "Muted",
    fullscreen: "Fullscreen",
    error: "The narration could not be loaded. Check your connection and reload the page.",
  },
  es: {
    title: "¿Quién fue Elara?",
    sub: "Un mito griego en tres minutos",
    play: "Reproducir",
    pause: "Pausa",
    prev: "Capítulo anterior",
    next: "Capítulo siguiente",
    chapter: "Capítulo",
    chaptersLabel: "Capítulos",
    replay: "Repetir",
    narrated: "Con narración.",
    rotate: "Mejor con el móvil girado en horizontal.",
    keys: "Espacio reproducir/pausa · ← → capítulos · C subtítulos · M silencio · F pantalla completa",
    sound: "Sonido",
    muted: "Silenciado",
    fullscreen: "Pantalla completa",
    error: "No se pudo cargar la narración. Comprueba tu conexión y recarga la página.",
  },
  de: {
    title: "Wer war Elara?",
    sub: "Ein griechischer Mythos in drei Minuten",
    play: "Abspielen",
    pause: "Pause",
    prev: "Vorheriges Kapitel",
    next: "Nächstes Kapitel",
    chapter: "Kapitel",
    chaptersLabel: "Kapitel",
    replay: "Nochmal",
    narrated: "Mit Erzählstimme.",
    rotate: "Am besten mit quer gehaltenem Handy ansehen.",
    keys: "Leertaste Abspielen/Pause · ← → Kapitel · C Untertitel · M Ton aus · F Vollbild",
    sound: "Ton",
    muted: "Stumm",
    fullscreen: "Vollbild",
    error: "Die Erzählung konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.",
  },
};

/* The scene is drawn once per chapter; this keeps a chapter's drawing from re-rendering every frame. */
const Scene = memo(MythScene);

export function MythShow({ lang = "en" }: { lang?: Lang }) {
  const t = copy[lang];
  const { audio: MYTH_AUDIO, seconds: MYTH_SECONDS, chapters: mythChapters } = useMemo(() => mythFor(lang), [lang]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [now, setNow] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [failed, setFailed] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const [clean, setClean] = useState(false);
  const [canFs, setCanFs] = useState(false);
  /* ?still=<chapter>@<seconds> freezes one frame, for checking the pictures without the audio. */
  const [still, setStill] = useState(false);
  /* The chapter on screen, and how far into it the audio already was when its scene mounted. */
  const [scene, setScene] = useState<{ i: number; offset: number; run: number }>({ i: 0, offset: 0, run: 0 });
  /* The chapter that has just been replaced, kept for a moment so it fades out. */
  const [leaving, setLeaving] = useState<{ i: number; offset: number; id: number } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sceneRef = useRef(scene);
  const leaveId = useRef(0);

  const last = mythChapters.length - 1;

  useEffect(() => {
    let cancelled = false;
    /* Read the address bar and the browser's abilities once the page is on screen. */
    queueMicrotask(() => {
      if (cancelled) return;
      const q = new URLSearchParams(window.location.search);
      setClean(q.get("clean") === "1");
      setCanFs(Boolean(document.fullscreenEnabled));
      const m = /^(\d+)@([\d.]+)$/.exec(q.get("still") ?? "");
      if (m) {
        const i = Math.min(last, Math.max(0, Number(m[1]) - 1));
        const next = { i, offset: Number(m[2]), run: 1 };
        sceneRef.current = next;
        setScene(next);
        setNow(mythChapters[i].start + next.offset);
        setStill(true);
        setPaused(true);
        setPhase("playing");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [last, mythChapters]);

  const chapterAt = useCallback((time: number) => {
    let i = 0;
    while (i < last && mythChapters[i + 1].start <= time + 0.02) i++;
    return i;
  }, [last, mythChapters]);

  /* Show the chapter that matches the audio. A chapter's drawing restarts when the chapter changes. */
  const syncScene = useCallback((time: number) => {
    const i = chapterAt(time);
    if (i !== sceneRef.current.i) {
      const prev = sceneRef.current;
      const next = { i, offset: Math.max(0, time - mythChapters[i].start), run: prev.run + 1 };
      sceneRef.current = next;
      leaveId.current += 1;
      setLeaving({ ...prev, id: leaveId.current });
      setScene(next);
    }
  }, [chapterAt, mythChapters]);

  /* Read the clock while the audio plays. Cheap: state changes only when the time moves a visible step. */
  useEffect(() => {
    if (phase !== "playing" || still) return;
    let raf = 0;
    let lastShown = -1;
    const tick = () => {
      const a = audioRef.current;
      if (a) {
        const time = a.currentTime;
        if (Math.abs(time - lastShown) >= 0.08) {
          lastShown = time;
          setNow(time);
        }
        syncScene(time);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, still, syncScene]);

  useEffect(() => {
    const a = audioRef.current;
    if (a) a.muted = muted;
  }, [muted]);

  const play = () => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = muted;
    /* Called from a tap, which phones accept as permission to play sound. */
    const p = a.play();
    if (p) p.catch(() => setFailed(true));
  };

  const goTo = useCallback((i: number) => {
    const a = audioRef.current;
    if (!a) return;
    const c = Math.max(0, Math.min(last, i));
    a.currentTime = mythChapters[c].start;
    setNow(mythChapters[c].start);
    sceneRef.current = { i: -1, offset: 0, run: sceneRef.current.run };
    syncScene(mythChapters[c].start);
    leaveId.current += 1;
    setLeaving(null);
    setPhase("playing");
    setPaused(false);
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last, syncScene]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (phase === "idle" || phase === "done") goTo(0);
    else if (paused) {
      setPaused(false);
      a.play().catch(() => undefined);
    } else {
      setPaused(true);
      a.pause();
    }
  }, [phase, paused, goTo]);

  const fullscreen = () => {
    const el = stageRef.current?.parentElement;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") goTo(scene.i + 1);
      else if (e.key === "ArrowLeft") goTo(scene.i - 1);
      else if (e.key === "f") fullscreen();
      else if (e.key === "c") setCaptions((c) => !c);
      else if (e.key === "m") setMuted((m) => !m);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const poke = () => {
    setUiVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setUiVisible(false), 2600);
  };

  const chapter = mythChapters[scene.i];
  const sentence = useMemo(() => {
    let i = 0;
    while (i + 1 < chapter.sentences.length && chapter.sentences[i + 1].at <= now + 0.05) i++;
    return i;
  }, [chapter, now]);

  const showUi = !clean && (uiVisible || paused || phase !== "playing");
  const stalled = paused || buffering;

  return (
    <div className={`show myth ${cinzel.variable} ${cormorant.variable}${stalled ? " is-paused" : ""}${showUi ? " ui-on" : ""}`} onMouseMove={poke} onClick={poke}>
      <audio
        ref={audioRef}
        src={MYTH_AUDIO}
        preload="auto"
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onCanPlay={() => setBuffering(false)}
        onEnded={() => {
          setPhase("done");
          setNow(MYTH_SECONDS);
        }}
        onError={() => setFailed(true)}
      />
      <div className="show-stage" ref={stageRef}>
        {phase !== "idle" ? (
          <>
            {leaving ? (
              <div key={`leave${leaving.id}`} className="myth-leave" onAnimationEnd={() => setLeaving((l) => (l && l.id === leaving.id ? null : l))}>
                <Scene i={leaving.i} offset={leaving.offset} lang={lang} />
              </div>
            ) : null}
            <Scene key={`scene${scene.run}-${phase === "done" ? "d" : "p"}`} i={scene.i} offset={scene.offset} lang={lang} />
            <div className="show-title" key={`t${scene.i}`}>
              <span>{String(chapter.n).padStart(2, "0")}</span> {chapter.title}
            </div>
            {captions && phase === "playing" ? (
              <p className="show-caption" key={`c${scene.i}-${sentence}`}>{chapter.sentences[sentence].text}</p>
            ) : null}
          </>
        ) : (
          <MythScene i={-1} offset={0} lang={lang} />
        )}

        {phase === "idle" ? (
          <div className="show-start">
            <p className="eyebrow">ELARA</p>
            <h1>{t.title}</h1>
            <p className="show-start-sub">{t.sub}</p>
            <button type="button" className="show-play" onClick={() => goTo(0)} aria-label={t.play}>
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
              {t.play}
            </button>
            <p className="show-start-note">{failed ? t.error : t.narrated}</p>
            <p className="show-start-rotate">{t.rotate}</p>
            <p className="show-start-keys">{t.keys}</p>
          </div>
        ) : null}

        {phase === "done" ? (
          <div className="show-end">
            <button type="button" className="show-play" onClick={() => goTo(0)}>{t.replay}</button>
          </div>
        ) : null}

        {failed && phase !== "idle" ? <p className="myth-error">{t.error}</p> : null}

        {phase !== "idle" ? (
          <div className="show-ui">
            <div className="show-segments" role="tablist" aria-label={t.chaptersLabel}>
              {mythChapters.map((c, i) => {
                const done = phase === "done" || i < scene.i;
                const live = i === scene.i;
                const frac = live ? Math.min(1, Math.max(0, (now - c.start) / (c.end - c.start))) : 0;
                return (
                  <button
                    key={c.n}
                    type="button"
                    role="tab"
                    aria-selected={live}
                    aria-label={`${t.chapter} ${c.n}: ${c.title}`}
                    className={done ? "seg done" : live ? "seg now" : "seg"}
                    onClick={() => goTo(i)}
                  >
                    <i style={{ width: done ? "100%" : live ? `${frac * 100}%` : "0%" }} />
                  </button>
                );
              })}
            </div>
            <div className="show-buttons">
              <button type="button" onClick={() => goTo(scene.i - 1)} aria-label={t.prev}>‹</button>
              <button type="button" onClick={toggle} aria-label={paused ? t.play : t.pause}>{paused ? "▶" : "❚❚"}</button>
              <button type="button" onClick={() => goTo(scene.i + 1)} aria-label={t.next}>›</button>
              <span className="show-mode">{formatTime(now)} / {formatTime(MYTH_SECONDS)}</span>
              <button type="button" onClick={() => setCaptions((c) => !c)} aria-pressed={captions}>CC</button>
              <button type="button" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>{muted ? t.muted : t.sound}</button>
              {canFs ? <button type="button" onClick={fullscreen}>{t.fullscreen}</button> : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
}
