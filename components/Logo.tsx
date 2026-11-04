import { BRAND_RED, FULL, ICON, WORD } from "@/lib/logo";

/** The original bull mark. */
export function LogoMark({ className = "h-10 w-auto", color = BRAND_RED }: { className?: string; color?: string }) {
  return (
    <svg viewBox={ICON.viewBox} className={className} aria-hidden="true">
      <path d={ICON.d} fill={color} fillRule="evenodd" />
    </svg>
  );
}

/** The original “AQVO” wordmark. */
export function LogoWord({ className = "h-8 w-auto", color = BRAND_RED }: { className?: string; color?: string }) {
  return (
    <svg viewBox={WORD.viewBox} className={className} role="img" aria-label="Aqvo">
      <path d={WORD.d} fill={color} fillRule="evenodd" />
    </svg>
  );
}

/** The full original logo: bull mark + AQVO, exactly as on the brand file. */
export function Logo({ className = "h-9 w-auto sm:h-10", color = BRAND_RED }: { className?: string; color?: string }) {
  return (
    <svg viewBox={FULL.viewBox} className={className} role="img" aria-label="Aqvo">
      <path d={FULL.d} fill={color} fillRule="evenodd" />
    </svg>
  );
}
