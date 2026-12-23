"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { cutById } from "@/lib/data";
import { tone, money } from "@/lib/colors";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
import { useCart } from "./Cart";

const WEIGHTS = [0.5, 1, 2, 5, 10];

type Props = {
  id: string;
  from: DOMRect;
  ids: string[];
  onChange: (id: string) => void;
  onClose: () => void;
  getRect: (id: string) => DOMRect | null;
};

/** Detail view: the clicked cut flies to the centre and turns, its number and glow rise behind it, the info slides in. */
export default function CutDetail({ id, from, ids, onChange, onClose, getRect }: Props) {
  const { t, lang } = useLang();
  const cart = useCart();
  const root = useRef<HTMLDivElement>(null);
  const meat = useRef<HTMLImageElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const [kg, setKg] = useState(1);
  const [added, setAdded] = useState(false);
  const first = useRef(true);
  const c = cutById(id);
  const ct = t.cuts[id];
  const idx = ids.indexOf(id);
  const fmt = (n: number) => (lang === "en" ? String(n) : String(n).replace(".", ","));

  useLayoutEffect(() => {
    if (!first.current) return;
    first.current = false;
    window.__lenis?.stop();
    const to = meat.current!.getBoundingClientRect();
    const tl = gsap.timeline();
    tl.fromTo(root.current, { backgroundColor: "rgba(18,6,7,0)", backdropFilter: "blur(0px)" }, { backgroundColor: "rgba(18,6,7,.92)", backdropFilter: "blur(16px)", duration: 0.55 }, 0)
      .fromTo(meat.current,
        { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: from.width / to.width, rotation: -10 },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.95, ease: "expo.inOut" }, 0)
      .fromTo(glow.current, { opacity: 0, scale: 0.4 }, { opacity: 0.55, scale: 1, duration: 1.1, ease: "power3.out" }, 0.25)
      .fromTo(num.current, { opacity: 0, y: 60, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" }, 0.35)
      .fromTo(info.current!.children, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, 0.5)
      .fromTo(".detail-chrome", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.7);
  }, [from]);

  const switchTo = (next: string, dir: number) => {
    const tl = gsap.timeline();
    tl.to(meat.current, { x: -140 * dir, opacity: 0, rotation: -14 * dir, duration: 0.3, ease: "power2.in" }, 0)
      .to(num.current, { opacity: 0, y: -30, duration: 0.25 }, 0)
      .to(info.current!.children, { opacity: 0, x: -20 * dir, duration: 0.2, stagger: 0.02 }, 0)
      .add(() => { onChange(next); setKg(1); setAdded(false); })
      .fromTo(meat.current, { x: 140 * dir, opacity: 0, rotation: 14 * dir }, { x: 0, opacity: 1, rotation: 0, duration: 0.6, ease: "power3.out" })
      .fromTo(num.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, "<0.1")
      .fromTo(info.current!.children, { opacity: 0, x: 20 * dir }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.05 }, "<");
  };

  const close = () => {
    const to = meat.current!.getBoundingClientRect();
    const back = getRect(id);
    const tl = gsap.timeline({ onComplete: () => { window.__lenis?.start(); onClose(); } });
    tl.to([info.current, num.current, glow.current, ".detail-chrome"], { opacity: 0, duration: 0.25 }, 0)
      .to(root.current, { backgroundColor: "rgba(18,6,7,0)", backdropFilter: "blur(0px)", duration: 0.5 }, 0.1);
    if (back) tl.to(meat.current, { x: back.left + back.width / 2 - (to.left + to.width / 2), y: back.top + back.height / 2 - (to.top + to.height / 2), scale: back.width / to.width, rotation: 0, duration: 0.7, ease: "expo.inOut" }, 0);
    else tl.to(meat.current, { opacity: 0, scale: 0.7, duration: 0.35 }, 0);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight" && idx < ids.length - 1) switchTo(ids[idx + 1], 1);
      if (e.key === "ArrowLeft" && idx > 0) switchTo(ids[idx - 1], -1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const addToCart = () => {
    cart.add(id, kg);
    setAdded(true);
    gsap.fromTo(meat.current, { scale: 1 }, { scale: 0.92, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" });
  };

  return (
    <div ref={root} className="fixed inset-x-0 bottom-0 z-[70] max-h-[92svh] overflow-y-auto rounded-t-[28px] bg-ink text-cream sm:inset-0 sm:max-h-none sm:rounded-none" role="dialog" aria-modal="true" aria-label={ct.name}
      onClick={(e) => { if (e.target === root.current || (e.target as HTMLElement).dataset.backdrop) close(); }} data-lenis-prevent>
      <button onClick={close} aria-label={t.catalog.close} className="detail-chrome fixed right-4 top-4 z-10 grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/5 backdrop-blur transition hover:bg-aqvo sm:right-8 sm:top-8">
        <Icon name="close" />
      </button>

      <div data-backdrop="1" className="mx-auto grid min-h-full max-w-[1240px] items-center gap-6 px-4 py-20 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        {/* stage */}
        <div className="relative grid place-items-center">
          <span ref={glow} className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]" style={{ background: tone(c.cat) }} />
          <span ref={num} className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-[46vw] font-black leading-none text-transparent sm:text-[34vw] lg:text-[300px] [-webkit-text-stroke:2px_var(--c)]"
            style={{ ["--c" as string]: tone(c.cat) }}>{id}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={meat} src={`/cuts/${id}.webp`} alt={ct.name} draggable={false}
            className="relative z-[1] aspect-[4/3] w-full max-w-[640px] object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,.6)]" />
          <span className="detail-chrome absolute bottom-[4%] left-1/2 h-8 w-[55%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-2xl" />
          <div className="detail-chrome relative z-[2] mt-2 flex items-center gap-3">
            <button disabled={idx <= 0} onClick={() => switchTo(ids[idx - 1], -1)} aria-label={t.catalog.prev}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 transition hover:border-white/50 disabled:opacity-25">
              <Icon name="arrow" className="h-4 w-4 rotate-180" />
            </button>
            <span className="min-w-16 text-center font-display text-sm font-black">{String(idx + 1).padStart(2, "0")} / {String(ids.length).padStart(2, "0")}</span>
            <button disabled={idx >= ids.length - 1} onClick={() => switchTo(ids[idx + 1], 1)} aria-label={t.catalog.next}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 transition hover:border-white/50 disabled:opacity-25">
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* info */}
        <div ref={info} className="relative z-[2] space-y-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 min-w-11 place-items-center rounded-full px-2 font-display text-sm font-black text-white" style={{ background: tone(c.cat) }}>{id}</span>
            <span className="text-xs font-bold uppercase tracking-[.18em]" style={{ color: tone(c.cat) }}>{t.cats[c.cat]}</span>
          </div>
          <div>
            <h3 className="font-display text-[clamp(32px,4vw,56px)] font-black leading-[1.02]">{ct.name}</h3>
            <div className="mt-2 text-sm text-cream-muted">{ct.alt}</div>
          </div>
          <p className="max-w-[44ch] text-[17px] leading-relaxed text-cream/85">{ct.desc}</p>
          {c.price ? (
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-[30px] font-black leading-none text-cream">{money(c.price)} <span className="text-base font-bold text-cream-muted">{t.price.perKg}</span></span>
              <span className="text-sm text-cream-muted">{t.price.total}: <b className="text-aqvo-soft">{money(c.price * kg)} {t.price.cur}</b></span>
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {ct.use.split(",").map((u) => (
              <span key={u} className="rounded-full border border-white/12 bg-white/[.04] px-3.5 py-1.5 text-sm">{u.trim()}</span>
            ))}
          </div>
          <div>
            <div className="mb-2.5 text-xs font-bold uppercase tracking-[.16em] text-cream-dim">{t.catalog.weight}</div>
            <div className="flex flex-wrap gap-2">
              {WEIGHTS.map((w) => (
                <button key={w} onClick={() => { setKg(w); setAdded(false); }}
                  className={`rounded-full border px-4 py-2 text-sm font-bold transition ${kg === w ? "border-cream bg-cream text-ink" : "border-white/15 hover:border-white/50"}`}>
                  {fmt(w)} {t.order.kg}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button onClick={addToCart} className={`btn flex-1 py-4 text-base text-white ${added ? "bg-halal" : "bg-aqvo hover:bg-aqvo-dark"}`}>
              <Icon name={added ? "check" : "box"} className="h-5 w-5" /> {added ? t.catalog.inCart : `${t.catalog.toCart} · ${fmt(kg)} ${t.order.kg}`}
            </button>
            {cart.items.length > 0 && (
              <button onClick={() => { close(); setTimeout(() => cart.setDrawer(true), 750); }} className="btn border border-white/25 py-4 hover:bg-white hover:text-ink">
                {t.cart.title} ({cart.items.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
