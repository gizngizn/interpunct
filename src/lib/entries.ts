import { getCollection, type CollectionEntry } from "astro:content";
import { site } from "../site.config";
import { features } from "./features";

export type Post = CollectionEntry<"writing">;
export type Project = CollectionEntry<"projects">;

const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

/** Posts, newest first. Drafts are only included in `pnpm dev`. */
export async function getPosts(): Promise<Post[]> {
  if (!features.writing) return [];
  const posts = await getCollection("writing", visible);
  return posts.sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id),
  );
}

/** Projects, most recent first. */
export async function getProjects(): Promise<Project[]> {
  if (!features.projects) return [];
  const last = ({ data }: Project) => (data.until === "now" ? Infinity : (data.until ?? data.year));
  const projects = await getCollection("projects", visible);
  return projects.sort(
    (a, b) =>
      Number(last(b) > last(a)) - Number(last(a) > last(b)) ||
      b.data.year - a.data.year ||
      a.data.title.localeCompare(b.data.title),
  );
}

export const postHref = (post: Post) => `/writing/${post.id}/`;

/** A project has a page of its own if there is anything to read on it. */
export const hasPage = (project: Project) => Boolean(project.body?.trim());

/** Its own page if it has one, else wherever it lives. */
export const projectHref = (project: Project) =>
  hasPage(project) ? `/projects/${project.id}/` : (project.data.url ?? project.data.repo);

export function projectYears({ data: { year, until } }: Project): string {
  if (until === "now") return `${year}–`;
  return until && until !== year ? `${year}–${until}` : String(year);
}

export interface Tag {
  name: string;
  slug: string;
  posts: Post[];
}

/** Tags, alphabetically. "Field notes" and "field-notes" are the same tag. */
export async function getTags(): Promise<Tag[]> {
  if (!features.tags) return [];
  const tags = new Map<string, Tag>();
  for (const post of await getPosts()) {
    for (const name of new Set(post.data.tags)) {
      const slug = slugify(name);
      if (!slug) continue;
      const tag = tags.get(slug) ?? { name, slug, posts: [] };
      if (!tag.posts.includes(post)) tag.posts.push(post);
      tags.set(slug, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name, site.lang));
}

export const tagHref = (tag: string) => `/writing/tags/${slugify(tag)}/`;

/** "Café Notes" → "cafe-notes". Letters from any script are kept. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

const dateFormat = new Intl.DateTimeFormat(site.dateLocale, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (date: Date) => dateFormat.format(date);

/** Markdown or MDX as plain words: for search and reading time. */
export function plainText(source = ""): string {
  return source
    .replace(/^(```|~~~)[^\n]*\n([\s\S]*?)^\1.*$/gm, "$2")
    .replace(/^(import|export)\s.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[\^[^\]]+\]:?/g, "")
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, "")
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_`|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Whole minutes at 230 words a minute, never less than one. */
export function readingMinutes(source?: string): number {
  const words = plainText(source).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

/**
 * Whether Markdown contains emphasis, which is set in the italic font file.
 * Pages that use it ask for the file early; pages that don't never download it.
 * A wrong guess costs one late swap or one unneeded file, nothing more.
 */
export function usesItalics(source = ""): boolean {
  const text = source.replace(/^(```|~~~)[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "");
  return (
    /<(em|i|cite)\b/.test(text) ||
    /(^|[^\w*_\\])([*_])(?![\s*_])[^\n]*?[^\s\\*_]\2(?![\w*_])/m.test(text)
  );
}
