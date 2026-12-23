"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { cutById } from "@/lib/data";
import { money } from "@/lib/colors";
import Icon from "./Icon";
import Pack from "./Pack";
import { useLang } from "./LangProvider";
import { useCart } from "./Cart";

function BagIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

/** Floating cart button + slide-in cart panel. */
export default function CartDrawer() {
  const { t, lang } = useLang();
  const cart = useCart();
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const fmt = (n: number) => (lang === "en" ? String(n) : String(n).replace(".", ","));
  const sum = cart.items.reduce((a, i) => a + (cutById(i.id).price ?? 0) * i.kg, 0);
  const unpriced = cart.items.some((i) => !cutById(i.id).price);

  // the order section already lists the cart, so the floating button steps aside there
  const [away, setAway] = useState(false);
  useEffect(() => {
    const els = [document.getElementById("buyurtma"), document.querySelector("footer")].filter(Boolean) as Element[];
    const on = new Set<Element>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target))); setAway(on.size > 0); }, { rootMargin: "0px 0px -35% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // little jump of the cart button every time something is added
  useEffect(() => {
    if (cart.bump && btn.current) gsap.fromTo(btn.current, { scale: 1.25, rotate: -8 }, { scale: 1, rotate: 0, duration: 0.6, ease: "elastic.out(1, .45)" });
  }, [cart.bump]);

  useEffect(() => {
    if (cart.drawer) {
      window.__lenis?.stop();
      setStep(1);
      setError("");
      gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: "power3.out" });
      gsap.fromTo(".cart-row", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.05, delay: 0.15 });
    }
  }, [cart.drawer]);

  useEffect(() => {
    const back = () => {
      if (cart.drawer) close();
    };
    window.addEventListener("aqvo-back", back);
    return () => window.removeEventListener("aqvo-back", back);
  });

  const close = (then?: () => void) => {
    gsap.to(panel.current, { xPercent: 100, duration: 0.35, ease: "power2.in", onComplete: () => { cart.setDrawer(false); window.__lenis?.start(); then?.(); } });
  };
  const checkout = () => setStep(2);

  const phoneMask = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 12);
    if (!digits) return "+998";
    const national = digits.startsWith("998") ? digits.slice(3) : digits;
    const parts = national.match(/.{1,2}/g)?.join(" ") || "";
    return `+998 ${parts}`.trim();
  };

  const confirm = () => {
    if (name.trim().length < 2) { setError(t.order.f.name); return; }
    if (phone.replace(/\D/g, "").length < 12) { setError(t.order.f.phone); return; }
    if (!region) { setError(t.order.f.region); return; }
    if (!city.trim()) { setError("Shahar yoki tuman"); return; }
    if (!address.trim()) { setError("Yetkazib berish manzili"); return; }
    setError("");
    setStep(3);
  };

  const submit = () => {
    const data = { name, phone, region, city, address, note, items: cart.items, totalKg: cart.totalKg, totalSum: sum };
    const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
    if (tg?.sendData) {
      tg.sendData(JSON.stringify(data));
      return;
    }
    setError("Buyurtma yuborish uchun server yoki Telegram bot backend ulash kerak.");
  };

  return (
    <>
      {cart.items.length > 0 && !cart.drawer && (
        <button ref={btn} onClick={() => cart.setDrawer(true)} aria-label={t.cart.open}
          className={`fixed bottom-[calc(76px+env(safe-area-inset-bottom))] right-4 z-[65] hidden items-center gap-2.5 rounded-full bg-aqvo py-2.5 pl-3.5 pr-4 text-white shadow-[0_18px_40px_-12px_rgba(161,15,23,.8)] transition duration-300 hover:bg-aqvo-dark [[data-menu]_&]:pointer-events-none [[data-menu]_&]:opacity-0 sm:flex sm:bottom-8 sm:right-8 sm:gap-3 sm:py-3 sm:pl-4 sm:pr-5 ${away ? "pointer-events-none translate-y-24 opacity-0" : ""}`}
          style={{ animation: "pop .45s ease-out backwards" }}>
          <span className="relative">
            <BagIcon />
            <span className="absolute -right-2.5 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-black text-aqvo">{cart.items.length}</span>
          </span>
          <span className="text-left leading-tight">
            <span className="block text-[11px] font-semibold opacity-80">{t.cart.title}</span>
            <span className="block font-display text-sm font-black">{fmt(cart.totalKg)} {t.order.kg}</span>
          </span>
        </button>
      )}

      {cart.drawer && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={t.cart.title}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => close()} style={{ animation: "fadeUp .3s ease-out both" }} />
          <div ref={panel} className="absolute inset-x-0 bottom-0 flex h-[88svh] flex-col rounded-t-[28px] bg-paper text-ink shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:w-full sm:max-w-[440px] sm:rounded-none">
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-ink/15 sm:hidden" />
            <div className="flex items-center justify-between border-b border-paper-line px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex items-center gap-3">
                <BagIcon className="h-6 w-6 text-aqvo" />
                <h3 className="font-display text-xl font-black">{t.cart.title}</h3>
                <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-white">{cart.items.length}</span>
              </div>
              <button onClick={() => close()} aria-label={t.catalog.close} className="grid h-10 w-10 place-items-center rounded-full border border-paper-line hover:border-ink"><Icon name="close" /></button>
            </div>

            <div className="grid grid-cols-3 px-5 pt-4 text-center text-[11px] font-bold text-[#9a827a] sm:px-6">
              {["Savat", "Ma'lumot", "Tasdiq"].map((label, i) => (
                <div key={label} className={`border-b-2 pb-3 ${step === i + 1 ? "border-aqvo text-aqvo" : "border-paper-line"}`}>{i + 1}. {label}</div>
              ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-6" data-lenis-prevent>
              {step === 1 && cart.items.length === 0 && <p className="rounded-2xl border border-dashed border-paper-line p-6 text-center text-sm text-[#8d736c]">{t.cart.empty}</p>}
              {step === 1 && cart.items.map((it) => {
                const c = cutById(it.id);
                return (
                  <div key={it.id} className="cart-row flex items-center gap-3 rounded-2xl border border-paper-line bg-white p-3">
                    <div className="h-16 w-20 shrink-0"><Pack id={c.id} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{t.cuts[c.id].name}</div>
                      <div className="truncate text-xs text-[#9a827a]">{c.price ? <>{money(c.price)} {t.price.perKg} · <b className="text-ink">{money(c.price * it.kg)} {t.price.cur}</b></> : t.cats[c.cat]}</div>
                      <div className="mt-2 flex w-fit items-center rounded-full border border-paper-line">
                        <button onClick={() => cart.setKg(it.id, it.kg - 0.5)} className="grid h-8 w-8 place-items-center font-bold" aria-label="-">−</button>
                        <span className="w-14 text-center text-sm font-bold">{fmt(it.kg)} {t.order.kg}</span>
                        <button onClick={() => cart.setKg(it.id, it.kg + 0.5)} className="grid h-8 w-8 place-items-center font-bold" aria-label="+">+</button>
                      </div>
                    </div>
                    <button onClick={() => cart.remove(it.id)} aria-label={t.order.remove} className="grid h-9 w-9 place-items-center self-start rounded-full text-[#9a827a] hover:bg-paper hover:text-aqvo"><Icon name="close" className="h-4 w-4" /></button>
                  </div>
                );
              })}

              {step === 2 && (
                <div className="space-y-3">
                  <input value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="Ism va familiya *" autoComplete="name" />
                  <input value={phone} onChange={(e) => setPhone(phoneMask(e.target.value))} className="field" placeholder="+998 90 123 45 67 *" inputMode="tel" autoComplete="tel" />
                  <select value={region} onChange={(e) => setRegion(e.target.value)} className="field" aria-label={t.order.f.region}>
                    <option value="" disabled>{t.order.f.region}</option>
                    {t.order.regions.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <input value={city} onChange={(e) => setCity(e.target.value)} className="field" placeholder="Shahar yoki tuman *" />
                  <input value={address} onChange={(e) => setAddress(e.target.value)} className="field" placeholder="To'liq yetkazib berish manzili *" autoComplete="street-address" />
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} className="field resize-none" rows={3} placeholder="Qo'shimcha izoh (ixtiyoriy)" />
                  {error && <p className="rounded-xl bg-aqvo/10 px-3 py-2.5 text-sm font-semibold text-aqvo">{error}</p>}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-paper-line bg-white p-4">
                    <div className="text-[11px] font-bold uppercase tracking-[.14em] text-[#9a827a]">Yetkazib berish</div>
                    <div className="mt-2 font-black">{name}</div>
                    <div className="mt-1 text-sm text-[#6d5952]">{phone}</div>
                    <div className="mt-1 text-sm text-[#6d5952]">{region}, {city}</div>
                    <div className="mt-1 text-sm text-[#6d5952]">{address}</div>
                    {note && <div className="mt-2 border-t border-paper-line pt-2 text-sm text-[#6d5952]">{note}</div>}
                  </div>
                  {cart.items.map((it) => {
                    const c = cutById(it.id);
                    return (
                      <div key={it.id} className="flex items-center justify-between gap-3 rounded-2xl border border-paper-line bg-white p-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold">{t.cuts[c.id].name}</div>
                          <div className="text-xs text-[#9a827a]">{fmt(it.kg)} {t.order.kg}</div>
                        </div>
                        {c.price ? <b className="text-sm text-aqvo">{money(c.price * it.kg)} {t.price.cur}</b> : null}
                      </div>
                    );
                  })}
                  {error && <p className="rounded-xl bg-aqvo/10 px-3 py-2.5 text-sm font-semibold text-aqvo">{error}</p>}
                </div>
              )}
            </div>

            <div className="border-t border-paper-line px-6 py-5">
              {step === 1 && (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-bold text-[#6d5952]">{t.cart.total} · {cart.items.length} {t.cart.items}</span>
                    <span className="font-display text-2xl font-black">{fmt(cart.totalKg)} {t.order.kg}</span>
                  </div>
                  {sum > 0 && <div className="-mt-2 mb-4 flex items-center justify-between text-sm"><span className="font-semibold text-[#6d5952]">{t.price.total}</span><span className="font-display text-lg font-black text-aqvo">{money(sum)} {t.price.cur}</span></div>}
                  {unpriced && <p className="-mt-2 mb-4 text-xs text-[#9a827a]">* {t.price.onRequest}</p>}
                  <button disabled={cart.items.length === 0} onClick={checkout} className="btn-primary w-full py-4 text-base disabled:opacity-50">Davom etish <Icon name="arrow" className="h-4 w-4" /></button>
                  <button onClick={() => close()} className="mt-2 w-full py-2 text-sm font-semibold text-[#6d5952] hover:text-ink">{t.cart.continue}</button>
                </>
              )}
              {step === 2 && (
                <>
                  <button onClick={confirm} className="btn-primary w-full py-4 text-base">Buyurtmani ko'rish <Icon name="arrow" className="h-4 w-4" /></button>
                  <button onClick={() => setStep(1)} className="mt-2 w-full py-2 text-sm font-semibold text-[#6d5952]">Ortga</button>
                </>
              )}
              {step === 3 && (
                <>
                  <div className="mb-3 flex items-center justify-between"><span className="font-bold text-[#6d5952]">Jami vazn</span><b>{fmt(cart.totalKg)} {t.order.kg}</b></div>
                  {sum > 0 && <div className="mb-3 flex items-center justify-between"><span className="font-bold text-[#6d5952]">{t.price.total}</span><b className="text-aqvo">{money(sum)} {t.price.cur}</b></div>}
                  <button onClick={submit} className="btn-primary w-full py-4 text-base">Buyurtmani tasdiqlash <Icon name="send" className="h-4 w-4" /></button>
                  <button onClick={() => setStep(2)} className="mt-2 w-full py-2 text-sm font-semibold text-[#6d5952]">Ma'lumotni tahrirlash</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
