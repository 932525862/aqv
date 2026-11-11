"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ANIMALS, cutById, type CatId } from "@/lib/data";
import { tone, money } from "@/lib/colors";
import { useAnimal } from "./Animal";
import CutDetail from "./CutDetail";
import { useLang } from "./LangProvider";
import { useCart } from "./Cart";
import { AnimalTabs } from "./Story";

gsap.registerPlugin(ScrollTrigger);


/** One endlessly drifting row of cuts. Hover pauses it, scrolling speeds it up. */
function Row({ ids, dir, paused, onOpen, first, openId }: { ids: string[]; dir: 1 | -1; paused: boolean; onOpen: (id: string, el: HTMLElement) => void; first: boolean; openId?: string }) {
  const { t } = useLang();
  const cart = useCart();
  const track = useRef<HTMLDivElement>(null);
  const set = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const state = useRef({ x: 0, speed: 1, boost: 0 });
  const copies = Math.max(2, Math.ceil(14 / Math.max(1, ids.length)) + 1);

  useEffect(() => {
    const st = ScrollTrigger.create({ onUpdate: (s) => { state.current.boost = Math.min(6, Math.abs(s.getVelocity()) / 300); } });
    const tick = (_: number, dt: number) => {
      const s = state.current, w = set.current?.offsetWidth || 1;
      const target = hover || paused ? 0 : 1;
      s.speed += (target - s.speed) * 0.06;
      s.boost *= 0.92;
      s.x -= dir * (0.035 * dt) * (s.speed + s.boost * s.speed);
      s.x = ((s.x % w) + w) % w - w; // keep within [-w, 0)
      if (track.current) track.current.style.transform = `translate3d(${s.x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); st.kill(); };
  }, [dir, hover, paused]);

  return (
    <div className="relative overflow-hidden py-4" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div ref={track} className="flex w-max will-change-transform">
        {Array.from({ length: copies }).map((_, k) => (
          <div key={k} ref={k === 0 ? set : undefined} className="meat-row flex">
            {ids.map((id, i) => {
              const c = cutById(id), ct = t.cuts[id];
              return (
                <button key={id} onClick={(e) => onOpen(id, e.currentTarget.querySelector(".meat-img") as HTMLElement)}
                  tabIndex={k === 0 ? 0 : -1} aria-hidden={k !== 0}
                  className="meat-card group relative w-[230px] shrink-0 px-3 text-left outline-none sm:w-[270px] lg:w-[310px]"
                  aria-label={`${id} ${ct.name}`}>
                  <div className="relative h-[170px] sm:h-[190px] lg:h-[210px]">
                    {/* giant outlined number behind the meat */}
                    <span className="pointer-events-none absolute -top-2 left-0 font-display text-[110px] font-black leading-none text-transparent opacity-30 transition duration-500 [-webkit-text-stroke:1.5px_var(--c)] group-hover:opacity-80 lg:text-[132px]"
                      style={{ ["--c" as string]: tone(c.cat) }}>{id}</span>
                    {/* soft glow + floor shadow */}
                    <span className="absolute inset-x-[12%] bottom-3 h-6 rounded-[50%] bg-black/60 blur-xl transition duration-500 group-hover:inset-x-[8%] group-hover:bg-black/70" />
                    <span className="absolute inset-[18%] rounded-full opacity-0 blur-3xl transition duration-500 group-hover:opacity-60" style={{ background: tone(c.cat) }} />
                    <span className="absolute inset-x-[4%] bottom-6 top-6" style={{ animation: `meatFloat ${4.4 + (i % 3) * 0.7}s ease-in-out ${-i * 0.6}s infinite` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/cuts/${id}.webp`} alt={ct.name} draggable={false} loading="lazy"
                        data-slot={first && k === 0 ? id : undefined} data-cut={id}
                        style={{ visibility: openId === id ? "hidden" : undefined }}
                        className="meat-img h-full w-full object-contain drop-shadow-[0_22px_22px_rgba(0,0,0,.55)] transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:-rotate-3 group-hover:scale-[1.12]" />
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2.5">
                    <span className="grid h-8 min-w-8 place-items-center rounded-full px-1.5 font-display text-xs font-black text-white" style={{ background: tone(c.cat) }}>{id}</span>
                    <div className="min-w-0">
                      <div className="truncate font-display text-[15px] font-black">{ct.name}</div>
                      <div className="truncate text-xs text-cream-muted">{cart.has(id) ? <span className="font-bold text-halal-light">✓ {t.catalog.inCart}</span> : c.price ? <span className="font-bold text-aqvo-soft">{money(c.price)} {t.price.perKg}</span> : t.cats[c.cat]}</div>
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

export default function Catalog() {
  const { t } = useLang();
  const { animal } = useAnimal();
  const A = ANIMALS[animal];
  const [cat, setCat] = useState<CatId | "all">("all");
  useEffect(() => { setCat("all"); setOpen(null); }, [animal]);
  const [open, setOpen] = useState<{ id: string; from: DOMRect } | null>(null);
  const clicked = useRef<{ id: string; el: HTMLElement } | null>(null);
  const rows = A.rows.map((r) => r.filter((id) => cat === "all" || cutById(id).cat === cat)).filter((r) => r.length);
  const order = rows.flat();

  return (
    <section id="bolimlar" className="relative overflow-hidden bg-ink py-24 text-cream lg:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_55%,rgba(124,11,16,.45),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
      <div className="container-x relative">
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="eyebrow reveal mb-3">{t.catalog.eyebrow}</div>
            <h2 className="h-section reveal">{t.catalog.title[0]}<span className="text-aqvo-soft">{t.catalog.title[1]}</span>{t.catalog.title[2]}</h2>
          </div>
          <div className="reveal space-y-5" data-delay=".1">
            <p className="text-[16px] leading-relaxed text-cream-muted">{animal === "beef" ? t.catalog.p : t.catPBy[animal]}</p>
            <AnimalTabs />
          </div>
        </div>
        <div className="reveal -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {(["all", ...A.cats] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition ${cat === c ? "border-cream bg-cream text-ink" : "border-white/15 text-cream-muted hover:border-white/40 hover:text-cream"}`}>
              {c !== "all" && <span className="h-2.5 w-2.5 rounded-full" style={{ background: tone(c) }} />}
              {c === "all" ? t.catalog.all : t.cats[c]}
              <span className="text-xs opacity-60">{c === "all" ? A.cuts.length + A.extra.length : [...A.cuts, ...A.extra].filter((x) => x.cat === c).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div key={animal + cat} className="relative mt-10 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]" style={{ animation: "fadeUp .35s ease-out both" }}>
        {rows.map((r, i) => (
          <Row key={i} ids={r} dir={i % 2 ? -1 : 1} first paused={!!open} openId={open?.id} onOpen={(id, el) => { clicked.current = { id, el }; setOpen({ id, from: el.getBoundingClientRect() }); }} />
        ))}
      </div>
      <div className="container-x relative mt-6 text-center text-xs font-semibold uppercase tracking-[.18em] text-cream-dim">{t.catalog.rackHint}</div>

      {open && (
        <CutDetail id={open.id} from={open.from} ids={order}
          onChange={(id) => setOpen((o) => (o ? { ...o, id } : o))}
          onClose={() => setOpen(null)}
          getRect={(id) => (clicked.current?.id === id ? clicked.current.el : document.querySelector<HTMLElement>(`[data-slot="${id}"]`))?.getBoundingClientRect() ?? null} />
      )}
    </section>
  );
}
