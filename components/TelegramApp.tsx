"use client";

import { useEffect } from "react";

export default function TelegramApp() {
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    tg.ready();
    tg.expand();
    const root = document.documentElement;
    root.style.setProperty("--tg-safe-top", `${tg.safeAreaInset?.top ?? 0}px`);
    root.style.setProperty("--tg-safe-bottom", `${tg.safeAreaInset?.bottom ?? 0}px`);
    root.style.setProperty("--tg-viewport-height", `${tg.viewportHeight || window.innerHeight}px`);
    if (tg.themeParams?.bg_color) root.style.setProperty("--tg-bg", tg.themeParams.bg_color);
    const back = () => window.dispatchEvent(new CustomEvent("aqvo-back"));
    tg.BackButton?.onClick(back);
    tg.BackButton?.show();
    return () => tg.BackButton?.offClick(back);
  }, []);

  return null;
}
