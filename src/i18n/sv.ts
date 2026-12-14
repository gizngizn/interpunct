import type { Strings } from "./en";

export const sv: Strings = {
  skipToContent: "Hoppa till innehållet",
  mainMenu: "Huvudmeny",
  appearance: "Utseende",
  system: "System",
  light: "Ljust",
  dark: "Mörkt",

  writing: "Texter",
  projects: "Projekt",
  publications: "Publikationer",
  search: "Sök",
  tags: "Ämnen",
  contents: "Innehåll",
  links: "Länkar",

  updated: "Uppdaterad",
  minutes: (n) => `${n} min läsning`,
  posts: (n) => (n === 1 ? "1 text" : `${n} texter`),
  older: "Äldre",
  newer: "Nyare",
  adjacentPosts: "Fler texter",
  taggedWith: (tag) => `Texter om ”${tag}”`,
  allWriting: "Alla texter",
  allProjects: "Alla projekt",
  allPublications: (n) => `Alla ${n} publikationer`,

  visit: "Besök",
  source: "Källkod",
  credit: "Temat Interpunct",
  savePdf: "Spara som PDF",

  searchHint: "Sök i rubriker och text",
  searchResults: (n) => (n === 0 ? "Inga träffar" : n === 1 ? "1 träff" : `${n} träffar`),
  searchFailed: "Sökningen kunde inte laddas. Försök igen om en stund.",
  searchNeedsScript: "Sökningen kräver JavaScript. Allt finns också här:",

  footnotes: "Fotnoter",
  backToReference: "Tillbaka till hänvisning {reference}",
};
