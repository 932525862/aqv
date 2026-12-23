"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ANIMALS, ANIMAL_IDS, cutById, type AnimalId } from "@/lib/data";
import { CAT_COLOR, money } from "@/lib/colors";
import { useLang } from "./LangProvider";
import { BRAND_RED, WORD } from "@/lib/logo";
import { AUTO_MS, useAnimal } from "./Animal";
import Icon from "./Icon";
import { useCart } from "./Cart";

export { CAT_COLOR } from "@/lib/colors";
gsap.registerPlugin(ScrollTrigger);

const catOf = (id: string) => cutById(id).cat;
/** transform-origin (px, relative to the flip wrapper) at the centre of the animal picture */
const originOf = (el: HTMLElement) => {
  const w = el.querySelector(".cow-flip")!.getBoundingClientRect(), a = el.querySelector(".cow-img")!.getBoundingClientRect();
  return `${a.left + a.width / 2 - w.left}px ${a.top + a.height / 2 - w.top}px`;
};

/** Hero switcher: Mol / Tovuq / O'rdak. */
export function AnimalTabs({ className = "", progress = false }: { className?: string; progress?: boolean }) {
  const { t } = useLang();
  const { animal, setAnimal, auto } = useAnimal();
  return (
    <div role="tablist" className={`flex w-full gap-1 rounded-full border border-white/12 bg-white/[.05] p-1 backdrop-blur sm:inline-flex sm:w-auto ${className}`}>
      {ANIMAL_IDS.map((a) => (
        <button key={a} role="tab" aria-selected={animal === a} onClick={() => setAnimal(a)}
          className={`relative flex-1 overflow-hidden whitespace-nowrap rounded-full px-2 py-2.5 text-[13px] font-bold transition-colors duration-300 sm:flex-none sm:px-5 sm:text-sm ${animal === a ? "bg-aqvo text-white shadow-[0_8px_24px_-8px_rgba(227,30,36,.7)]" : "text-cream-muted hover:text-cream"}`}>
          {t.animals[a]}
          {progress && auto && animal === a && (
            <span key={`${a}-${animal}`} className="absolute inset-x-3 bottom-1 h-[2px] origin-left rounded-full bg-white/70" style={{ animation: `tabProgress ${AUTO_MS}ms linear both` }} />
          )}
        </button>
      ))}
    </div>
  );
}

/** Mobile app navigation pinned to the bottom. */
export function MobileAnimalBar() {
  const cart = useCart();
  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.__lenis ? window.__lenis.scrollTo(el, { offset: -64 }) : el.scrollIntoView({ behavior: "smooth" });
  };
  const items = [
    { id: "top", label: "Uy", icon: "house" },
    { id: "bolimlar", label: "Mahsulotlar", icon: "package-check" },
    { id: "yetkazish", label: "Yetkazish", icon: "truck" },
  ];
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] px-2 pb-[max(8px,env(safe-area-inset-bottom))] sm:hidden [[data-menu]_&]:pointer-events-none [[data-menu]_&]:opacity-0">
      <nav className="mx-auto grid max-w-md grid-cols-4 rounded-[22px] border border-white/10 bg-ink/95 px-1 py-1.5 shadow-[0_18px_50px_-12px_rgba(0,0,0,.95)] backdrop-blur-xl" aria-label="Mobil navigatsiya">
        {items.map((item) => (
          <button key={item.id} type="button" onClick={() => go(item.id)} className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-bold text-cream-muted transition active:scale-95">
            <Icon name={item.icon} className="h-6 w-6 text-white" />
            {item.label}
          </button>
        ))}
        <button type="button" onClick={() => cart.items.length ? cart.setDrawer(true) : go("bolimlar")} className="relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[10px] font-bold text-cream-muted transition active:scale-95">
          <span className="relative">
            <Icon name="shopping-basket" className="h-6 w-6 text-white" />
            {cart.items.length > 0 && <span className="absolute -right-3 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-aqvo px-1 text-[9px] font-black text-white">{cart.items.length}</span>}
          </span>
          Savat
        </button>
      </nav>
    </div>
  );
}

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const { t } = useLang();
  const { animal } = useAnimal();
  const [shown, setShown] = useState<AnimalId>(animal);
  const flipIn = useRef(false);
  const built = useRef(false);
  const keepY = useRef<number | null>(null);
  const flipTl = useRef<gsap.core.Timeline | null>(null);
  // phones get a tighter frame so the animal and the ring fill the screen width
  const [mob, setMob] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const f = () => setMob(mq.matches); f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  const A = ANIMALS[shown];
  const { x: CX, y: CY, s: S } = A.place;
  const N = A.cuts.length;
  const vb = (p: [number, number]) => ({ x: CX + p[0] * S, y: CY + p[1] * S });
  const centre = { x: CX + (A.w * S) / 2, y: CY + (A.h * S) / 2 };
  const pinOf = (id: string): [number, number] => A.regions.find((r) => r.id === id)?.pin ?? [A.w / 2, A.h / 2];
  const ring = (i: number) => {
    const start = N <= 2 ? 180 : -90;
    const rx = mob ? (N <= 2 ? 235 : 300) : N <= 2 ? 310 : N <= 8 ? 370 : 405;
    const ry = mob ? (N <= 2 ? 0 : 285) : N <= 8 ? 250 : 278;
    const a = (start + (i * 360) / N) * (Math.PI / 180);
    return { x: 500 + rx * Math.cos(a), y: 392 + ry * Math.sin(a) };
  };
  const photoW = mob ? (N >= 10 ? 112 : N >= 5 ? 150 : 200) : N >= 10 ? 118 : N >= 5 ? 150 : 210;
  const caps = shown === "beef" ? t.story.caps : t.capsBy[shown];

  // the animal turns in place when another one is chosen
  useEffect(() => {
    if (animal === shown) return;
    const el = root.current!;
    if (window.scrollY > window.innerHeight * 0.5) { setShown(animal); return; }
    flipIn.current = true;
    flipTl.current?.kill();
    flipTl.current = gsap.timeline({ onComplete: () => setShown(animal) })
      .to(el.querySelector(".cow-flip"), { rotationY: 90, scale: 0.92, transformPerspective: 1100, duration: 0.45, ease: "power2.in", transformOrigin: originOf(el) }, 0)
      .to(el.querySelector(".cow-flip"), { filter: "brightness(.55)", duration: 0.45, ease: "power2.in" }, 0)
      .to(el.querySelector(".flip-glow"), { opacity: 0.85, scale: 1.15, duration: 0.45, ease: "power2.in", transformOrigin: "50% 50%" }, 0)
      .to(el.querySelectorAll(".hero-swap"), { opacity: 0, y: -12, duration: 0.22, stagger: 0.03 }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animal]);

  useEffect(() => {
    const el = root.current!;
    gsap.set(el.querySelectorAll(".hero-swap, .cow-flip"), { clearProps: "opacity,transform,filter" });
    const ctx = gsap.context(() => {
      const capEls = gsap.utils.toArray<HTMLElement>(".cap", el);
      const outlines = gsap.utils.toArray<SVGPolygonElement>(".cutline", el);
      const fills = gsap.utils.toArray<SVGPolygonElement>(".fill", el);
      const pins = gsap.utils.toArray<SVGGElement>(".pin", el);
      const pieces = gsap.utils.toArray<SVGGElement>(".piece", el);
      const photos = gsap.utils.toArray<SVGGElement>(".photo", el);

      // perimeter incl. the closing edge (getTotalLength skips it for <polygon> in some browsers)
      const perim = (o: SVGPolygonElement) => { const pts = (o.getAttribute("points") || "").trim().split(/\s+/).map((p) => p.split(",").map(Number));
        return pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) + 2; };
      outlines.forEach((o) => { const L = perim(o); gsap.set(o, { attr: { "stroke-dasharray": `${L} ${L}`, "stroke-dashoffset": L } }); });
      photos.forEach((p, i) => { const s = vb(pinOf(A.cuts[i].id)); gsap.set(p, { x: s.x, y: s.y, scale: 0, opacity: 0, transformOrigin: "50% 50%" }); });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: el, start: "top top", end: "+=3800", scrub: 0.3, pin: true, anticipatePin: 1, refreshPriority: 10 },
      });

      tl.to(".hero-copy", { opacity: 0, y: -60, duration: 0.6 }, 0)
        .set(".hero-copy", { pointerEvents: "none" }, 0.3)
        .to(".scroll-hint", { opacity: 0, duration: 0.3 }, 0)
        .fromTo(".cow-wrap", { x: window.innerWidth > 1024 ? 140 : 0 }, { x: 0, duration: 1, ease: "power1.out" }, 0)
        .fromTo(capEls[0], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 0.5);

      // 1 — the butcher map is drawn
      tl.to(outlines, { attr: { "stroke-dashoffset": 0 }, duration: 0.7, stagger: 0.07, ease: "none" }, 1.2)
        .to(fills, { opacity: 0.55, duration: 0.4, stagger: 0.07 }, 1.5)
        .fromTo(".cow-img", { filter: "saturate(1) brightness(1)" }, { filter: "saturate(0.35) brightness(0.75)", duration: 1 }, 1.2)
        .fromTo(pins, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.35, stagger: 0.06, ease: "back.out(2.2)" }, 1.9)
        .to(capEls[0], { opacity: 0, y: -40, duration: 0.4 }, 1.6)
        .fromTo(capEls[1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 1.9);

      // 2 — the carcass separates into pieces
      tl.set(".pieces", { opacity: 1 }, 3.3)
        .to([".cow-base", ".fills", ".cutlines"], { opacity: 0, duration: 0.3 }, 3.3);
      const ex = A.w * 0.5, ey = A.h * 0.44;
      pieces.forEach((p, i) => {
        const r = A.regions[i], dx = r.pin[0] - ex, dy = r.pin[1] - ey, d = Math.hypot(dx, dy) || 1;
        tl.to(p, { x: (dx / d) * 70, y: (dy / d) * 55, rotation: (i % 2 ? 1 : -1) * 4, svgOrigin: `${r.pin[0]} ${r.pin[1]}`, duration: 0.8, ease: "power3.out" }, 3.35);
      });
      tl.to(pins, { opacity: 0, scale: 0.6, duration: 0.3, stagger: 0.02 }, 3.6);

      // 3 — each piece becomes the real product and takes its place in the ring
      tl.to(pieces, { opacity: 0, scale: 0.4, duration: 0.5, stagger: 0.03, transformOrigin: "50% 50%" }, 4.3)
        .to(capEls[1], { opacity: 0, y: -40, duration: 0.4 }, 4.3)
        .fromTo(capEls[2], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 4.7);
      photos.forEach((p, i) => {
        const r = ring(i);
        tl.to(p, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 4.35 + i * 0.03)
          .to(p, { x: r.x, y: r.y, duration: 1, ease: "power3.inOut" }, 4.8 + i * 0.03);
      });
      tl.fromTo(".ring-center", { opacity: 0, scale: 0.6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)" }, 5.6)
        .fromTo(".legend", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 5.8);

      // 4 — every product is vacuum-sealed, one by one
      const films = gsap.utils.toArray<SVGGElement>(".film", el);
      tl.to(capEls[2], { opacity: 0, y: -40, duration: 0.4 }, 6.5)
        .fromTo(capEls[3], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 6.8)
        .fromTo(films, { opacity: 0, scale: 1.45, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.09, ease: "power3.out" }, 6.6)
        .to({}, { duration: 0.7 });

      // arriving animal turns back into view
      if (flipIn.current) {
        flipIn.current = false;
        gsap.timeline()
          .fromTo(".cow-flip", { rotationY: -90, scale: 0.92, filter: "brightness(.55)", transformPerspective: 1100, transformOrigin: originOf(el) }, { rotationY: 0, scale: 1, filter: "brightness(1)", duration: 0.85, ease: "power3.out", clearProps: "filter" }, 0)
          .fromTo(".flip-glow", { opacity: 0.85, scale: 1.15, transformOrigin: "50% 50%" }, { opacity: 0, scale: 0.8, duration: 0.9, ease: "power2.out" }, 0)
          .fromTo(".hero-swap", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power3.out" }, 0.1);
      }
    }, el);
    // the story is rebuilt when the animal changes, after the sections below it were set up —
    // re-sort so its pin spacer is measured first, then everything below is pushed down again
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    if (built.current) {
      // put the reader back where they were (removing the pin spacer briefly shortens the page)
      const y = keepY.current;
      if (y != null) { window.__lenis?.scrollTo(y, { immediate: true, force: true }); window.scrollTo(0, y); ScrollTrigger.update(); }
    }
    built.current = true;
    return () => { keepY.current = window.scrollY; ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, mob]);

  return (
    <section ref={root} id="top" className="relative h-[100svh] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(105%_95%_at_55%_78%,#651015_0%,#35090b_42%,#120607_78%)] sm:bg-[radial-gradient(110%_80%_at_70%_100%,#4a0d10_0%,#200a0b_45%,#120607_75%)]" />
      <div className="absolute inset-0 opacity-[.05] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />

      {/* hero copy */}
      <div className="hero-copy absolute inset-x-4 top-[86px] z-[6] sm:left-[6vw] lg:inset-y-0 lg:top-0 lg:flex lg:w-[42%] lg:flex-col lg:justify-center">
        <span className="hero-swap mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-halal-light/35 bg-halal/25 px-3.5 py-1.5 text-[13px] text-halal-light lg:mb-5">
          <span className="h-1.5 w-1.5 rounded-full bg-halal-light" /> {t.tagBy[shown]}
        </span>
        <h1 className="font-display text-[32px] font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-[clamp(46px,4.8vw,74px)]">
          <span className="hero-swap block">{t.heroBy[shown]}</span> <span className="block text-aqvo-soft">{t.hero.h1b}</span>
        </h1>
        <p className="hero-swap mt-4 max-w-[38ch] text-[14px] leading-relaxed text-cream-muted lg:mt-5 lg:text-lg">{shown === "beef" ? t.hero.p : t.pBy[shown]}</p>
        <div className="mt-5 max-sm:hidden lg:mt-8">
          <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[.2em] text-cream-dim max-sm:hidden">{t.animalPick}</div>
          <AnimalTabs progress />
        </div>
      </div>

      {/* captions */}
      <div className="pointer-events-none absolute inset-x-4 top-24 z-[5] grid sm:left-[6vw] lg:inset-y-0 lg:top-0 lg:w-[32%] lg:content-center">
        {caps.map((c, i) => (
          <div key={`${shown}${i}`} className="cap col-start-1 row-start-1 opacity-0">
            <div className="mb-4 flex items-center gap-3 font-display text-xs tracking-[.2em] text-aqvo-soft after:h-px after:w-14 after:bg-aqvo-soft/50">{c.n}</div>
            <h2 className="mb-4 font-display text-[28px] font-black leading-[1.15] sm:text-4xl lg:text-[clamp(30px,3.6vw,52px)]">
              {c.h[0]}<span className="text-aqvo-soft">{c.h[1]}</span>{c.h[2]}
            </h2>
            <p className="max-w-[36ch] text-sm leading-relaxed text-cream-muted lg:text-[17px]">{c.p}</p>
          </div>
        ))}
      </div>

      {/* stage */}
      <div className="absolute bottom-0 right-0 h-[56%] w-full sm:h-[58%] lg:top-0 lg:h-full lg:w-[66%]">
        <div className="cow-flip h-full w-full">
        <svg key={shown + mob} viewBox={mob ? "105 30 790 730" : "0 0 1000 760"} preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <image id="cowImg" href={A.img} width={A.w} height={A.h} />
            <filter id="sil"><feFlood floodColor="#fff" /><feComposite in2="SourceAlpha" operator="in" /></filter>
            <mask id="cowMask" maskUnits="userSpaceOnUse" x="-60" y="-60" width={A.w + 120} height={A.h + 120}>
              <use href="#cowImg" filter="url(#sil)" />
            </mask>
            {A.regions.map((r, i) => <clipPath key={i} id={`rc${i}`}><polygon points={r.poly} /></clipPath>)}
            <linearGradient id="rfilm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".4" stopColor="#fff" stopOpacity=".07" /><stop offset=".55" stopColor="#fff" stopOpacity=".02" /><stop offset=".65" stopColor="#fff" stopOpacity=".24" /><stop offset="1" stopColor="#fff" stopOpacity=".05" /></linearGradient>
            <radialGradient id="shadow"><stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
            <radialGradient id="flipGlow"><stop offset="0" stopColor="#ff4a3d" stopOpacity=".55" /><stop offset=".5" stopColor="#a10f17" stopOpacity=".25" /><stop offset="1" stopColor="#a10f17" stopOpacity="0" /></radialGradient>
          </defs>

          <ellipse cx={centre.x} cy={centre.y} rx="330" ry="260" fill="url(#flipGlow)" className="flip-glow" opacity="0" />
          <ellipse cx="505" cy="668" rx="350" ry="26" fill="url(#shadow)" className="cow-base" />
          <g>
            <g className="cow-wrap">
              <g transform={`translate(${CX} ${CY}) scale(${S})`}>
                <g className="cow-base"><use href="#cowImg" className="cow-img" /></g>
                <g className="fills" mask="url(#cowMask)">
                  {A.regions.map((r, i) => <polygon key={i} className="fill" points={r.poly} fill={CAT_COLOR[catOf(r.id)]} opacity="0" style={{ mixBlendMode: "multiply" }} />)}
                </g>
                <g className="cutlines" mask="url(#cowMask)" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round">
                  {A.regions.map((r, i) => <polygon key={i} className="cutline" points={r.poly} />)}
                </g>
                <g className="pieces" opacity="0">
                  {A.regions.map((r, i) => (
                    <g key={i} className="piece">
                      <g clipPath={`url(#rc${i})`}>
                        <use href="#cowImg" style={{ filter: "saturate(.35) brightness(.75)" }} />
                        <g mask="url(#cowMask)"><polygon points={r.poly} fill={CAT_COLOR[catOf(r.id)]} opacity=".55" style={{ mixBlendMode: "multiply" }} /></g>
                      </g>
                      <g mask="url(#cowMask)"><polygon points={r.poly} fill="none" stroke="#fff" strokeWidth="3" /></g>
                    </g>
                  ))}
                </g>
              </g>
              {/* numbered pins (outside the scaled group so they keep their size) */}
              {A.regions.map((r, i) => {
                const p = vb(r.pin);
                return (
                  <g key={i} className="pin" transform={`translate(${p.x} ${p.y})`}>
                    <circle r="17" fill="#fff" />
                    <circle r="13.5" fill={CAT_COLOR[catOf(r.id)]} />
                    <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="Manrope, sans-serif">{r.id}</text>
                  </g>
                );
              })}
            </g>
          </g>

          {/* the ring of real products */}
          {A.cuts.map((c) => {
            const w = photoW, h = (w * c.h) / c.w;
            return (
              <g key={c.id} className="photo" data-id={c.id}>
                <image href={`/cuts/${c.id}.webp`} x={-w / 2} y={-h / 2} width={w} height={h} style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,.5))" }} />
                <g className="film" opacity="0">
                  <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx="13" fill="url(#rfilm)" stroke="#fff" strokeOpacity=".75" strokeWidth="1.6" />
                  <path d={`M${-w / 2 - 2} ${-h / 2 + 18} L${-w / 2 + 14} ${-h / 2 - 4} L${-w / 2 + 24} ${-h / 2 - 4} L${-w / 2 - 2} ${-h / 2 + 32}Z`} fill="#fff" opacity=".35" />
                  <g transform={`translate(${w / 2 - 22} ${h / 2 + 2})`}>
                    <rect x="-22" y="-8" width="44" height="15" rx="3" fill="#fff" />
                    <rect x="-22" y="-8" width="14" height="15" rx="3" fill={CAT_COLOR[c.cat]} />
                    <svg x="-6" y="-5" width="24" height="9" viewBox={WORD.viewBox}><path d={WORD.d} fill={BRAND_RED} fillRule="evenodd" /></svg>
                  </g>
                </g>
                <g transform={`translate(${-w / 2 + 6} ${-h / 2 - 2})`}>
                  <circle r="13" fill={CAT_COLOR[c.cat]} stroke="#fff" strokeWidth="2.5" />
                  <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="Manrope, sans-serif">{c.id}</text>
                </g>
                <text y={h / 2 + 18} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff6f1" fontFamily="Manrope, sans-serif" className="max-lg:hidden">
                  {t.cuts[c.id].name}
                </text>
                {c.price && (
                  <text y={h / 2 + 36} textAnchor="middle" fontSize="13" fontWeight="800" fill="#ff6a5c" fontFamily="Manrope, sans-serif" className="max-lg:hidden">
                    {money(c.price)} {t.price.perKg}
                  </text>
                )}
              </g>
            );
          })}
          <g className="ring-center" opacity="0">
            <text x="500" y="400" textAnchor="middle" fontSize="120" fontWeight="900" fill="#fff" fontFamily="Unbounded, Manrope, sans-serif">{N}</text>
            <text x="500" y="440" textAnchor="middle" fontSize="20" fontWeight="700" letterSpacing="5" fill="#a10f17" fontFamily="Manrope, sans-serif">{t.piecesBy[shown].toUpperCase()}</text>
          </g>
        </svg>
        </div>
      </div>

      {/* category legend */}
      <div className="legend absolute bottom-8 right-8 z-[6] hidden flex-wrap justify-end gap-2 opacity-0 lg:flex">
        {A.cats.map((c) => (
          <span key={c} className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-ink/60 px-3 py-1.5 text-xs font-semibold backdrop-blur">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: CAT_COLOR[c] }} /> {t.cats[c]}
          </span>
        ))}
      </div>

      <div className="scroll-hint absolute bottom-6 left-1/2 z-[6] hidden sm:flex -translate-x-1/2 flex-col items-center gap-2.5 text-[11px] tracking-[.25em] text-cream-muted">
        <i className="relative h-9 w-[22px] rounded-xl border-[1.5px] border-cream-muted after:absolute after:left-1/2 after:top-[7px] after:h-[7px] after:w-[3px] after:animate-wheel after:rounded-sm after:bg-aqvo after:content-['']" />
        {t.hero.hint}
      </div>
    </section>
  );
}
