import { site } from "../site.config";
import { formatDate, getPosts, getProjects, plainText, postHref } from "../lib/entries";
import { projectHref, projectYears } from "../lib/entries";
import { getPublications } from "../lib/publications";

/** What the search page looks through. Loaded by that page only. */
export interface SearchItem {
  title: string;
  href: string;
  /** Date or year, as shown in lists. */
  when: string;
  /** Tags, authors, journal. */
  extra: string;
  text: string;
}

export async function GET() {
  const posts = (await getPosts()).map((p) => ({
    title: p.data.title,
    href: postHref(p),
    when: formatDate(p.data.date),
    extra: site.writing.tags ? p.data.tags.join(" ") : "",
    text: `${p.data.description} ${plainText(p.body)}`,
  }));
  const projects = (await getProjects()).flatMap((p) => {
    const href = projectHref(p);
    if (!href) return [];
    const text = `${p.data.description} ${plainText(p.body)}`;
    return [{ title: p.data.title, href, when: projectYears(p), extra: "", text }];
  });
  const publications = (await getPublications()).map((p) => ({
    title: p.title,
    href: p.url ?? "/publications/",
    when: String(p.year ?? ""),
    extra: "",
    text: [p.authors.map((a) => a.name).join(", "), p.journal].filter(Boolean).join(". "),
  }));
  const items: SearchItem[] = [...posts, ...projects, ...publications];
  return Response.json(items);
}
