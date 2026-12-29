import { useEffect, useState } from "react";

/** Also preloaded by the homepage route, so it can paint before any script runs. */
export const HERO_POSTER = "/media/hero-poster.jpg";

/**
 * Whether the background loop should play at all.
 *
 * Not on slow connections or with Data Saver on — the visitor has asked for exactly this kind of
 * download to be skipped, and the poster says the same thing for free. Not
 * with reduced motion either: a full-screen moving background is the motion
 * that setting is about. Read once, after hydration — the server can't know
 * either, so it renders the poster alone and the video joins on the client.
 */
function wantsVideo(): boolean {
  if (typeof window === "undefined") return false;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (connection?.saveData) return false;
  // A slow link would spend its first seconds on a background loop instead
  // of the page; the poster carries the same picture.
  if (connection?.effectiveType && /(^|-)(2g|3g)$/.test(connection.effectiveType)) return false;
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The landing heroes' background: the poster, and the video over it.
 *
 * Shared by the main landing and the CA site, which used the same markup.
 *
 *  - AV1 first. A browser plays the first <source> it supports, and every
 *    browser supports H.264 — so with it listed first nobody ever got the AV1
 *    encode, which is the one meant to be lighter. Browsers without AV1
 *    (most iPhones among them) skip it and fall through to H.264.
 *  - preload="metadata". `autoPlay` starts the download anyway; "auto" only
 *    told the browser it may fetch the whole file ahead of need, competing
 *    with the page's own scripts and fonts on a phone connection.
 */
export function HeroVideo() {
  const [playVideo, setPlayVideo] = useState(false);
  // Phones get their own cut: a vertical crop at 432×768, about 1.2 MB,
  // instead of the 2.4–3.3 MB landscape files. Chosen once, like playVideo.
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    setMobile(!window.matchMedia?.("(min-width: 768px)").matches);
    setPlayVideo(wantsVideo());
  }, []);

  return (
    <>
      {/* Poster as a background too: shown until the video plays, when it
          can't, and on its own when the video is skipped. */}
      <div
        className="absolute inset-0 w-full h-full bg-black bg-cover bg-center"
        style={{ backgroundImage: `url('${HERO_POSTER}')` }}
      />

      {playVideo ? (
        <video
          key={mobile ? "mobile" : "desktop"}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={HERO_POSTER}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        >
          {mobile ? (
            <source src="/media/hero-mobile.mp4" type="video/mp4; codecs=avc1.4D401F" />
          ) : (
            <>
              <source
                src="https://v20uliacxvh3bj6g.public.blob.vercel-storage.com/hero_web_av1-6GILWV8N0A8yXV3Nb9Tlv9DYjItjnW.mp4"
                type="video/mp4; codecs=av01.0.05M.08"
              />
              {/* VP9 at 540p (~2.4 MB) for browsers without AV1, then H.264 at
                  720p (~3.3 MB) for the rest. The dark overlay on top
                  hides the lower resolution. */}
              <source src="/media/hero.webm" type="video/webm; codecs=vp9" />
              <source src="/media/hero.mp4" type="video/mp4; codecs=avc1.4D401F" />
            </>
          )}
        </video>
      ) : null}
    </>
  );
}
