import type { Metadata, Viewport } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import AutoAudio from "@/components/AutoAudio";
import { LangProvider } from "@/components/LangProvider";
import { CartProvider } from "@/components/Cart";
import { AnimalProvider } from "@/components/Animal";
import { SEO, SITE_NAME, SITE_URL, jsonLd } from "@/lib/seo";
import TelegramApp from "@/components/TelegramApp";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SEO.title,
  description: SEO.description,
  keywords: SEO.keywords,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    type: "website", url: "/", siteName: SITE_NAME, title: SEO.title, description: SEO.description,
    locale: "uz_UZ", alternateLocale: ["ru_RU", "en_US"],
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Aqvo — halol mol, tovuq va o‘rdak go‘shti" }],
  },
  twitter: { card: "summary_large_image", title: SEO.title, description: SEO.description, images: ["/og-image.png"] },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#120607" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <script src="https://telegram.org/js/telegram-web-app.js" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;900&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }} />
        <TelegramApp />
        <SmoothScroll />
        <AutoAudio />
        <LangProvider>
          <AnimalProvider><CartProvider>{children}</CartProvider></AnimalProvider>
        </LangProvider>
      </body>
    </html>
  );
}
