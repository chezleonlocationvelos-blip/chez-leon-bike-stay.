"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";

const STAY_LINKS = [
  { href: "/#hebergements", label: "Où louer" },
  { href: "/#comment", label: "Comment ça marche" },
  { href: "/#avis", label: "Avis" },
  { href: "/#hebergeurs", label: "Hébergeurs" },
];

/** Menu de la boutique : celui du site vitrine chezleonlocation.com (service historique). */
const SHOWCASE = "https://chezleonlocation.com";
const SHOP_LINKS = [
  { href: `${SHOWCASE}/`, label: "Accueil" },
  { href: `${SHOWCASE}/presentation-des-velos/`, label: "Nos vélos" },
  { href: `${SHOWCASE}/packages-aventures/`, label: "Séjours" },
  { href: `${SHOWCASE}/contact/`, label: "Contact" },
];
/** Version anglaise du site vitrine (sous /en/). */
const SHOP_LINKS_EN = [
  { href: `${SHOWCASE}/en/`, label: "Home" },
  { href: `${SHOWCASE}/en/our-bikes/`, label: "Our bikes" },
  { href: `${SHOWCASE}/en/bike-holidays/`, label: "Stays" },
  { href: `${SHOWCASE}/en/contact-us/`, label: "Contact" },
];

/** Change la langue : mémorisée un an dans un cookie, puis la page se recharge dans la langue choisie. */
function switchLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  const url = new URL(window.location.href);
  url.searchParams.set("lang", l);
  window.location.href = url.toString();
}

function LangSwitch({ locale }: { locale: Locale }) {
  const item = (l: Locale, label: string, name: string) => (
    <button type="button" onClick={() => l !== locale && switchLocale(l)} aria-pressed={l === locale} lang={l} aria-label={name}
      className={`min-h-9 min-w-9 rounded-lg px-2 text-sm font-bold ${l === locale ? "bg-forest text-white" : "text-forest hover:bg-sage/20"}`}>
      {label}
    </button>
  );
  return (
    <div role="group" aria-label={locale === "en" ? "Language" : "Langue"} className="flex items-center gap-0.5 rounded-xl border border-line p-0.5">
      {item("fr", "FR", "Français")}
      {item("en", "EN", "English")}
    </div>
  );
}
const SHOP_BOOKING = "https://reserver.chezleonlocation.com/";

/**
 * En-tête fixe : menu en ligne sur ordinateur, menu déroulant sur téléphone.
 * variant "shop" = boutique Chez Léon (liens vers le site vitrine), sinon Bike & Stay.
 */
export function SiteHeader({ variant = "stay", locale }: { variant?: "stay" | "shop"; locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const shop = variant === "shop";
  const en = shop && locale === "en";
  const LINKS = shop ? (en ? SHOP_LINKS_EN : SHOP_LINKS) : STAY_LINKS;
  const home = shop ? (en ? `${SHOWCASE}/en/` : `${SHOWCASE}/`) : "/";
  const booking = shop ? SHOP_BOOKING : "/#hebergements";
  const link = "rounded-xl2 px-3 py-2 font-button text-forest hover:bg-sage/20";

  return (
    <header className="sticky top-0 z-[1100] border-b border-line/70 bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-none items-center justify-between px-6 md:px-12 py-2">
        <a href={home} aria-label={en ? "Chez Léon, back to home page" : "Chez Léon, retour à l'accueil"} className="flex items-center gap-3">
          <img src="/logo.png" alt="" width={48} height={48} className="h-12 w-12 object-contain" />
          <span className="hidden font-display text-3xl font-bold leading-none text-forest sm:inline">Chez Léon</span>
        </a>

        <nav aria-label={en ? "Main menu" : "Menu principal"} className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => <a key={l.href} href={l.href} className={link}>{l.label}</a>)}
          <a href={booking} className="ml-2 inline-flex min-h-11 items-center rounded-pill border border-forest/30 bg-accent px-5 font-button font-bold text-charcoal hover:bg-[#dfc89f]">
            {en ? "Book" : "Réserver"}
          </a>
          {shop && locale && <div className="ml-2"><LangSwitch locale={locale} /></div>}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
        {shop && locale && <LangSwitch locale={locale} />}
        <button
          type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu-mobile" aria-label={open ? (en ? "Close menu" : "Fermer le menu") : (en ? "Open menu" : "Ouvrir le menu")}
          className="flex h-11 w-11 items-center justify-center rounded-xl2 border border-line text-forest md:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label={en ? "Main menu" : "Menu principal"} className="border-t border-line bg-white px-6 pb-4 pt-2 md:hidden">
          <ul className="flex flex-col">
            {LINKS.map((l) => (
              <li key={l.href}><a href={l.href} onClick={() => setOpen(false)} className="block py-3 font-button text-lg text-forest">{l.label}</a></li>
            ))}
            <li className="pt-2">
              <a href={booking} onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center rounded-pill border border-forest/30 bg-accent font-button font-bold text-charcoal">
                {en ? "Book a bike" : "Réserver un vélo"}
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
