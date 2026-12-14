import type { AstroIntegration } from "astro";
import { languages } from "../i18n/index.ts";
import type { SiteConfig } from "../lib/config-types";
import { ownFavicon } from "../lib/favicon.ts";
import { resolve } from "../lib/features.ts";

/**
 * Adds the routes for the sections that are switched on, and checks the
 * configuration while the mistake is still easy to find. Pages you write
 * yourself live in src/pages/; the ones here are in src/routes/.
 */
export function interpunct(site: SiteConfig): AstroIntegration {
  const problems = errors(site);
  if (problems.length) {
    throw new Error(`Check src/site.config.ts:\n- ${problems.join("\n- ")}`);
  }
  return {
    name: "interpunct",
    hooks: {
      "astro:config:setup": ({ injectRoute, logger, command }) => {
        if (command === "build") warnings(site).forEach((w) => logger.warn(w));

        const on = resolve(site);
        const route = (pattern: string, file: string) =>
          injectRoute({ pattern, entrypoint: `./src/routes/${file}`, prerender: true });

        if (!ownFavicon()) route("/favicon.svg", "favicon.svg.ts");
        if (on.writing) {
          route("/writing", "writing/index.astro");
          route("/writing/[...slug]", "writing/[...slug].astro");
          route("/rss.xml", "rss.xml.ts");
        }
        if (on.tags) {
          route("/writing/tags", "writing/tags/index.astro");
          route("/writing/tags/[tag]", "writing/tags/[tag].astro");
        }
        if (on.projects) {
          route("/projects", "projects/index.astro");
          route("/projects/[...slug]", "projects/[...slug].astro");
        }
        if (on.publications) route("/publications", "publications.astro");
        if (on.search) {
          route("/search", "search.astro");
          route("/search.json", "search.json.ts");
        }
        if (on.socialImages) route("/og/[...card].png", "og.png.ts");
      },
    },
  };
}

function errors(s: SiteConfig): string[] {
  const out: string[] = [];
  if (!/^https?:\/\/[^/]+(\/.*[^/])?$/.test(s.url))
    out.push(`url: "${s.url}" should look like https://example.com, with no slash at the end.`);
  if (!(s.lang in languages))
    out.push(`lang: "${s.lang}" is not one of ${Object.keys(languages).join(", ")}.`);
  if (!luminance(s.dot)) out.push(`dot: "${s.dot}" should be a hex colour such as "#ff4f00".`);
  for (const { href } of s.nav)
    if (href.startsWith("/") && !/(\/|\.\w+|#.*)$/.test(href))
      out.push(`nav: "${href}" should end with a slash.`);
  const id = s.publications.orcid;
  if (id && !/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(id))
    out.push(`publications.orcid: "${id}" should look like 0000-0002-1825-0097.`);
  return out;
}

function warnings(s: SiteConfig): string[] {
  const out: string[] = [];
  if (new URL(s.url).hostname === "example.com")
    out.push("url is still https://example.com. Set it in src/site.config.ts before you publish.");
  // WCAG 1.4.11 asks 3:1 for marks that are not text.
  for (const [mode, ground] of [
    ["light", "#ffffff"],
    ["dark", "#1c1c1c"],
  ]) {
    const ratio = contrast(s.dot, ground);
    if (ratio < 3)
      out.push(
        `The dot (${s.dot}) is hard to see in ${mode} mode: ${ratio.toFixed(1)}:1, aim for 3:1.`,
      );
  }
  return out;
}

/** Relative luminance, offset by 0.05 as the contrast formula wants it. */
function luminance(hex: string): number | undefined {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
  if (!m) return;
  const full = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a)!, luminance(b)!];
  return Math.max(x, y) / Math.min(x, y);
}
