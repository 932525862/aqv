"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ANIMALS } from "@/lib/data";
import { useAnimal } from "./Animal";
import Pack from "./Pack";

type State = { phase: "idle" | "flying" | "landed"; t0: number; from: { x: number; y: number; w: number; h: number }; target: HTMLElement | null };
const DURATION = 1150; // ms per flight
const STAGGER = 70;    // ms between packs

/**
 * When the catalogue rows come into view, every vacuum pack from the story ring flies down
 * (time-based, so it never hangs mid-air when scrolling stops) onto a visible copy of its cut
 * and unwraps as it lands. Scrolling back up above the catalogue resets everything.
 */
export default function FlyPacks() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const { animal } = useAnimal();
  const CUTS = ANIMALS[animal].cuts;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ease = gsap.parseEase("power3.inOut");
    const st: State[] = CUTS.map(() => ({ phase: "idle", t0: 0, from: { x: 0, y: 0, w: 0, h: 0 }, target: null }));
    const imgs = (id: string) => Array.from(document.querySelectorAll<HTMLElement>(`.meat-img[data-cut="${id}"]`));
    const setAll = (id: string, v: string) => imgs(id).forEach((e) => (e.style.opacity = v));

    const tick = () => {
      const vh = window.innerHeight, vw = window.innerWidth, now = performance.now();
      const section = document.getElementById("bolimlar");
      const sTop = section ? section.getBoundingClientRect().top : 1e9;
      let launched = 0;
      CUTS.forEach((c, i) => {
        const el = refs.current[i], s = st[i];
        const src = document.querySelector<SVGGElement>(`.photo[data-id="${c.id}"]`);
        if (!el || !src) return;
        const copies = imgs(c.id);
        if (!copies.length) { el.style.opacity = "0"; return; }

        // back above the catalogue → reset to the story state
        if (sTop > vh * 1.05) {
          if (s.phase !== "idle") { s.phase = "idle"; el.style.opacity = "0"; }
          setAll(c.id, "0");
          src.style.visibility = "visible";
          return;
        }

        // reader is already past the rows (fast scroll / jump) — no flight, just show the meat
        if (s.phase === "idle" && sTop < -vh * 0.4) { s.phase = "landed"; setAll(c.id, "1"); src.style.visibility = "hidden"; return; }

        if (s.phase === "idle") {
          // pick the copy of this cut that is most on screen
          const vis = copies.map((e) => ({ e, r: e.getBoundingClientRect() }))
            .filter(({ r }) => r.right > 0 && r.left < vw && r.top < vh * 0.92 && r.bottom > 0)
            .sort((a, b) => Math.abs(a.r.left + a.r.width / 2 - vw / 2) - Math.abs(b.r.left + b.r.width / 2 - vw / 2));
          if (!vis.length) {
            // its row is on screen but this cut is out to the side — just show it there
            if (copies[0].getBoundingClientRect().top < vh * 0.92) { s.phase = "landed"; setAll(c.id, "1"); src.style.visibility = "hidden"; }
            else setAll(c.id, "0");
            return;
          }
          const r = src.getBoundingClientRect();
          s.from = { x: r.left, y: r.top, w: r.width, h: r.height };
          s.target = vis[0].e;
          s.t0 = now + launched++ * STAGGER;
          s.phase = "flying";
          src.style.visibility = "hidden";
          copies.forEach((e) => (e.style.opacity = e === s.target ? "0" : "1"));
        }

        if (s.phase === "flying" && s.target) {
          const raw = gsap.utils.clamp(0, 1, (now - s.t0) / DURATION);
          const tr = s.target.getBoundingClientRect();
          // done, or its row has scrolled away — land at once so the rows are never left empty
          if (raw >= 1 || tr.bottom < 0 || tr.top > vh) { s.phase = "landed"; el.style.opacity = "0"; setAll(c.id, "1"); return; }
          const p = ease(raw);
          const r = s.target.getBoundingClientRect();
          // the bare meat sits at 84% inside the pack, so grow the target box to match
          const t = { x: r.left - r.width * 0.095, y: r.top - r.height * 0.095, w: r.width / 0.84, h: r.height / 0.84 };
          const f = s.from;
          const x = f.x + (t.x - f.x) * p, y = f.y + (t.y - f.y) * p, w = f.w + (t.w - f.w) * p, h = f.h + (t.h - f.h) * p;
          el.style.opacity = raw > 0 ? "1" : "0";
          el.style.width = `${w}px`; el.style.height = `${h}px`;
          el.style.transform = `translate3d(${x}px, ${y + Math.sin(p * Math.PI) * -50}px, 0) rotate(${(1 - p) * (i % 2 ? 12 : -12)}deg)`;
          el.querySelectorAll<HTMLElement>(".pack-film").forEach((fl) => (fl.style.opacity = String(1 - gsap.utils.clamp(0, 1, (p - 0.55) / 0.4))));
        }
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animal]);

  return (
    <div key={animal} className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {CUTS.map((c, i) => (
        <div key={c.id} ref={(el) => { refs.current[i] = el; }} className="absolute left-0 top-0 opacity-0 will-change-transform">
          <Pack id={c.id} />
        </div>
      ))}
    </div>
  );
}
