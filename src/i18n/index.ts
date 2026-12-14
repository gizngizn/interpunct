import { en, type Strings } from "./en.ts";
import { sv } from "./sv.ts";

/** To add a language: copy en.ts, translate it, and list it here. */
export const languages = { en, sv } satisfies Record<string, Strings>;

export type Language = keyof typeof languages;

export const strings = (lang: Language): Strings => languages[lang];
