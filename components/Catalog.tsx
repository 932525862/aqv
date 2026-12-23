"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ANIMALS, cutById, type CatId } from "@/lib/data";
import { tone, money } from "@/lib/colors";
import { useAnimal } from "./Animal";
import CutDetail from "./CutDetail";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
import { useCart } from "./Cart";
import { AnimalTabs } from "./Story";

gsap.registerPlugin(ScrollTrigger);

const DRIFT_MS = 1200; // how long the rows drift before opening the next cut
const SHOW_MS = 1500;  // how long each cut's details stay open automatically (1.5 seconds)
const QUICK_WEIGHTS = [0.5, 1, 2, 5];

/** One endlessly drifting row of cuts. Hover pauses it, scrolling speeds it up. */
function Row({
  ids,
  dir,
  paused,
  onOpen,
  first,
  openId,
  highlightId,
}: {
  ids: string[];
  dir: 1 | -1;
  paused: boolean;
  onOpen: (id: string, el: HTMLElement) => void;
  first: boolean;
  openId?: string;
  highlightId?: string | null;
}) {
  const { t } = useLang();
  const cart = useCart();
  const track = useRef<HTMLDivElement>(null);
  const set = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const state = useRef({ x: 0, speed: 1, boost: 0 });
  const copies = Math.max(2, Math.ceil(14 / Math.max(1, ids.length)) + 1);

  useEffect(() => {
    const st = ScrollTrigger.create({
      onUpdate: (s) => {
        state.current.boost = Math.min(6, Math.abs(s.getVelocity()) / 300);
      },
    });
    const tick = (_: number, dt: number) => {
      const s = state.current,
        w = set.current?.offsetWidth || 1;
      const target = hover || paused ? 0 : 1;
      s.speed += (target - s.speed) * 0.06;
      s.boost *= 0.92;
      s.x -= dir * (0.035 * dt) * (s.speed + s.boost * s.speed);
      s.x = ((s.x % w) + w) % w - w; // keep within [-w, 0)
      if (track.current) track.current.style.transform = `translate3d(${s.x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, [dir, hover, paused]);

  return (
    <div
      className="relative overflow-hidden py-4"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHover(false); }}
    >
      <div ref={track} className="flex w-max will-change-transform">
        {Array.from({ length: copies }).map((_, k) => (
          <div key={k} ref={k === 0 ? set : undefined} className="meat-row flex">
            {ids.map((id, i) => {
              const c = cutById(id),
                ct = t.cuts[id];
              const isHighlighted = highlightId === id;
              return (
                <button
                  key={id}
                  onClick={(e) => onOpen(id, e.currentTarget.querySelector(".meat-img") as HTMLElement)}
                  tabIndex={k === 0 ? 0 : -1}
                  aria-hidden={k !== 0}
                  className="meat-card group relative w-[180px] shrink-0 px-2 text-left outline-none sm:w-[270px] sm:px-3 lg:w-[310px]"
                  aria-label={`${id} ${ct.name}`}
                >
                  <div className="relative h-[150px] sm:h-[190px] lg:h-[210px]">
                    {/* giant outlined number behind the meat */}
                    <span
                      className={`pointer-events-none absolute -top-2 left-0 font-display text-[110px] font-black leading-none text-transparent transition duration-500 [-webkit-text-stroke:1.5px_var(--c)] group-hover:opacity-80 lg:text-[132px] ${isHighlighted ? "opacity-85" : "opacity-30"}`}
                      style={{ ["--c" as string]: tone(c.cat) }}
                    >
                      {id}
                    </span>
                    {/* soft glow + floor shadow */}
                    <span className="absolute inset-x-[12%] bottom-3 h-6 rounded-[50%] bg-black/60 blur-xl transition duration-500 group-hover:inset-x-[8%] group-hover:bg-black/70" />
                    <span
                      className={`absolute inset-[18%] rounded-full blur-3xl transition duration-500 group-hover:opacity-60 ${isHighlighted ? "opacity-60" : "opacity-0"}`}
                      style={{ background: tone(c.cat) }}
                    />
                    <span className="absolute inset-x-[4%] bottom-6 top-6" style={{ animation: `meatFloat ${4.4 + (i % 3) * 0.7}s ease-in-out ${-i * 0.6}s infinite` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/cuts/${id}.webp`}
                        alt={ct.name}
                        draggable={false}
                        loading="lazy"
                        data-slot={first && k === 0 ? id : undefined}
                        data-cut={id}
                        style={{ visibility: openId === id ? "hidden" : undefined }}
                        className={`meat-img h-full w-full object-contain drop-shadow-[0_22px_22px_rgba(0,0,0,.55)] transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:-rotate-3 group-hover:scale-[1.12] ${isHighlighted ? "-translate-y-1.5 scale-[1.08]" : ""}`}
                      />
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2.5">
                    <span className="grid h-8 min-w-8 place-items-center rounded-full px-1.5 font-display text-xs font-black text-white" style={{ background: tone(c.cat) }}>
                      {id}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-display text-[15px] font-black">{ct.name}</div>
                      <div className="truncate text-xs text-cream-muted">
                        {cart.has(id) ? (
                          <span className="font-bold text-halal-light">✓ {t.catalog.inCart}</span>
                        ) : c.price ? (
                          <span className="font-bold text-aqvo-soft">
                            {money(c.price)} {t.price.perKg}
                          </span>
                        ) : (
                          t.cats[c.cat]
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Inline detail card that opens automatically after the cuts drift, stays 2s, then closes. */
function AutoShowcase({
  id,
  idx,
  total,
  closing,
  holdPaused,
  onHoverChange,
  onPrev,
  onNext,
  onClose,
  onExpand,
}: {
  id: string;
  idx: number;
  total: number;
  closing: boolean;
  holdPaused: boolean;
  onHoverChange: (hovered: boolean) => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onExpand: (id: string, imgEl: HTMLElement) => void;
}) {
  const { t, lang } = useLang();
  const cart = useCart();
  const box = useRef<HTMLDivElement>(null);
  const meat = useRef<HTMLImageElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const [kg, setKg] = useState(1);
  const [added, setAdded] = useState(false);

  const c = cutById(id);
  const ct = t.cuts[id];
  const fmt = (n: number) => (lang === "en" ? String(n) : String(n).replace(".", ","));

  useEffect(() => {
    setKg(1);
    setAdded(false);
  }, [id]);

  useLayoutEffect(() => {
    if (!box.current || !meat.current || !info.current) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .fromTo(box.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
        .fromTo(meat.current, { opacity: 0, scale: 0.72, x: -45, rotation: -8 }, { opacity: 1, scale: 1, x: 0, rotation: 0, duration: 0.55, ease: "power3.out" }, 0.05)
        .fromTo(glow.current, { opacity: 0, scale: 0.5 }, { opacity: 0.55, scale: 1, duration: 0.65, ease: "power2.out" }, 0.1)
        .fromTo(num.current, { opacity: 0, y: 24, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, 0.12)
        .fromTo(info.current!.children, { opacity: 0, x: 26 }, { opacity: 1, x: 0, duration: 0.42, stagger: 0.05, ease: "power3.out" }, 0.16);
    }, box);
    return () => ctx.revert();
  }, [id]);

  useEffect(() => {
    if (!closing || !box.current) return;
    gsap.to(box.current, { opacity: 0, scale: 0.98, duration: 0.3, ease: "power2.in" });
  }, [closing]);

  const addToCart = () => {
    cart.add(id, kg);
    setAdded(true);
    if (meat.current) gsap.fromTo(meat.current, { scale: 1 }, { scale: 0.93, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" });
  };

  return (
    <div
      ref={box}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") onHoverChange(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") onHoverChange(false); }}
      className="absolute inset-0 z-20 flex items-start justify-center overflow-y-auto px-3 py-4 backdrop-blur-xl sm:items-center sm:px-6 sm:py-6"
      style={{ backgroundColor: "rgba(18, 6, 7, 0.95)" }}
    >
      {/* close button — always visible top-right */}
      <button
        type="button"
        onClick={onClose}
        aria-label={t.catalog.close}
        className="fixed right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-ink/70 text-cream backdrop-blur transition hover:bg-aqvo sm:right-5 sm:top-5 sm:h-10 sm:w-10"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>

      <div className="relative mx-auto w-full max-w-[1160px] pt-10 sm:pt-0">
        {/* Mobile: horizontal mini-header (image left, title+nav right) */}
        <div className="flex items-center gap-3 sm:hidden">
          {/* small meat image */}
          <div className="relative shrink-0">
            <span ref={glow} className="pointer-events-none absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 rounded-full blur-[40px]" style={{ background: tone(c.cat) }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={meat}
              src={`/cuts/${id}.webp`}
              alt={ct.name}
              draggable={false}
              onClick={() => meat.current && onExpand(id, meat.current)}
              className="relative z-[1] h-[90px] w-[120px] cursor-pointer object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,.7)]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 pb-1">
              <span className="grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-display text-[11px] font-black text-white" style={{ background: tone(c.cat) }}>{id}</span>
              <span className="text-[10px] font-bold uppercase tracking-[.15em]" style={{ color: tone(c.cat) }}>{t.cats[c.cat]}</span>
            </div>
            <div className="truncate font-display text-[18px] font-black leading-[1.1]">{ct.name}</div>
            {/* prev/next nav */}
            <div className="mt-1.5 flex items-center gap-2">
              <button type="button" onClick={onPrev} aria-label={t.catalog.prev} className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-white/[.05]">
                <Icon name="arrow" className="h-3 w-3 rotate-180" />
              </button>
              <span className="font-display text-[11px] font-black tracking-wider text-cream-muted">
                {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <button type="button" onClick={onNext} aria-label={t.catalog.next} className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-white/[.05]">
                <Icon name="arrow" className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: stacked details */}
        <div ref={info} className="mt-3 space-y-2.5 sm:hidden">
          <p className="text-[13px] leading-relaxed text-cream/80">{ct.desc}</p>
          {c.price ? (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className="font-display text-xl font-black text-cream">
                {money(c.price)} <span className="text-xs font-bold text-cream-muted">{t.price.perKg}</span>
              </span>
              <span className="text-xs text-cream-muted">
                {t.price.total}: <b className="text-aqvo-soft">{money(c.price * kg)} {t.price.cur}</b>
              </span>
            </div>
          ) : null}
          <div className="flex flex-wrap gap-1.5">
            {ct.use.split(",").map((u) => (
              <span key={u} className="rounded-full border border-white/12 bg-white/[.04] px-2.5 py-0.5 text-[11px]">{u.trim()}</span>
            ))}
          </div>
          {/* weight buttons */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_WEIGHTS.map((w) => (
              <button type="button" key={w} onClick={() => { setKg(w); setAdded(false); }}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition ${kg === w ? "border-cream bg-cream text-ink" : "border-white/15"}`}>
                {fmt(w)} {t.order.kg}
              </button>
            ))}
          </div>
          <div className="flex gap-2 pt-0.5">
            <button type="button" onClick={addToCart}
              className={`btn flex-1 py-2.5 text-sm text-white ${added ? "bg-halal" : "bg-aqvo"}`}>
              <Icon name={added ? "check" : "box"} className="h-4 w-4" /> {added ? t.catalog.inCart : `${t.catalog.toCart} · ${fmt(kg)} ${t.order.kg}`}
            </button>
            <button type="button" onClick={() => meat.current && onExpand(id, meat.current)}
              className="btn border border-white/20 py-2.5 text-sm">
              {t.catalog.open}
            </button>
          </div>
        </div>

        {/* Desktop/tablet: original two-column layout */}
        <div className="hidden items-center gap-6 sm:grid lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          {/* left: meat image + glowing number */}
          <div className="relative grid place-items-center">
            <span className="pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]" style={{ background: tone(c.cat) }} />
            <span
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-[180px] font-black leading-none text-transparent [-webkit-text-stroke:2px_var(--c)] lg:text-[230px]"
              style={{ ["--c" as string]: tone(c.cat) }}
            >
              {id}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/cuts/${id}.webp`}
              alt={ct.name}
              draggable={false}
              onClick={() => meat.current && onExpand(id, meat.current)}
              className="relative z-[1] aspect-[4/3] h-[230px] cursor-pointer object-contain drop-shadow-[0_30px_32px_rgba(0,0,0,.65)] transition-transform duration-300 hover:scale-[1.03] lg:h-[310px]"
            />
            <div className="relative z-[2] mt-2 flex items-center gap-3">
              <button type="button" onClick={onPrev} aria-label={t.catalog.prev} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[.04] transition hover:border-white/50">
                <Icon name="arrow" className="h-3.5 w-3.5 rotate-180" />
              </button>
              <span className="min-w-14 text-center font-display text-xs font-black tracking-wider text-cream-muted">
                {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <button type="button" onClick={onNext} aria-label={t.catalog.next} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[.04] transition hover:border-white/50">
                <Icon name="arrow" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* right: full cut info */}
          <div className="relative z-[2] space-y-3 sm:space-y-4 pr-4 lg:pr-0">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 min-w-9 place-items-center rounded-full px-2 font-display text-xs font-black text-white" style={{ background: tone(c.cat) }}>{id}</span>
              <span className="text-[11px] font-bold uppercase tracking-[.18em]" style={{ color: tone(c.cat) }}>{t.cats[c.cat]}</span>
            </div>
            <div>
              <h3 className="font-display text-[clamp(24px,3.2vw,42px)] font-black leading-[1.04]">{ct.name}</h3>
              <div className="mt-1 text-xs text-cream-muted sm:text-sm">{ct.alt}</div>
            </div>
            <p className="max-w-[44ch] text-sm leading-relaxed text-cream/85 sm:text-[15px]">{ct.desc}</p>
            {c.price ? (
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-display text-2xl font-black leading-none text-cream sm:text-[26px]">
                  {money(c.price)} <span className="text-sm font-bold text-cream-muted">{t.price.perKg}</span>
                </span>
                <span className="text-xs text-cream-muted sm:text-sm">
                  {t.price.total}: <b className="text-aqvo-soft">{money(c.price * kg)} {t.price.cur}</b>
                </span>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-1.5">
              {ct.use.split(",").map((u) => (
                <span key={u} className="rounded-full border border-white/12 bg-white/[.04] px-3 py-1 text-xs sm:text-sm">{u.trim()}</span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {QUICK_WEIGHTS.map((w) => (
                <button type="button" key={w} onClick={() => { setKg(w); setAdded(false); }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition sm:px-3.5 sm:text-sm ${kg === w ? "border-cream bg-cream text-ink" : "border-white/15 hover:border-white/50"}`}>
                  {fmt(w)} {t.order.kg}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button type="button" onClick={addToCart}
                className={`btn flex-1 py-3 text-sm text-white sm:py-3.5 sm:text-base ${added ? "bg-halal" : "bg-aqvo hover:bg-aqvo-dark"}`}>
                <Icon name={added ? "check" : "box"} className="h-4 w-4 sm:h-5 sm:w-5" /> {added ? t.catalog.inCart : `${t.catalog.toCart} · ${fmt(kg)} ${t.order.kg}`}
              </button>
              <button type="button" onClick={() => meat.current && onExpand(id, meat.current)}
                className="btn border border-white/20 py-3 text-sm hover:bg-white hover:text-ink sm:py-3.5">
                {t.catalog.open}
              </button>
            </div>
          </div>
        </div>

        {/* progress bar — always at bottom */}
        <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          {!holdPaused && !closing && (
            <div key={`prog-${id}`} className="h-full w-full origin-left rounded-full bg-aqvo"
              style={{ animation: `tabProgress ${SHOW_MS}ms linear both` }} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function Catalog() {
  const { t } = useLang();
  const cart = useCart();
  const { animal } = useAnimal();
  const A = ANIMALS[animal];
  const [cat, setCat] = useState<CatId | "all">("all");
  const [open, setOpen] = useState<{ id: string; from: DOMRect } | null>(null);
  const clicked = useRef<{ id: string; el: HTMLElement } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [hoverShowcase, setHoverShowcase] = useState(false);
  const [autoIdx, setAutoIdx] = useState(0);
  const [showcaseId, setShowcaseId] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);

  const rows = A.rows.map((r) => r.filter((id) => cat === "all" || cutById(id).cat === cat)).filter((r) => r.length);
  const order = rows.flat();

  useEffect(() => {
    setCat("all");
    setOpen(null);
    setShowcaseId(null);
    setClosing(false);
    setAutoIdx(0);
  }, [animal]);

  useEffect(() => {
    setShowcaseId(null);
    setClosing(false);
    setAutoIdx(0);
  }, [cat]);

  // Observe whether the catalog stage is visible on screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const closeShowcaseAndAdvance = useCallback(
    (advance = 1) => {
      setClosing(true);
      window.setTimeout(() => {
        setShowcaseId(null);
        setClosing(false);
        setHoverShowcase(false);
        if (order.length > 0) setAutoIdx((i) => (i + advance + order.length) % order.length);
      }, 310);
    },
    [order.length]
  );

  // Automatic cycle: drift (1.6s) -> open details (2s) -> close -> next cut
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!inView || autoPaused || open || order.length === 0) return;

    if (!showcaseId) {
      const tDrift = window.setTimeout(() => {
        const nextId = order[autoIdx % order.length];
        if (nextId) {
          setClosing(false);
          setShowcaseId(nextId);
        }
      }, DRIFT_MS);
      return () => clearTimeout(tDrift);
    }

    if (hoverShowcase || closing) return;

    const tShow = window.setTimeout(() => {
      closeShowcaseAndAdvance(1);
    }, SHOW_MS);
    return () => clearTimeout(tShow);
  }, [inView, autoPaused, open, order, showcaseId, autoIdx, hoverShowcase, closing, closeShowcaseAndAdvance]);

  const activeAutoIdx = showcaseId ? Math.max(0, order.indexOf(showcaseId)) : autoIdx % Math.max(1, order.length);
  const highlightId = !showcaseId && inView && !autoPaused && !open && order.length > 0 ? order[autoIdx % order.length] : null;

  return (
    <section id="bolimlar" className="relative overflow-hidden bg-ink py-24 text-cream lg:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_55%,rgba(124,11,16,.45),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
      <div className="container-x relative">
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="eyebrow reveal mb-3">{t.catalog.eyebrow}</div>
            <h2 className="h-section reveal">
              {t.catalog.title[0]}
              <span className="text-aqvo-soft">{t.catalog.title[1]}</span>
              {t.catalog.title[2]}
            </h2>
          </div>
          <div className="reveal space-y-5" data-delay=".1">
            <p className="text-[16px] leading-relaxed text-cream-muted">{animal === "beef" ? t.catalog.p : t.catPBy[animal]}</p>
            <AnimalTabs />
          </div>
        </div>
        <div className="reveal -mx-4 mt-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {(["all", ...A.cats] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition ${cat === c ? "border-cream bg-cream text-ink" : "border-white/15 text-cream-muted hover:border-white/40 hover:text-cream"}`}
            >
              {c !== "all" && <span className="h-2.5 w-2.5 rounded-full" style={{ background: tone(c) }} />}
              {c === "all" ? t.catalog.all : t.cats[c]}
              <span className="text-xs opacity-60">{c === "all" ? A.cuts.length + A.extra.length : [...A.cuts, ...A.extra].filter((x) => x.cat === c).length}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setAutoPaused((p) => !p);
              if (!autoPaused) {
                setShowcaseId(null);
                setClosing(false);
              }
            }}
            className="ml-auto flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/[.04] px-3.5 py-2 text-xs font-bold text-cream-muted transition hover:border-white/40 hover:text-cream"
          >
            <span className={`h-2 w-2 rounded-full ${autoPaused ? "bg-cream-dim" : "animate-pulse bg-aqvo"}`} />
            {autoPaused ? t.catalog.autoPlay : t.catalog.autoPause}
          </button>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {[...A.cuts, ...A.extra]
            .filter((c) => cat === "all" || c.cat === cat)
            .map((c) => {
              const ct = t.cuts[c.id];
              const inCart = cart.items.find((i) => i.id === c.id);
              return (
                <article key={c.id} className="group min-w-0 overflow-hidden rounded-[20px] border border-white/10 bg-ink-800 shadow-[0_14px_35px_-28px_rgba(0,0,0,.9)] transition duration-300 hover:-translate-y-1 hover:border-white/25 sm:rounded-[24px]">
                  <button
                    type="button"
                    onClick={(e) => {
                      clicked.current = { id: c.id, el: e.currentTarget };
                      setOpen({ id: c.id, from: e.currentTarget.getBoundingClientRect() });
                    }}
                    className="relative block w-full"
                    aria-label={`${ct.name} — ${t.catalog.open}`}
                  >
                    <div className="absolute left-2.5 top-2.5 z-[2] rounded-full bg-ink/80 px-2 py-1 text-[10px] font-black text-white backdrop-blur sm:left-3 sm:top-3">{c.id}</div>
                    {inCart && (
                      <div className="absolute right-2.5 top-2.5 z-[2] rounded-full bg-halal px-2 py-1 text-[10px] font-black text-white sm:right-3 sm:top-3">{inCart.kg} {t.order.kg}</div>
                    )}
                    <div className="grid aspect-[4/3.2] place-items-center bg-gradient-to-b from-white/[.055] to-white/[.015] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/cuts/${c.id}.webp`} alt={ct.name} loading="lazy" className="h-full w-full object-contain drop-shadow-[0_16px_16px_rgba(0,0,0,.5)] transition duration-500 group-hover:scale-105" />
                    </div>
                  </button>
                  <div className="p-3 sm:p-4">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-[.12em] text-aqvo-soft">{t.cats[c.cat]}</div>
                    <h3 className="line-clamp-2 min-h-[40px] font-display text-[13px] font-black leading-[1.25] sm:min-h-[44px] sm:text-[15px]">{ct.name}</h3>
                    <p className="mt-1.5 line-clamp-2 min-h-[36px] text-[11px] leading-relaxed text-cream-muted sm:text-xs">{ct.desc}</p>
                    {c.price ? (
                      <div className="mt-3 font-display text-[14px] font-black text-white sm:text-[16px]">{money(c.price)} <span className="text-[10px] text-cream-muted">{t.price.perKg}</span></div>
                    ) : (
                      <div className="mt-3 text-[11px] font-semibold text-cream-muted">{t.price.onRequest}</div>
                    )}
                    {inCart ? (
                      <div className="mt-3 grid grid-cols-[36px_1fr_36px] items-center rounded-full border border-white/15 bg-white/[.04]">
                        <button type="button" aria-label="-" onClick={() => (inCart.kg - 0.5 < 0.5 ? cart.remove(c.id) : cart.setKg(c.id, inCart.kg - 0.5))} className="grid h-9 place-items-center text-lg font-black">−</button>
                        <span className="text-center text-xs font-black">{inCart.kg} {t.order.kg}</span>
                        <button type="button" aria-label="+" onClick={() => cart.setKg(c.id, inCart.kg + 0.5)} className="grid h-9 place-items-center text-lg font-black">+</button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => cart.add(c.id, 1)} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-aqvo text-xs font-black text-white transition active:scale-[.98] hover:bg-aqvo-dark">
                        <span className="text-lg leading-none">+</span> {t.catalog.toCart}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
        </div>
      </div>

      <div
        ref={stageRef}
        key={animal + cat}
        className="relative mt-10 flex min-h-[420px] flex-col justify-center overflow-hidden sm:min-h-[500px] lg:min-h-[520px]"
        style={{ animation: "fadeUp .35s ease-out both" }}
      >
        <div className="[mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]">
          {rows.map((r, i) => (
            <Row
              key={i}
              ids={r}
              dir={i % 2 ? -1 : 1}
              first
              paused={!!open || !!showcaseId}
              openId={open?.id}
              highlightId={highlightId}
              onOpen={(id, el) => {
                setShowcaseId(null);
                setClosing(false);
                clicked.current = { id, el };
                setOpen({ id, from: el.getBoundingClientRect() });
              }}
            />
          ))}
        </div>

        {showcaseId && !open && (
          <AutoShowcase
            id={showcaseId}
            idx={activeAutoIdx}
            total={order.length}
            closing={closing}
            holdPaused={hoverShowcase || autoPaused}
            onHoverChange={setHoverShowcase}
            onPrev={() => {
              if (!order.length) return;
              const prevIdx = (activeAutoIdx - 1 + order.length) % order.length;
              setAutoIdx(prevIdx);
              setClosing(false);
              setShowcaseId(order[prevIdx]);
            }}
            onNext={() => {
              if (!order.length) return;
              const nextIdx = (activeAutoIdx + 1) % order.length;
              setAutoIdx(nextIdx);
              setClosing(false);
              setShowcaseId(order[nextIdx]);
            }}
            onClose={() => closeShowcaseAndAdvance(1)}
            onExpand={(id, el) => {
              setShowcaseId(null);
              setClosing(false);
              clicked.current = { id, el };
              setOpen({ id, from: el.getBoundingClientRect() });
            }}
          />
        )}
      </div>

      <div className="container-x relative mt-6 text-center text-xs font-semibold uppercase tracking-[.18em] text-cream-dim">{t.catalog.rackHint}</div>

      {open && (
        <CutDetail
          id={open.id}
          from={open.from}
          ids={order}
          onChange={(id) => setOpen((o) => (o ? { ...o, id } : o))}
          onClose={() => setOpen(null)}
          getRect={(id) => (clicked.current?.id === id ? clicked.current.el : document.querySelector<HTMLElement>(`[data-slot="${id}"]`))?.getBoundingClientRect() ?? null}
        />
      )}
    </section>
  );
}
