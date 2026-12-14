/**
 * Link-preview images: the title, your name, and the dot.
 * Drawn as SVG outlines (so no font needs to be installed on the machine that
 * builds the site) and saved as PNG, 1200 × 630.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import opentype, { type Font } from "opentype.js";
import sharp from "sharp";
import { site } from "../site.config";

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 88;
const INK = "#171717";
const MUTED = "#666666";

let loading: Promise<Font> | undefined;
const font = () =>
  (loading ??= readFile(join(process.cwd(), "src/assets/fonts/og.ttf")).then((file) =>
    opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)),
  ));

export async function socialImage(title: string, footer: string): Promise<Uint8Array> {
  const f = await font();
  const { size, lines } = fit(f, title);
  const leading = size * 1.18;
  const text = lines
    .map((line, i) => outline(f, line, MARGIN, MARGIN + size * 0.78 + i * leading, size, INK))
    .join("");
  const base = HEIGHT - MARGIN;
  const name = footer && outline(f, footer, MARGIN + 34, base, 30, MUTED);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">` +
    `<rect width="100%" height="100%" fill="#fff"/>${text}` +
    `<circle cx="${MARGIN + 8}" cy="${base - 10}" r="8" fill="${site.dot}"/>${name}</svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}

/** The largest size at which the title fits in three lines (four at the smallest). */
function fit(f: Font, title: string): { size: number; lines: string[] } {
  for (const size of [84, 76, 68, 60]) {
    const lines = wrap(f, title, size);
    if (lines.length <= 3) return { size, lines };
  }
  const lines = wrap(f, title, 52);
  if (lines.length > 5) lines.splice(4, Infinity, `${lines[4].replace(/[\s.,;:]+$/, "")}…`);
  return { size: 52, lines };
}

const options = (size: number) => ({ kerning: true, letterSpacing: size > 40 ? -0.022 : -0.005 });

function wrap(f: Font, text: string, size: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && width(f, longer, size) > WIDTH - 2 * MARGIN) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return [...lines, line];
}

/* opentype.js 1.3 ignores letterSpacing when measuring, so both walk the glyphs. */
function width(f: Font, text: string, size: number): number {
  return f.forEachGlyph(text, 0, 0, size, options(size), () => {});
}

function outline(f: Font, text: string, x: number, y: number, size: number, fill: string): string {
  let d = "";
  f.forEachGlyph(text, x, y, size, options(size), (glyph, gx, gy) => {
    d += glyph.getPath(gx, gy, size).toPathData(1);
  });
  return `<path fill="${fill}" d="${d}"/>`;
}
