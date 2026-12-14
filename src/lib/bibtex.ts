/**
 * A small BibTeX reader: entries, braces and quotes, @string abbreviations, `#`
 * joins, and the accents and symbols people use in names and titles. It skips
 * anything it does not understand rather than stopping the build.
 */
export interface BibEntry {
  type: string;
  key: string;
  /** Field names in lower case; values still in BibTeX's own markup. */
  fields: Record<string, string>;
}

export interface BibName {
  given: string;
  family: string;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function parseBibtex(source: string): BibEntry[] {
  const entries: BibEntry[] = [];
  const strings: Record<string, string> = Object.fromEntries(
    MONTHS.map((m, i) => [m, String(i + 1)]),
  );
  let at = source.indexOf("@");
  while (at !== -1) {
    const head = /^@\s*(\w+)\s*([{(])/.exec(source.slice(at, at + 80));
    if (!head) {
      at = source.indexOf("@", at + 1);
      continue;
    }
    const start = at + head[0].length;
    const end = closing(source, start, head[2] === "{" ? "}" : ")");
    const body = source.slice(start, end);
    const type = head[1].toLowerCase();
    if (type === "string") Object.assign(strings, fields(body, strings));
    else if (type !== "comment" && type !== "preamble") {
      const comma = body.indexOf(",");
      if (comma !== -1) {
        const key = body.slice(0, comma).trim();
        entries.push({ type, key, fields: fields(body.slice(comma + 1), strings) });
      }
    }
    at = source.indexOf("@", end);
  }
  return entries;
}

/** Index of the delimiter that closes a group opened just before `from`. */
function closing(s: string, from: number, close: string): number {
  let depth = 0;
  for (let i = from; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === close && depth === 0) return i;
    else if (s[i] === "{") depth++;
    else if (s[i] === "}") depth--;
  }
  return s.length;
}

function fields(body: string, strings: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  const name = /[\s,]*([\w-]+)\s*=\s*/y;
  let i = 0;
  while (true) {
    name.lastIndex = i;
    const m = name.exec(body);
    if (!m) return out;
    i = name.lastIndex;
    let value = "";
    while (true) {
      if (body[i] === "{") {
        const end = closing(body, i + 1, "}");
        value += body.slice(i + 1, end);
        i = end + 1;
      } else if (body[i] === '"') {
        const end = closing(body, i + 1, '"');
        value += body.slice(i + 1, end);
        i = end + 1;
      } else {
        const word = /^[^\s,#]*/.exec(body.slice(i))![0];
        value += strings[word.toLowerCase()] ?? word;
        i += word.length;
      }
      const join = /^\s*#\s*/.exec(body.slice(i));
      if (!join) break;
      i += join[0].length;
    }
    out[m[1].toLowerCase()] = value;
  }
}

const ACCENTS: Record<string, string> = {
  "`": "\u0300",
  "'": "\u0301",
  "^": "\u0302",
  "~": "\u0303",
  "=": "\u0304",
  u: "\u0306",
  ".": "\u0307",
  '"': "\u0308",
  r: "\u030a",
  H: "\u030b",
  v: "\u030c",
  c: "\u0327",
  k: "\u0328",
};
const SYMBOLS: Record<string, string> = {
  aa: "å",
  AA: "Å",
  ae: "æ",
  AE: "Æ",
  o: "ø",
  O: "Ø",
  oe: "œ",
  OE: "Œ",
  ss: "ß",
  l: "ł",
  L: "Ł",
  i: "ı",
  j: "ȷ",
  textendash: "–",
  textemdash: "—",
  textquoteright: "’",
};

/** BibTeX markup → plain text. */
export function plain(value: string | undefined): string {
  if (!value) return "";
  return (
    value
      // \"{a}, \"a, \v{s}, \'{\i}
      .replace(
        /\\(?:([`'^~=."])\s*|([uvHckr])(?![a-zA-Z])\s*)(?:\{\\?([a-zA-Z])\}|\\?([a-zA-Z]))/g,
        (_, mark, word, a, b) => (a ?? b) + ACCENTS[mark ?? word],
      )
      .replace(/\\([a-zA-Z]+)(?:\{\}|\s+|(?![a-zA-Z]))/g, (all, word) => SYMBOLS[word] ?? all)
      .replace(/\\(?:emph|textit|textbf|textsc|textsuperscript|textsubscript|text|mathrm)\b/g, "")
      .replace(/\\([&%$#_{}])/g, (_, c) => ({ "{": "\u0001", "}": "\u0002" })[c as string] ?? c)
      .replace(/(^|[^\\])\$([^$]*)\$/g, "$1$2")
      .replace(/---/g, "—")
      .replace(/--/g, "–")
      .replace(/``/g, "“")
      .replace(/''/g, "”")
      .replace(/~/g, " ")
      .replace(/[{}]/g, "")
      .replace(/\u0001/g, "{")
      .replace(/\u0002/g, "}")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFC")
  );
}

/** "Fenn, Nora and Ada {de la} Cruz" → names. `others` becomes "et al.". */
export function parseNames(value: string | undefined): BibName[] {
  if (!value) return [];
  return split(value, /^\s+and\s+/i).map((raw) => {
    const name = raw.trim();
    if (name.toLowerCase() === "others") return { given: "", family: "et al." };
    // {The Wren Survey}: an organisation, not a person.
    if (/^\{[^{}]*\}$/.test(name)) return { given: "", family: plain(name) };
    const parts = split(name, /^\s*,\s*/).map(plain);
    if (parts.length > 2) return { given: parts[2], family: `${parts[0]} ${parts[1]}` };
    if (parts.length === 2) return { given: parts[1], family: parts[0] };
    const words = split(name, /^\s+/).map(plain);
    // Particles belong to the family name: Ludwig van Beethoven.
    let first = words.findIndex((w, i) => i > 0 && /^\p{Ll}/u.test(w));
    if (first === -1) first = words.length - 1;
    return { given: words.slice(0, first).join(" "), family: words.slice(first).join(" ") };
  });
}

/** Split where `separator` matches outside braces. */
function split(value: string, separator: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === "{") depth++;
    else if (value[i] === "}") depth--;
    if (depth) continue;
    const m = separator.exec(value.slice(i, i + 40));
    if (m && m[0].length) {
      out.push(value.slice(from, i));
      from = i + m[0].length;
      i = from - 1;
    }
  }
  out.push(value.slice(from));
  return out.filter((s) => s.trim());
}
