import type { Language } from "../i18n";

export interface Link {
  label: string;
  /** https://…, mailto:… or a path on this site. The icon is chosen from the address. */
  href: string;
}

interface Section {
  /** Off means gone: no pages, no menu item, no home page list, nothing in the sitemap. */
  enabled: boolean;
  /** Page heading. Defaults to the section's name in your language. */
  title?: string;
  /** For search results and link previews. */
  description?: string;
}

export interface SiteConfig {
  /** Absolute production URL, no trailing slash. */
  url: string;
  /** Your name: the heading in the menu, the default author and the footer. */
  name: string;
  /** For the browser tab and RSS. Defaults to your name. */
  title?: string;
  /** Default description for search results and link previews. */
  description: string;
  /** Language of the interface and of <html lang>. Add more in src/i18n/. */
  lang: Language;
  /** How dates are written: "en-GB" → 6 November 2026, "en-US" → November 6, 2026. */
  dateLocale: string;
  /** Year the site started, for the footer. */
  since: number;

  /** The moving dot in the menu and the appearance control. A hex colour. */
  dot: string;

  /** The menu, in order. Your name links home. Links to sections you turn off are dropped. */
  nav: Link[];
  /** Shown wherever a page sets `links: true`. */
  links: Link[];

  writing: Section & {
    tags: boolean;
    readingTime: boolean;
    /** Show a table of contents from this many headings; false for never. */
    contents: number | false;
    /** Links to the older and newer post under each post. */
    adjacent: boolean;
  };
  projects: Section;
  publications: Section & {
    /** Your ORCID iD. Works are fetched when the site is built. */
    orcid?: string;
    /** A BibTeX file, relative to the project root. */
    bibtex?: string;
    /** ORCID work types to list, e.g. "journal-article", "conference-paper". */
    types: string[];
    /** Where titles link. "pubmed" falls back to the DOI for works PubMed lacks. */
    linkTo: "doi" | "pubmed";
    /** Other spellings of your name in author lists, e.g. ["N. Fenn"]. */
    alsoKnownAs?: string[];
  };
  /** A search page at /search/. The only page that loads JavaScript. */
  search: boolean;
  /** Draw a link-preview image for every page when the site is built. */
  socialImages: boolean;
  /** A link to the theme in the footer. */
  credit: boolean;
}
