"use client";
import { useEffect } from "react";

// One shared instance for the whole page, so remounts (React Strict Mode,
// navigation) can never start a second copy.
let audio: HTMLAudioElement | null = null;

/** Starts /audio/intro.ogg as soon as the site opens. If the browser blocks
 *  autoplay with sound, it starts on the visitor's first interaction. */
export default function AutoAudio() {
  useEffect(() => {
    if (!audio) {
      audio = new Audio("/audio/intro.ogg");
      audio.loop = true;
      audio.preload = "auto";
    }
    const a = audio;
    let active = true;
    const events = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;
    const off = () => events.forEach((e) => window.removeEventListener(e, retry));
    function retry() {
      if (!active || !a.paused) return;
      a.play().then(off).catch(() => {});
    }
    if (a.paused) a.play().catch(() => { if (active) events.forEach((e) => window.addEventListener(e, retry, { passive: true })); });
    return () => { active = false; off(); };
  }, []);
  return null;
}
