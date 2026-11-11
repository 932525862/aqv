import { ALL_CUTS, CONTACT, CITIES, animalOf } from "./data";
import { DICT } from "./i18n";

export const SITE_URL = "https://aqvo.uz";
export const SITE_NAME = "Aqvo";

export const SEO = {
  title: "Mol, tovuq va o‘rdak go‘shti — halol, yetkazib berish | Aqvo",
  description:
    "Aqvo: 100% halol mol go‘shti, tovuq go‘shti va o‘rdak go‘shti. Vakuum qadoqda, 14 ta bo‘lim, narxi kg uchun. O‘zbekiston bo‘ylab yetkazib berish. Buyurtma bering!",
  keywords: [
    "mol go‘shti", "tovuq go‘shti", "o‘rdak go‘shti", "halol go‘sht", "go‘sht yetkazib berish",
    "mol go‘shti sotib olish", "tovuq go‘shti narxi", "o‘rdak go‘shti narxi", "mol go‘shti narxi",
    "vakuum qadoqdagi go‘sht", "go‘sht ulgurji", "steyk", "qiyma", "Aqvo", "aqvo.uz",
    "говядина Узбекистан", "халяль мясо", "мясо курица утка доставка Ташкент",
    "halal beef Uzbekistan", "chicken and duck meat delivery Uzbekistan",
  ],
};

const absolute = (p: string) => `${SITE_URL}${p}`;

/** One @graph: Organization, WebSite and the products that are visible (with prices) in the catalogue. */
export function jsonLd() {
  const uz = DICT.uz;
  const products = ALL_CUTS.map((c) => {
    const text = uz.cuts[c.id as keyof typeof uz.cuts] as { name: string; desc: string };
    const animal = animalOf(c.id);
    const kind = animal === "beef" ? "mol go‘shti" : animal === "chicken" ? "tovuq go‘shti" : "o‘rdak go‘shti";
    return {
      "@type": "Product",
      name: `${text.name} — ${kind}`,
      description: text.desc,
      image: absolute(`/cuts/${c.id}.webp`),
      brand: { "@type": "Brand", name: SITE_NAME },
      category: kind,
      ...(c.price
        ? { offers: { "@type": "Offer", price: String(c.price), priceCurrency: "UZS", availability: "https://schema.org/InStock", url: absolute("/#bolimlar"), itemCondition: "https://schema.org/NewCondition" } }
        : {}),
    };
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": absolute("/#org"),
        name: SITE_NAME,
        url: absolute("/"),
        logo: absolute("/icon.svg"),
        description: SEO.description,
        areaServed: { "@type": "Country", name: "Uzbekistan" },
        sameAs: [CONTACT.instagram.url],
        ...(CONTACT.phones.length ? { telephone: CONTACT.phones[0] } : {}),
      },
      {
        "@type": "WebSite",
        "@id": absolute("/#website"),
        url: absolute("/"),
        name: SITE_NAME,
        inLanguage: ["uz", "ru", "en"],
        publisher: { "@id": absolute("/#org") },
      },
      {
        "@type": "ItemList",
        name: "Aqvo go‘sht bo‘limlari",
        numberOfItems: products.length,
        itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: p })),
      },
      {
        "@type": "Service",
        name: "Go‘sht yetkazib berish",
        provider: { "@id": absolute("/#org") },
        areaServed: CITIES.map((c) => ({ "@type": "City", name: uz.delivery.cities[c.key] })),
      },
    ],
  };
}
