/**
 * Publications from ORCID, a BibTeX file, or both, read when the site is built.
 *
 * ORCID is the list you keep up to date (or let Crossref update for you). Its
 * summaries have no authors, so each DOI is looked up in Crossref. A BibTeX file
 * adds works ORCID lacks; where both have a work, matched by DOI, ORCID supplies
 * the reference and BibTeX adds its links (pdf, code, slides, data).
 *
 * Visitors' browsers contact none of these services. Each successful fetch is
 * saved to src/data/publications.cache.json and used if ORCID or Crossref is down
 * during a later build. Commit that file. It remembers whose list it holds, so a
 * changed ORCID iD never shows the previous person's works.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "../site.config";
import { parseBibtex, parseNames, plain, type BibEntry } from "./bibtex";
import { features } from "./features";

export interface Author {
  name: string;
  /** This author is the site's owner (matched by ORCID iD, else by name). */
  self: boolean;
}

export interface Publication {
  title: string;
  authors: Author[];
  journal?: string;
  year?: number;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  pmid?: string;
  /** Where the title links. */
  url?: string;
  /** Extra links from BibTeX: PDF, code, slides, data. */
  links?: { label: string; href: string }[];
  /** Sort key, YYYY-MM-DD with missing parts as 00. */
  date: string;
}

const config = site.publications;
// From the project root: import.meta.url points into the build output.
const CACHE = join(process.cwd(), "src/data/publications.cache.json");
const HEADERS = { Accept: "application/json", "User-Agent": "static-site-build/1.0" };
const TIMEOUT = 15_000;

let pending: Promise<Publication[]> | undefined;

/** Publications, newest first. Read once per build. */
export function getPublications(): Promise<Publication[]> {
  if (!features.publications) return Promise.resolve([]);
  return (pending ??= load());
}

async function load(): Promise<Publication[]> {
  const fromBib = config.bibtex ? await readBibtex(config.bibtex) : [];
  const fromOrcid = config.orcid ? await readOrcid(config.orcid) : [];
  return merge(fromOrcid, fromBib).sort(
    (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title),
  );
}

/** One entry per work: same DOI, or same title where one side has no DOI. */
function merge(primary: Publication[], extra: Publication[]): Publication[] {
  const out = [...primary];
  for (const p of extra) {
    const i = out.findIndex((o) =>
      o.doi && p.doi ? o.doi === p.doi : fold(o.title) === fold(p.title),
    );
    if (i === -1) out.push(p);
    else {
      const known = Object.fromEntries(Object.entries(out[i]).filter(([, v]) => v !== undefined));
      const authors = out[i].authors.length ? out[i].authors : p.authors;
      out[i] = { ...p, ...known, authors, links: p.links } as Publication;
    }
  }
  return out;
}

/* ---------------------------------------------------------------- BibTeX */

async function readBibtex(path: string): Promise<Publication[]> {
  const source = await readFile(join(process.cwd(), path), "utf8").catch(() => {
    throw new Error(`publications.bibtex in src/site.config.ts: there is no file at ${path}.`);
  });
  return parseBibtex(source).map(bibWork);
}

function bibWork({ fields: f }: BibEntry): Publication {
  // biblatex writes date = {2024-05-01}; BibTeX writes year and month.
  const [y, m, d] = (f.date ?? "").split("-");
  const year = Number(/\d{4}/.exec(plain(f.year) || y || "")?.[0]) || undefined;
  const month = monthNumber(plain(f.month)) ?? m;
  const doi = plainUrl(f.doi)
    ?.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .toLowerCase();
  const pmid = plain(f.pmid) || undefined;
  const links = (
    [
      ["PDF", f.pdf],
      ["Code", f.code],
      ["Data", f.data],
      ["Slides", f.slides],
    ] as const
  ).flatMap(([label, href]) => (href ? [{ label, href: plainUrl(href)! }] : []));
  return {
    title: plain(f.title) || "Untitled",
    authors: parseNames(f.author).map((a) => ({
      name: [a.given, a.family].filter(Boolean).join(" "),
      self: isOwnName(a),
    })),
    journal:
      plain(f.journal ?? f.journaltitle ?? f.booktitle ?? f.publisher ?? f.school) || undefined,
    year,
    volume: plain(f.volume) || undefined,
    issue: plain(f.number ?? f.issue) || undefined,
    pages: plain(f.pages).replace(/(\d)-(?=\d)/, "$1–") || undefined,
    doi,
    pmid,
    url: address(doi, pmid) ?? plainUrl(f.url),
    links: links.length ? links : undefined,
    date: ymd(year, month, d),
  };
}

/** Addresses keep characters that mean something else in BibTeX text, such as ~. */
const plainUrl = (v: string | undefined) => v?.replace(/\\([&%$#_])/g, "$1").trim() || undefined;

function monthNumber(value: string): string | undefined {
  const names = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ];
  const i = names.indexOf(value.slice(0, 3).toLowerCase());
  return i !== -1 ? String(i + 1) : /^\d{1,2}$/.test(value) ? value : undefined;
}

/* ----------------------------------------------------------------- ORCID */

async function readOrcid(orcid: string): Promise<Publication[]> {
  try {
    const list = await fetchAll(orcid);
    await writeFile(CACHE, JSON.stringify({ orcid, works: list }, null, 2) + "\n");
    return list;
  } catch (error) {
    const saved = await readCache(orcid);
    if (saved) {
      console.warn(`[publications] ORCID could not be reached, using the saved copy. ${error}`);
      return saved;
    }
    if (import.meta.env.DEV) {
      console.warn(`[publications] ORCID could not be reached and nothing is saved yet. ${error}`);
      return [];
    }
    throw new Error(
      `Could not fetch publications for ORCID iD ${orcid}, and there is no saved copy to use. ` +
        `Check the iD in src/site.config.ts, or try again. (${error})`,
    );
  }
}

/** The saved list, if it belongs to this ORCID iD. */
async function readCache(orcid: string): Promise<Publication[] | undefined> {
  try {
    const saved = JSON.parse(await readFile(CACHE, "utf8"));
    return saved.orcid === orcid ? saved.works : undefined;
  } catch {
    return undefined;
  }
}

/** GET JSON, retrying politely when rate-limited (429) or on a server error. */
async function getJson(url: string, attempts = 4): Promise<any> {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT) });
    if (res.ok) return res.json();
    const retry = res.status === 429 || res.status >= 500;
    if (!retry || i >= attempts) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    const wait = Number(res.headers.get("retry-after")) || 2 ** i;
    await new Promise((r) => setTimeout(r, Math.min(wait, 30) * 1000));
  }
}

async function fetchAll(orcid: string): Promise<Publication[]> {
  const base = `https://pub.orcid.org/v3.0/${orcid}`;
  const [person, works] = await Promise.all([getJson(`${base}/person`), getJson(`${base}/works`)]);
  const owner = ownerName(person);

  const cached = (await readCache(orcid)) ?? [];
  const list: Publication[] = [];

  // One request at a time: Crossref and PubMed rate-limit bursts.
  for (const group of works.group ?? []) {
    // ORCID merges duplicates into a group; the preferred version is first.
    const w = group["work-summary"][0];
    if (!config.types.includes(w.type)) continue;
    const ids: any[] = w["external-ids"]?.["external-id"] ?? [];
    const id = (type: string) =>
      ids.find((x) => x["external-id-type"] === type)?.["external-id-value"] as string | undefined;
    const doi = id("doi");
    let work = orcidWork(w, doi);
    const saved = doi ? cached.find((p) => p.doi === work.doi) : undefined;

    if (doi) {
      try {
        const cr = await getJson(`https://api.crossref.org/works/${doi}`);
        work = { ...work, ...crossrefWork(cr.message, orcid, owner) };
      } catch (error) {
        // Keep the work: last saved version if there is one, else ORCID's own data.
        console.warn(`[publications] Crossref failed for ${doi}: ${error}`);
        if (saved) work = { ...saved };
      }
    }

    let pmid = id("pmid");
    if (!pmid && doi && config.linkTo === "pubmed") {
      try {
        pmid = await pubmedId(doi);
      } catch (error) {
        console.warn(`[publications] PubMed lookup failed for ${doi}: ${error}`);
        pmid = saved?.pmid;
      }
    }
    if (pmid) work.pmid = pmid;
    work.url = address(work.doi, pmid) ?? work.url;
    list.push(work);
  }
  return list;
}

/** The PubMed ID for a DOI, if PubMed has exactly one match. */
async function pubmedId(doi: string): Promise<string | undefined> {
  const term = encodeURIComponent(`${doi}[doi]`);
  const r = await getJson(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&term=${term}`,
  );
  const found: string[] = r.esearchresult?.idlist ?? [];
  // PubMed allows 3 requests a second without an API key.
  await new Promise((resolve) => setTimeout(resolve, 400));
  return found.length === 1 ? found[0] : undefined;
}

function orcidWork(w: any, doi: string | undefined): Publication {
  const d = w["publication-date"] ?? {};
  const year = d.year?.value ? Number(d.year.value) : undefined;
  return {
    title: clean(w.title?.title?.value ?? "Untitled"),
    authors: [],
    journal: w["journal-title"]?.value,
    year,
    doi: doi?.toLowerCase(),
    url: doi ? `https://doi.org/${doi}` : (w.url?.value ?? undefined),
    date: ymd(year, d.month?.value, d.day?.value),
  };
}

function crossrefWork(m: any, orcid: string, owner: Name | undefined): Partial<Publication> {
  const parts: number[] = (m.published ?? m.issued)?.["date-parts"]?.[0] ?? [];
  const out: Partial<Publication> = {
    authors: (m.author ?? []).map((a: any) => ({
      name: [a.given, a.family].filter(Boolean).join(" ") || a.name,
      self: isOwner(a, orcid, owner),
    })),
  };
  if (m.title?.[0]) out.title = clean(m.title[0]);
  if (m["container-title"]?.[0]) out.journal = clean(m["container-title"][0]);
  if (m.volume) out.volume = m.volume;
  if (m.issue) out.issue = m.issue;
  if (m.page || m["article-number"]) out.pages = (m.page ?? m["article-number"]).replace("-", "–");
  if (parts[0]) {
    out.year = parts[0];
    out.date = ymd(parts[0], parts[1], parts[2]);
  }
  return out;
}

/** PubMed if that is the preference and the work is there, else the DOI. */
function address(doi: string | undefined, pmid: string | undefined): string | undefined {
  if (pmid && (config.linkTo === "pubmed" || !doi))
    return `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;
  return doi ? `https://doi.org/${doi}` : undefined;
}

interface Name {
  given: string;
  family: string;
}

function ownerName(person: any): Name | undefined {
  const n = person?.name;
  const family = n?.["family-name"]?.value;
  return family ? { given: n["given-names"]?.value ?? "", family } : undefined;
}

/** Crossref lists ORCID iDs only when the publisher sent them, so fall back to the name. */
function isOwner(a: any, orcid: string, owner: Name | undefined): boolean {
  if (typeof a.ORCID === "string") return a.ORCID.endsWith(orcid);
  if (!a.family) return false;
  return isOwnName(a) || (!!owner && sameName(a, owner));
}

/** Your names as "Given Family", from the config. */
function isOwnName(a: Partial<Name>): boolean {
  return [site.name, ...(config.alsoKnownAs ?? [])].some((name) => {
    const [own] = parseNames(name);
    return own && sameName(a, own);
  });
}

/** Same family name and same first initial: "N. Fenn" is Nora Fenn. */
function sameName(a: Partial<Name>, b: Name): boolean {
  return fold(a.family) === fold(b.family) && fold(a.given)[0] === fold(b.given)[0];
}

function fold(s: string | undefined): string {
  return (s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/** Crossref titles may contain JATS markup such as <scp>HCV</scp>. */
function clean(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function ymd(y?: number | string, m?: number | string, d?: number | string): string {
  const p = (v: number | string | undefined, n: number) => String(v ?? 0).padStart(n, "0");
  return `${p(y, 4)}-${p(m, 2)}-${p(d, 2)}`;
}
