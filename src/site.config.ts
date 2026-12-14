import type { SiteConfig } from "./lib/config-types";

/**
 * Everything about your site that is not a page or a post. Hover any setting in
 * your editor to see what it does, or read docs/configuration.md.
 */
export const site: SiteConfig = {
  url: "https://example.com",
  name: "Nora Fenn",
  description:
    "Nora Fenn writes about sound, cities and attention, and studies how birds sing in noise.",
  lang: "en",
  dateLocale: "en-GB",
  since: 2021,

  dot: "#ff4f00",

  nav: [
    { label: "Writing", href: "/writing/" },
    { label: "Projects", href: "/projects/" },
    { label: "Publications", href: "/publications/" },
    { label: "About", href: "/about/" },
    { label: "CV", href: "/cv/" },
  ],

  links: [
    { label: "nora@example.com", href: "mailto:nora@example.com" },
    { label: "GitHub", href: "https://github.com/" },
    { label: "Mastodon", href: "https://mastodon.social/" },
    { label: "ORCID", href: "https://orcid.org/" },
  ],

  writing: {
    enabled: true,
    description: "Essays and notes on sound, cities and attention.",
    tags: true,
    readingTime: true,
    contents: 4,
    adjacent: true,
  },

  projects: {
    enabled: true,
    description: "Things made, mostly for listening with.",
  },

  publications: {
    enabled: true,
    description: "Sample data for the theme demo. These papers do not exist.",
    orcid: undefined,
    bibtex: "src/data/publications.bib",
    types: ["journal-article"],
    linkTo: "doi",
  },

  search: true,
  socialImages: true,
  credit: true,
};
