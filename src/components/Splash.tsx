import Image from "next/image";

/**
 * Intro splash for the home page: the Elara event horizon on black.
 *
 * It is pure markup. Whether it plays is decided before first paint by the
 * inline script in the root layout (`html[data-intro="play"]`), and the whole
 * timeline runs in CSS (see "Intro splash" in globals.css). When the sequence
 * ends the script marks the URL `/#home`, so a refresh does not replay it.
 */
export function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      {/* Filled in by the intro script (layout.tsx) only where the browser can play it; otherwise the logo below is the splash. */}
      <video id="splash-video" className="splash-video" muted playsInline preload="none" tabIndex={-1} aria-hidden="true" disablePictureInPicture />
      <div className="splash-halo" />
      <Image
        src="/images/elara-dark.png"
        alt=""
        width={1248}
        height={1248}
        priority
        className="splash-logo"
      />
    </div>
  );
}
