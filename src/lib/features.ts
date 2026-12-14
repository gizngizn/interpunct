import type { SiteConfig } from "./config-types";
import { site } from "../site.config.ts";

/** What is switched on, with dependencies resolved. Ask here, not in the config. */
export function resolve(s: SiteConfig) {
  const writing = s.writing.enabled;
  const projects = s.projects.enabled;
  const publications =
    s.publications.enabled && Boolean(s.publications.orcid || s.publications.bibtex);
  return {
    writing,
    tags: writing && s.writing.tags,
    projects,
    publications,
    search: s.search && (writing || projects || publications),
    socialImages: s.socialImages,
  };
}

export const features = resolve(site);

const sections: Record<string, boolean> = {
  "/writing/": features.writing,
  "/writing/tags/": features.tags,
  "/projects/": features.projects,
  "/publications/": features.publications,
  "/search/": features.search,
  "/rss.xml": features.writing,
};

/** The menu without links to sections that are off. */
export const nav = site.nav.filter((item) => sections[item.href] !== false);

export const siteTitle = site.title ?? site.name;
