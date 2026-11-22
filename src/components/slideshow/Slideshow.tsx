"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AUDIO_DIR, slides } from "@/content/slideshow/security-1";
import { Scene } from "./Scenes";

type Phase = "idle" | "playing" | "done";
type Mode = "audio" | "timer";

const TAIL_MS = 450;

export function Slideshow() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<Mode>("audio");
  const [found, setFound] = useState<number | null>(null);
  const [uiVisible, setUiVisible] = useState(true);
  const [clean, setClean] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const elapsed = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slide = slides[index];
  const last = slides.length - 1;

  /* Which narration clips exist? Shown on the start screen so hooking up audio is easy to verify. */
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      slides.map((s) =>
        fetch(`${AUDIO_DIR}/${s.file}`, { method: "HEAD" })
          .then((r) => r.ok && (r.headers.get("content-type") ?? "").startsWith("audio"))
          .catch(() => false),
      ),
    ).then((flags) => {
      if (cancelled) return;
      setFound(flags.filter(Boolean).length);
      setClean(new URLSearchParams(window.location.search).get("clean") === "1");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const goTo = useCallback((i: number) => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    elapsed.current = 0;
    setProgress(0);
    setIndex(Math.max(0, Math.min(last, i)));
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
    setMode("audio");
    a.src = `${AUDIO_DIR}/${slide.file}`;
    a.muted = muted;
    const p = a.play();
    if (p) p.catch(() => setMode("timer"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase]);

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
  const onEnded = () => {
    advanceTimer.current = setTimeout(next, TAIL_MS);
  };

  const start = () => goTo(0);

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

  /* Which sentence is being spoken: weight by character count against progress. */
  const sentence = useMemo(() => {
    const total = slide.sentences.reduce((n, s) => n + s.length, 0);
    let acc = 0;
    for (let i = 0; i < slide.sentences.length; i++) {
      acc += slide.sentences[i].length;
      if (progress * total <= acc) return i;
    }
    return slide.sentences.length - 1;
  }, [progress, slide]);

  const showUi = !clean && (uiVisible || paused || phase !== "playing");

  return (
    <div className={`show${paused ? " is-paused" : ""}${showUi ? " ui-on" : ""}`} onMouseMove={poke} onClick={poke}>
      <audio ref={audioRef} preload="auto" onTimeUpdate={onTimeUpdate} onEnded={onEnded} onError={() => setMode("timer")} />
      <div className="show-stage" ref={stageRef}>
        {phase !== "idle" ? <Scene key={`${index}-${phase === "done" ? "d" : "p"}`} n={slide.n} /> : null}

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
            <h1>Why Elara is secure</h1>
            <p className="show-start-sub">
              {slides.length} slides · about {Math.round(slides.reduce((n, s) => n + s.seconds, 0) / 60)} minutes · draft narration v1
            </p>
            <button type="button" className="show-play" onClick={start} aria-label="Play">
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
              Play
            </button>
            <p className="show-start-note">
              {found === null
                ? "Checking for narration clips…"
                : found === slides.length
                  ? `Narration: all ${slides.length} clips found.`
                  : found === 0
                    ? "Narration: no clips found yet. Slides will advance on a timer with captions. Add vo1-slide-01.mp3 to vo1-slide-11.mp3 to public/audio/vo1/."
                    : `Narration: ${found} of ${slides.length} clips found. Missing slides fall back to the timer.`}
            </p>
            <p className="show-start-keys">Space play/pause · ← → slides · C captions · M mute · F fullscreen</p>
          </div>
        ) : null}

        {phase === "done" ? (
          <div className="show-end">
            <button type="button" className="show-play" onClick={() => goTo(0)}>Replay</button>
          </div>
        ) : null}

        {phase !== "idle" ? (
          <div className="show-ui">
            <div className="show-segments" role="tablist" aria-label="Slides">
              {slides.map((s, i) => (
                <button
                  key={s.n}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Slide ${s.n}: ${s.title}`}
                  className={i < index || phase === "done" ? "seg done" : i === index ? "seg now" : "seg"}
                  onClick={() => goTo(i)}
                >
                  <i style={{ width: i < index || phase === "done" ? "100%" : i === index ? `${progress * 100}%` : "0%" }} />
                </button>
              ))}
            </div>
            <div className="show-buttons">
              <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous slide">‹</button>
              <button type="button" onClick={toggle} aria-label={paused ? "Play" : "Pause"}>{paused ? "▶" : "❚❚"}</button>
              <button type="button" onClick={() => goTo(index + 1)} aria-label="Next slide">›</button>
              <span className="show-mode">{mode === "audio" ? "audio" : "timer"}</span>
              <button type="button" onClick={() => setCaptions((c) => !c)} aria-pressed={captions}>CC</button>
              <button type="button" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>{muted ? "Muted" : "Sound"}</button>
              <button type="button" onClick={fullscreen}>Fullscreen</button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
