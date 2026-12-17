"use client";

import { useRef, useState } from "react";

type Chapter = { at: number; label: string };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** A video with its chapters as buttons; the chapter being played is highlighted. */
export function DemoVideoPlayer({ src, poster, title, chapters, chaptersLabel }: {
  src: string;
  poster: string;
  title: string;
  chapters: Chapter[];
  chaptersLabel: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const current = chapters.reduce((k, c, i) => (now >= c.at ? i : k), 0);
  const seek = (at: number) => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = at;
    void v.play();
  };
  return (
    <div className="demo-video">
      <video
        ref={ref}
        className="demo-video-frame"
        src={src}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        aria-label={title}
        onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
      />
      {chapters.length > 0 && (
        <nav className="demo-chapters" aria-label={chaptersLabel}>
          <p className="eyebrow">{chaptersLabel}</p>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.at}>
                <button type="button" className={i === current ? "active" : undefined} onClick={() => seek(c.at)}>
                  <span className="demo-chapter-time">{clock(c.at)}</span>
                  <span>{c.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
