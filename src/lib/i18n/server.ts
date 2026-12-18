import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, localeFromAcceptLanguage, parseLocale, type Locale } from "./index";

/** Langue de la page : ?lang= > cookie (choix du visiteur) > langue du navigateur. */
export async function getLocale(langParam?: string): Promise<Locale> {
  const fromParam = parseLocale(langParam);
  if (fromParam) return fromParam;
  const fromCookie = parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  if (fromCookie) return fromCookie;
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}
