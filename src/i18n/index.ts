export const locales = ["en", "pt-br"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const langAttr: Record<Locale, string> = {
  en: "en",
  "pt-br": "pt-BR",
};

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "pt-br" : "en";
}
