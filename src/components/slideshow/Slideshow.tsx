"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { AUDIO_DIR, narratedSeconds, slidesByLang, type Slide } from "@/content/slideshow";
import type { Lang } from "@/i18n/config";
import { Scene as SecurityScene } from "./Scenes";

type Phase = "idle" | "playing" | "done";
type Mode = "audio" | "timer";

const TAIL_MS = 450;

const copy = {
  en: {
    title: "Why Elara is secure",
    slides: "slides",
    about: "about",
    minutes: "minutes",
    play: "Play",
    pause: "Pause",
    prev: "Previous slide",
    next: "Next slide",
    slide: "Slide",
    slidesLabel: "Slides",
    checking: "Checking for narration clips…",
    narrated: "Narrated.",
    soon: "Spoken narration is coming soon. For now the slides play with captions.",
    partial: "Narration is being added. Slides without audio play with captions.",
    rotate: "Best viewed with the phone turned sideways.",
    keys: "Space play/pause · ← → slides · C captions · M mute · F fullscreen",
    sound: "Sound",
    muted: "Muted",
    fullscreen: "Fullscreen",
    tapSound: "Tap for sound",
    replay: "Replay",
    audio: "audio",
    timer: "timer",
    english: "",
  },
  es: {
    title: "Por qué Elara es segura",
    slides: "diapositivas",
    about: "unos",
    minutes: "minutos",
    play: "Reproducir",
    pause: "Pausar",
    prev: "Diapositiva anterior",
    next: "Diapositiva siguiente",
    slide: "Diapositiva",
    slidesLabel: "Diapositivas",
    checking: "Buscando los clips de narración…",
    narrated: "Con narración.",
    soon: "La narración hablada llegará pronto. Por ahora, las diapositivas se reproducen con subtítulos.",
    partial: "Se está añadiendo la narración. Las diapositivas sin audio se reproducen con subtítulos.",
    rotate: "Se ve mejor con el teléfono en horizontal.",
    keys: "Espacio reproducir/pausar · ← → diapositivas · C subtítulos · M silenciar · F pantalla completa",
    sound: "Sonido",
    muted: "Silenciado",
    fullscreen: "Pantalla completa",
    tapSound: "Toca para activar el sonido",
    replay: "Repetir",
    audio: "audio",
    timer: "temporizador",
    english: "Algunas partes se narran en inglés hasta que esté lista la versión española.",
  },
  de: {
    title: "Warum Elara sicher ist",
    slides: "Folien",
    about: "etwa",
    minutes: "Minuten",
    play: "Abspielen",
    pause: "Pause",
    prev: "Vorherige Folie",
    next: "Nächste Folie",
    slide: "Folie",
    slidesLabel: "Folien",
    checking: "Suche nach Sprachaufnahmen…",
    narrated: "Mit Erzählstimme.",
    soon: "Die gesprochene Erzählung folgt bald. Bis dahin laufen die Folien mit Untertiteln.",
    partial: "Die Erzählstimme wird gerade ergänzt. Folien ohne Ton laufen mit Untertiteln.",
    rotate: "Am besten mit quer gehaltenem Handy ansehen.",
    keys: "Leertaste Abspielen/Pause · ← → Folien · C Untertitel · M Ton aus · F Vollbild",
    sound: "Ton",
    muted: "Stumm",
    fullscreen: "Vollbild",
    tapSound: "Tippen für Ton",
    replay: "Nochmal",
    audio: "Audio",
    timer: "Timer",
    english: "Einige Teile werden auf Englisch erzählt, bis die deutsche Fassung fertig ist.",
  },
} satisfies Record<Lang, Record<string, string>>;

type SceneProps = { n: number; lang?: Lang; warp: (d: number) => number };

/** One narrated show: its slides, where its clips live, and the scenes that illustrate them. */
export type ShowConfig = {
  title?: string;
  slides: Slide[];
  /** English slides, used to map scene cues onto other languages' sentence timings. */
  enSlides: Slide[];
  audioDir: string;
  seconds: number;
  /** Hide the "N slides · about M minutes" line on the start card. */
  hideMeta?: boolean;
  /** Start with captions off (for shows whose slides already show the spoken text). */
  captionsOff?: boolean;
  /** When the show ends, hold the last slide in its final state instead of replaying its animations. */
  finalStill?: boolean;
  Scene: ComponentType<SceneProps>;
};

const securityShow = (lang: Lang): ShowConfig => ({
  slides: slidesByLang[lang],
  enSlides: slidesByLang.en,
  audioDir: AUDIO_DIR,
  seconds: narratedSeconds(lang),
  Scene: SecurityScene,
});

/**
 * Maps a time in the English scripted narration to the matching time in the clip being played.
 * English clips are stretched evenly (k). Other languages follow their own sentence timings,
 * so each picture still lands on the sentence it illustrates.
 */
function makeWarp(show: ShowConfig, lang: Lang, index: number, k: number): (d: number) => number {
  if (lang === "en") return (d) => d * k;
  const en = show.enSlides[index];
  const to = show.slides[index];
  const from = [0, ...en.at, en.seconds];
  const target = [0, ...to.at, to.seconds];
  if (en.at.length !== to.at.length) return (d) => (d * to.seconds) / en.seconds;
  return (d) => {
    let i = 0;
    while (i + 2 < from.length && from[i + 1] <= d) i++;
    const span = from[i + 1] - from[i] || 1;
    return target[i] + ((d - from[i]) / span) * (target[i + 1] - target[i]);
  };
}

export function Slideshow({ lang, show: given }: { lang: Lang; show?: ShowConfig }) {
  const t = copy[lang];
  const show = given ?? securityShow(lang);
  const { slides, audioDir: AUDIO, Scene } = show;
  const [phase, setPhase] = useState<Phase>("idle");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(!show.captionsOff);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<Mode>("audio");
  /* Per slide: the clip to play (own language first, then English), or null when neither exists. */
  const [srcs, setSrcs] = useState<(string | null)[] | null>(null);
  const [uiVisible, setUiVisible] = useState(true);
  const [clean, setClean] = useState(false);
  /* Scene time scale: real clip length / scripted length. null until known, so the scene starts with the audio. */
  const [k, setK] = useState<number | null>(null);
  /* Mobile browsers can refuse to start audio; the viewer then gets a "tap for sound" button. */
  const [blocked, setBlocked] = useState(false);
  const [canFs, setCanFs] = useState(false);
  /* Bumped on every jump, so choosing the slide already showing restarts it instead of blanking it. */
  const [run, setRun] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const elapsed = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slide = slides[index];
  const last = slides.length - 1;
  /* The clip actually used speaks this language: our own, or English standing in for it. */
  const enUrl = show.enSlides[index] ? `${AUDIO}/${show.enSlides[index].file}` : null;
  const voice: Lang = lang !== "en" && srcs?.[index] && srcs[index] === enUrl && enUrl !== `${AUDIO}/${slide.file}` ? "en" : lang;
  const found = srcs ? srcs.filter(Boolean).length : null;
  const englishStandIn = lang !== "en" && !!srcs && srcs.some((u, i) => u && u === `${AUDIO}/${show.enSlides[i]?.file}` && u !== `${AUDIO}/${slides[i].file}`);

  /* Which narration clips exist? Shown on the start screen so hooking up audio is easy to verify. */
  useEffect(() => {
    let cancelled = false;
    const exists = (url: string) =>
      fetch(url, { method: "HEAD" })
        .then((r) => r.ok && (r.headers.get("content-type") ?? "").startsWith("audio"))
        .catch(() => false);
    Promise.all(
      slides.map(async (s, i) => {
        const own = `${AUDIO}/${s.file}`;
        if (await exists(own)) return own;
        const en = show.enSlides[i] ? `${AUDIO}/${show.enSlides[i].file}` : null;
        if (en && en !== own && (await exists(en))) return en;
        return null;
      }),
    ).then((found) => {
      if (cancelled) return;
      setSrcs(found);
      setClean(new URLSearchParams(window.location.search).get("clean") === "1");
      setCanFs(Boolean(document.fullscreenEnabled));
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides, AUDIO]);

  const goTo = useCallback((i: number) => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    elapsed.current = 0;
    setProgress(0);
    setK(null);
    setIndex(Math.max(0, Math.min(last, i)));
    setRun((r) => r + 1);
    setPhase("playing");
    setPaused(false);
  }, [last]);

  const next = useCallback(() => {
    if (index >= last) {
      setPhase("done");
      setProgress(1);
    } else {
      goTo(index + 1);
    }
  }, [index, last, goTo]);

  /* Load and play the clip for the current slide. */
  useEffect(() => {
    if (phase !== "playing") return;
    const a = audioRef.current;
    if (!a) return;
    elapsed.current = 0;
    setK(null);
    setMode("audio");
    setBlocked(false);
    const src = srcs ? srcs[index] : `${AUDIO}/${slide.file}`;
    if (!src) {
      a.removeAttribute("src");
      /* No clip in this language or in English: captions on a timer. */
      void Promise.resolve().then(() => { setMode("timer"); setK(1); });
      return;
    }
    a.src = src;
    a.muted = muted;
    const p = a.play();
    if (p) p.catch(() => { setMode("timer"); setK(1); setBlocked(true); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase, run]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = muted;
  }, [muted]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a || phase !== "playing" || mode !== "audio") return;
    if (paused) a.pause();
    else if (a.paused && a.readyState > 0) a.play().catch(() => undefined);
  }, [paused, phase, mode]);

  /* Timer fallback when the clip file is missing. */
  useEffect(() => {
    if (phase !== "playing" || mode !== "timer" || paused) return;
    const id = setInterval(() => {
      elapsed.current += 0.1;
      setProgress(Math.min(1, elapsed.current / slide.seconds));
      if (elapsed.current >= slide.seconds) {
        clearInterval(id);
        next();
      }
    }, 100);
    return () => clearInterval(id);
  }, [phase, mode, paused, slide.seconds, next]);

  const onTimeUpdate = () => {
    const a = audioRef.current;
    if (a && a.duration) setProgress(a.currentTime / a.duration);
  };
  const onMeta = () => {
    const a = audioRef.current;
    if (a && a.duration && Number.isFinite(a.duration)) setK(voice === "en" ? Math.min(1.6, Math.max(0.6, a.duration / (voice === lang ? slide.seconds : show.enSlides[index].seconds))) : 1);
    else setK(1);
  };
  const onEnded = () => {
    advanceTimer.current = setTimeout(next, TAIL_MS);
  };

  const start = () => goTo(0);

  /* Called from a tap, which mobile browsers accept as permission to play. */
  const enableSound = () => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = muted;
    a.play().then(() => {
      if (a.duration && Number.isFinite(a.duration)) {
        a.currentTime = Math.min(elapsed.current, Math.max(0, a.duration - 0.5));
        setK(voice === "en" ? Math.min(1.6, Math.max(0.6, a.duration / (voice === lang ? slide.seconds : show.enSlides[index].seconds))) : 1);
      }
      setMode("audio");
      setBlocked(false);
    }).catch(() => undefined);
  };

  const toggle = useCallback(() => {
    if (phase === "idle") start();
    else if (phase === "done") goTo(0);
    else setPaused((p) => !p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const fullscreen = () => {
    const el = stageRef.current?.parentElement;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  /* Keyboard. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "ArrowLeft") goTo(index - 1);
      else if (e.key === "f") fullscreen();
      else if (e.key === "c") setCaptions((c) => !c);
      else if (e.key === "m") setMuted((m) => !m);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* Controls fade away while playing. */
  const poke = () => {
    setUiVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setUiVisible(false), 2600);
  };

  /* Which sentence is being spoken: the scripted start times, scaled to the clip's real length. */
  const sentence = useMemo(() => {
    const t = progress * slide.seconds;
    let i = 0;
    while (i + 1 < slide.at.length && slide.at[i + 1] <= t) i++;
    return i;
  }, [progress, slide]);

  const showUi = !clean && (uiVisible || paused || phase !== "playing");

  return (
    <div className={`show${paused ? " is-paused" : ""}${showUi ? " ui-on" : ""}`} onMouseMove={poke} onClick={poke}>
      <audio ref={audioRef} preload="auto" onTimeUpdate={onTimeUpdate} onEnded={onEnded} onLoadedMetadata={onMeta} onError={() => { setMode("timer"); setK(1); }} />
      <div className="show-stage" ref={stageRef}>
        {phase !== "idle" && (k !== null || phase === "done") ? <Scene key={`${index}-${run}-${phase === "done" ? "d" : "p"}`} n={slide.n} lang={lang} warp={phase === "done" && show.finalStill ? (d) => makeWarp(show, voice, index, k ?? 1)(d) - 1e4 : makeWarp(show, voice, index, k ?? 1)} /> : null}

        {phase !== "idle" ? (
          <>
            <div className="show-title" key={`t${index}`}>
              <span>{String(slide.n).padStart(2, "0")}</span> {slide.title}
            </div>
            {captions && phase === "playing" ? (
              <p className="show-caption" key={`c${index}-${sentence}`}>{slide.sentences[sentence]}</p>
            ) : null}
          </>
        ) : null}

        {phase === "idle" ? (
          <div className="show-start">
            <p className="eyebrow">ELARA</p>
            <h1>{show.title ?? t.title}</h1>
            {show.hideMeta ? null : (
              <p className="show-start-sub">
                {slides.length} {t.slides} · {t.about} {Math.round(show.seconds / 60)} {t.minutes}
              </p>
            )}
            <button type="button" className="show-play" onClick={start} aria-label={t.play}>
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
              {t.play}
            </button>
            <p className="show-start-note">
              {found === null
                ? t.checking
                : found === slides.length
                  ? t.narrated
                  : found === 0
                    ? t.soon
                    : t.partial}
              {englishStandIn ? ` ${t.english}` : null}
            </p>
            <p className="show-start-rotate">{t.rotate}</p>
            <p className="show-start-keys">{t.keys}</p>
          </div>
        ) : null}

        {blocked && phase === "playing" && mode === "timer" ? (
          <button type="button" className="show-sound" onClick={enableSound}>{t.tapSound}</button>
        ) : null}

        {phase === "done" ? (
          <div className={show.finalStill ? "show-end show-end-low" : "show-end"}>
            <button type="button" className="show-play" onClick={() => goTo(0)}>{t.replay}</button>
          </div>
        ) : null}

        {phase !== "idle" ? (
          <div className="show-ui">
            <div className="show-segments" role="tablist" aria-label={t.slidesLabel}>
              {slides.map((s, i) => (
                <button
                  key={s.n}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`${t.slide} ${s.n}: ${s.title}`}
                  className={i < index || phase === "done" ? "seg done" : i === index ? "seg now" : "seg"}
                  onClick={() => goTo(i)}
                >
                  <i style={{ width: i < index || phase === "done" ? "100%" : i === index ? `${progress * 100}%` : "0%" }} />
                </button>
              ))}
            </div>
            <div className="show-buttons">
              <button type="button" onClick={() => goTo(index - 1)} aria-label={t.prev}>‹</button>
              <button type="button" onClick={toggle} aria-label={paused ? t.play : t.pause}>{paused ? "▶" : "❚❚"}</button>
              <button type="button" onClick={() => goTo(index + 1)} aria-label={t.next}>›</button>
              <span className="show-mode">{mode === "audio" ? t.audio : t.timer}</span>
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
