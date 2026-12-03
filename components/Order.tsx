"use client";
import { useEffect, useState } from "react";
import { ANIMALS, ANIMAL_IDS, CONTACT, cutById, type AnimalId, type CatId } from "@/lib/data";
import { CAT_COLOR, money } from "@/lib/colors";
import { useAnimal } from "./Animal";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
import { useCart } from "./Cart";
import { Logo } from "./Logo";

export function Order() {
  const { t, lang } = useLang();
  const o = t.order;
  const cart = useCart();
  const { animal } = useAnimal();

  const [type, setType] = useState<"retail" | "wholesale">("retail");
  const [sent, setSent] = useState(false);
  const [pickerAnimal, setPickerAnimal] = useState<AnimalId>(animal);
  const [pickerCat, setPickerCat] = useState<CatId | "all">("all");

  useEffect(() => {
    setPickerAnimal(animal);
    setPickerCat("all");
  }, [animal]);

  const step = type === "wholesale" ? 5 : 0.5;
  const addDefault = type === "wholesale" ? 5 : 1;
  const total = cart.items.reduce((s, i) => s + i.kg, 0);
  const fmt = (n: number) => (lang === "en" ? String(n) : String(n).replace(".", ","));
  const sum = cart.items.reduce((a, i) => a + (cutById(i.id).price ?? 0) * i.kg, 0);
  const unpriced = cart.items.some((i) => !cutById(i.id).price);

  const activeAnimal = ANIMALS[pickerAnimal];
  const catalogItems = [...activeAnimal.cuts, ...activeAnimal.extra].filter(
    (c) => pickerCat === "all" || c.cat === pickerCat
  );

  if (sent) {
    return (
      <section id="buyurtma" className="bg-paper py-24 text-ink lg:py-32">
        <div className="container-x grid min-h-[50vh] place-items-center text-center">
          <div className="animate-[pop_.5s_ease-out_both]">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-halal text-white">
              <Icon name="check" className="h-10 w-10" />
            </div>
            <h2 className="mt-6 font-display text-3xl font-black">{o.sentT}</h2>
            <p className="mx-auto mt-3 max-w-[46ch] text-[#6d5952]">{o.sentP}</p>
            <button
              onClick={() => {
                setSent(false);
                cart.clear();
              }}
              className="btn-primary mt-8"
            >
              {o.again}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="buyurtma" className="relative bg-paper py-16 text-ink sm:py-24 lg:py-32">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
          <div className="max-w-2xl">
            <div className="eyebrow reveal mb-3 !text-aqvo sm:mb-4">{o.eyebrow}</div>
            <h2 className="h-section reveal">
              {o.title[0]}
              <span className="text-aqvo">{o.title[1]}</span>
              {o.title[2]}
            </h2>
            <p className="reveal mt-4 text-[15px] leading-relaxed text-[#6d5952] sm:mt-5 sm:text-[17px]" data-delay=".1">
              {o.p}
            </p>
          </div>

          <div className="reveal flex rounded-full border border-paper-line bg-white p-1 text-sm font-bold shadow-sm sm:p-1.5" data-delay=".12">
            {(["retail", "wholesale"] as const).map((k) => (
              <button
                type="button"
                key={k}
                onClick={() => setType(k)}
                className={`rounded-full px-4 py-2 text-xs transition sm:px-5 sm:py-2.5 sm:text-sm ${type === k ? "bg-ink text-white shadow-sm" : "text-[#6d5952] hover:text-ink"}`}
              >
                {o[k]}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="reveal mt-8 grid min-w-0 items-start gap-5 sm:mt-10 sm:gap-6 lg:grid-cols-[1.35fr_0.9fr]" data-delay=".15">
          {/* left column: visual product picker + selected cuts */}
          <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
            {/* selected cuts summary */}
            <div className="order-2 min-w-0 rounded-2xl border border-paper-line bg-white p-4 sm:order-none sm:rounded-[28px] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-lg font-black">{o.cutsTitle}</h3>
                  {cart.items.length > 0 && (
                    <span className="rounded-full bg-aqvo/10 px-2.5 py-0.5 text-xs font-black text-aqvo">
                      {cart.items.length}
                    </span>
                  )}
                </div>
                {total > 0 && (
                  <div className="text-sm font-bold text-[#6d5952]">
                    {o.total}: <span className="font-display font-black text-ink">{fmt(total)} {o.kg}</span>
                    {sum > 0 && <span className="ml-2 font-display font-black text-aqvo">· {money(sum)} {t.price.cur}</span>}
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2.5">
                {cart.items.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-paper-line bg-paper/60 p-4 text-sm text-[#8d736c]">
                    {o.empty}
                  </p>
                )}
                {cart.items.map((it) => {
                  const c = cutById(it.id);
                  return (
                    <div
                      key={it.id}
                      className="flex min-w-0 flex-wrap items-center gap-2 rounded-2xl border border-paper-line bg-paper/35 p-2 pr-2.5 animate-[fadeUp_.3s_ease-out_both] sm:flex-nowrap sm:gap-3 sm:p-2.5 sm:pr-3"
                    >
                      <div className="relative grid h-12 w-14 shrink-0 place-items-center rounded-xl bg-white shadow-sm sm:h-16 sm:w-20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/cuts/${c.id}.webp`} alt={t.cuts[c.id].name} className="max-h-[82%] max-w-[88%] object-contain" />
                        <span
                          className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[9px] font-black text-white sm:h-6 sm:min-w-6 sm:text-[10px]"
                          style={{ background: CAT_COLOR[c.cat] }}
                        >
                          {c.id}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 basis-[calc(100%-4.5rem)] sm:basis-auto">
                        <div className="truncate text-sm font-bold text-ink">{t.cuts[c.id].name}</div>
                        <div className="truncate text-[11px] text-[#8d736c]">
                          {c.price ? (
                            <>
                              {money(c.price)} {t.price.perKg} · <b className="text-ink">{money(c.price * it.kg)} {t.price.cur}</b>
                            </>
                          ) : (
                            t.cats[c.cat]
                          )}
                        </div>
                      </div>
                      <div className="ml-auto flex items-center rounded-full border border-paper-line bg-white sm:ml-0">
                        <button
                          type="button"
                          aria-label="-"
                          onClick={() => (it.kg - step < 0.5 ? cart.remove(it.id) : cart.setKg(it.id, it.kg - step))}
                          className="grid h-8 w-8 place-items-center text-base font-bold transition hover:text-aqvo sm:h-9 sm:w-9 sm:text-lg"
                        >
                          −
                        </button>
                        <span className="w-12 text-center text-xs font-bold sm:w-16 sm:text-sm">
                          {fmt(it.kg)} {o.kg}
                        </span>
                        <button
                          type="button"
                          aria-label="+"
                          onClick={() => cart.setKg(it.id, it.kg + step)}
                          className="grid h-8 w-8 place-items-center text-base font-bold transition hover:text-aqvo sm:h-9 sm:w-9 sm:text-lg"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.remove(it.id)}
                        aria-label={o.remove}
                        className="grid h-8 w-8 place-items-center rounded-full text-[#9a827a] transition hover:bg-white hover:text-aqvo sm:h-9 sm:w-9"
                      >
                        <Icon name="close" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {unpriced && cart.items.length > 0 && <p className="mt-3 text-xs text-[#9a827a]">* {t.price.onRequest}</p>}
            </div>

            {/* visual product selector with photos */}
            <div className="order-1 min-w-0 rounded-2xl border border-paper-line bg-white p-4 sm:order-none sm:rounded-[28px] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <h3 className="font-display text-base font-black sm:text-lg">{o.addMore}</h3>
                {/* animal switcher tabs */}
                <div className="flex gap-0.5 rounded-full bg-paper p-1 sm:gap-1">
                  {ANIMAL_IDS.map((a) => (
                    <button
                      type="button"
                      key={a}
                      onClick={() => {
                        setPickerAnimal(a);
                        setPickerCat("all");
                      }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition sm:px-3.5 sm:py-1.5 sm:text-xs ${pickerAnimal === a ? "bg-aqvo text-white shadow-sm" : "text-[#6d5952] hover:text-ink"}`}
                    >
                      {t.animals[a]}
                    </button>
                  ))}
                </div>
              </div>

              {/* category filter pills */}
              {activeAnimal.cats.length > 1 && (
                <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 sm:mt-4 sm:flex-wrap">
                  {(["all", ...activeAnimal.cats] as const).map((catId) => (
                    <button
                      type="button"
                      key={catId}
                      onClick={() => setPickerCat(catId)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition sm:px-3 sm:py-1.5 sm:text-xs ${
                        pickerCat === catId ? "border-ink bg-ink text-white" : "border-paper-line bg-paper/60 text-[#6d5952] hover:border-ink/40 hover:text-ink"
                      }`}
                    >
                      {catId !== "all" && <span className="h-2 w-2 rounded-full" style={{ background: CAT_COLOR[catId] }} />}
                      {catId === "all" ? t.catalog.all : t.cats[catId]}
                    </button>
                  ))}
                </div>
              )}

              {/* product photo cards grid */}
              <div className="mt-3 grid min-w-0 grid-cols-2 gap-2 pr-1 sm:mt-4 sm:max-h-[540px] sm:grid-cols-3 sm:gap-3 sm:overflow-y-auto" data-lenis-prevent>
                {catalogItems.map((c) => {
                  const inCart = cart.items.find((i) => i.id === c.id);
                  const ct = t.cuts[c.id];
                  return (
                    <div
                      key={c.id}
                      className={`group flex min-w-0 flex-col rounded-xl border p-2 transition sm:rounded-2xl sm:p-3 ${
                        inCart ? "border-aqvo bg-aqvo/[.03] shadow-sm" : "border-paper-line bg-paper/45 hover:border-aqvo/40 hover:bg-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => (inCart ? cart.setKg(c.id, inCart.kg + step) : cart.add(c.id, addDefault))}
                        className="relative grid h-20 w-full place-items-center overflow-hidden rounded-lg bg-white p-1.5 sm:h-28 sm:rounded-xl sm:p-2"
                      >
                        <span
                          className="absolute left-1.5 top-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 font-display text-[9px] font-black text-white sm:left-2 sm:top-2 sm:h-6 sm:min-w-6 sm:text-[10px]"
                          style={{ background: CAT_COLOR[c.cat] }}
                        >
                          {c.id}
                        </span>
                        {inCart && (
                          <span className="absolute right-1.5 top-1.5 rounded-full bg-halal px-1.5 py-0.5 text-[9px] font-black text-white sm:right-2 sm:top-2 sm:px-2 sm:text-[10px]">
                            {fmt(inCart.kg)} {o.kg}
                          </span>
                        )}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/cuts/${c.id}.webp`}
                          alt={ct.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
                        />
                      </button>

                      <div className="mt-2 flex-1">
                        <div className="line-clamp-1 font-display text-xs font-black text-ink sm:text-sm">{ct.name}</div>
                        <div className="mt-0.5 line-clamp-1 text-[10px] font-semibold text-[#8d736c] sm:text-[11px]">
                          {c.price ? (
                            <span className="font-bold text-aqvo">{money(c.price)} {t.price.perKg}</span>
                          ) : (
                            t.cats[c.cat]
                          )}
                        </div>
                      </div>

                      {inCart ? (
                        <div className="mt-2 flex items-center justify-between rounded-full border border-aqvo/30 bg-white px-0.5 py-0.5">
                          <button
                            type="button"
                            aria-label="-"
                            onClick={() => (inCart.kg - step < 0.5 ? cart.remove(c.id) : cart.setKg(c.id, inCart.kg - step))}
                            className="grid h-6 w-6 place-items-center rounded-full text-sm font-black text-ink transition hover:bg-paper hover:text-aqvo sm:h-7 sm:w-7"
                          >
                            −
                          </button>
                          <span className="text-[10px] font-black text-ink sm:text-xs">
                            {fmt(inCart.kg)} {o.kg}
                          </span>
                          <button
                            type="button"
                            aria-label="+"
                            onClick={() => cart.setKg(c.id, inCart.kg + step)}
                            className="grid h-6 w-6 place-items-center rounded-full text-sm font-black text-ink transition hover:bg-paper hover:text-aqvo sm:h-7 sm:w-7"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => cart.add(c.id, addDefault)}
                          className="mt-2 flex w-full items-center justify-center gap-1 rounded-full border border-paper-line bg-white py-1 text-[10px] font-bold text-ink transition hover:border-aqvo hover:bg-aqvo hover:text-white sm:py-1.5 sm:text-xs"
                        >
                          <span>+</span> {o.quickAdd}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* right column: sticky contact details & submit */}
          <div className="min-w-0 rounded-2xl bg-ink p-4 text-cream shadow-xl sm:rounded-[28px] sm:p-7 lg:sticky lg:top-24">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 sm:mb-5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] text-cream-dim">{o.summary}</div>
                <div className="mt-1 font-display text-base font-black sm:text-lg">
                  {cart.items.length > 0 ? `${cart.items.length} ${t.cart.items} · ${fmt(total)} ${o.kg}` : o.cutsTitle}
                </div>
              </div>
              {sum > 0 && (
                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-wider text-cream-dim">{t.price.total}</div>
                  <div className="font-display text-base font-black text-aqvo-soft">{money(sum)} {t.price.cur}</div>
                </div>
              )}
            </div>

            <div className="grid gap-2.5 sm:gap-3">
              {type === "wholesale" && <input className="field" placeholder={o.f.company} />}
              <input required className="field" placeholder={o.f.name} />
              <input required type="tel" className="field" placeholder={o.f.phone} />
              <select required defaultValue="" className="field">
                <option value="" disabled>
                  {o.f.region}
                </option>
                {o.regions.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <input className="field" placeholder={o.f.address} />
              <textarea rows={3} className="field" placeholder={o.f.note} />
              <button
                disabled={cart.items.length === 0}
                className="btn-primary mt-1 w-full py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-base"
              >
                {o.submit}
                {total > 0 ? ` · ${fmt(total)} ${o.kg}` : ""} <Icon name="send" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="bg-ink pt-16">
      <div className="container-x grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-[36ch] text-[15px] leading-relaxed text-cream-muted">{t.footer.tagline}</p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-halal-light/30 px-3 py-1.5 text-xs text-halal-light">
            <Icon name="shield" className="h-3.5 w-3.5" /> {t.footer.halal}
          </span>
        </div>
        <div>
          <h4 className="eyebrow mb-5">{t.footer.navTitle}</h4>
          <ul className="space-y-2.5 text-[15px] text-cream-muted">
            {t.nav.items.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="eyebrow mb-5">{t.footer.contactTitle}</h4>
          <div className="space-y-3 text-[15px]">
            {CONTACT.phones.map((p) => (
              <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="flex items-center gap-2.5 font-semibold hover:text-aqvo-soft">
                <Icon name="phone" className="h-4 w-4 text-aqvo-soft" /> {p}
              </a>
            ))}
            <a href={CONTACT.instagram.url} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 hover:text-aqvo-soft">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-aqvo-soft" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
              Instagram {CONTACT.instagram.handle}
            </a>
            {CONTACT.telegram && (
              <a href={CONTACT.telegram.url} className="flex items-center gap-2.5 hover:text-aqvo-soft">
                <Icon name="send" className="h-4 w-4 text-aqvo-soft" /> {CONTACT.telegram.handle}
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x py-6 text-[13px] text-cream-dim">{t.footer.rights}</div>
      </div>
    </footer>
  );
}
