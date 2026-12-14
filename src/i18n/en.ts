/** Every word the theme itself puts on a page. Copy this file to add a language. */
export const en = {
  skipToContent: "Skip to content",
  mainMenu: "Main",
  appearance: "Appearance",
  system: "System",
  light: "Light",
  dark: "Dark",

  writing: "Writing",
  projects: "Projects",
  publications: "Publications",
  search: "Search",
  tags: "Tags",
  contents: "Contents",
  links: "Links",

  updated: "Updated",
  minutes: (n: number) => `${n} min read`,
  posts: (n: number) => (n === 1 ? "1 post" : `${n} posts`),
  older: "Older",
  newer: "Newer",
  adjacentPosts: "More writing",
  taggedWith: (tag: string) => `Writing tagged “${tag}”`,
  allWriting: "All writing",
  allProjects: "All projects",
  allPublications: (n: number) => `All ${n} publications`,

  visit: "Visit",
  source: "Source",
  credit: "Interpunct theme",
  savePdf: "Save as PDF",

  searchHint: "Search titles and text",
  searchResults: (n: number) => (n === 0 ? "No matches" : n === 1 ? "1 match" : `${n} matches`),
  searchFailed: "Search could not load. Try again in a moment.",
  searchNeedsScript: "Search needs JavaScript. Everything is also listed here:",

  footnotes: "Footnotes",
  backToReference: "Back to reference {reference}",
};

export type Strings = typeof en;
