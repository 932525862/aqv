"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ANIMAL_IDS, type AnimalId } from "@/lib/data";

export const AUTO_MS = 4200;   // time each animal stays in the hero while it cycles on its own
const IDLE_MS = 9000;          // after a manual choice, wait this long before cycling again

type Ctx = { animal: AnimalId; setAnimal: (a: AnimalId) => void; auto: boolean };
const AnimalCtx = createContext<Ctx>({ animal: "beef", setAnimal: () => {}, auto: false });

/**
 * The chosen animal (beef / chicken / duck). While the reader sits at the top of the page and has not
 * just picked one, the hero cycles through the animals on its own.
 */
export function AnimalProvider({ children }: { children: React.ReactNode }) {
  const [animal, setA] = useState<AnimalId>("beef");
  const [auto, setAuto] = useState(false);
  const lastPick = useRef(-1e9);

  const setAnimal = useCallback((a: AnimalId) => { lastPick.current = performance.now(); setAuto(false); setA(a); }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const atTop = () => window.scrollY < 40 && !document.hidden && !document.querySelector('[role="dialog"]');
    const loop = () => {
      const idle = performance.now() - lastPick.current > IDLE_MS;
      const ok = atTop() && idle;
      setAuto(ok);
      if (ok) setA((a) => ANIMAL_IDS[(ANIMAL_IDS.indexOf(a) + 1) % ANIMAL_IDS.length]);
      timer = window.setTimeout(loop, AUTO_MS);
    };
    // first switch after one full cycle; show the progress bar from the start
    const first = window.setTimeout(() => { setAuto(atTop()); timer = window.setTimeout(loop, AUTO_MS); }, 300);
    const onScroll = () => { if (window.scrollY >= 40) setAuto(false); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(first); clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
  }, []);

  return <AnimalCtx.Provider value={{ animal, setAnimal, auto }}>{children}</AnimalCtx.Provider>;
}
export const useAnimal = () => useContext(AnimalCtx);
