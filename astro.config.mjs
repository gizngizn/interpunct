// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import { site } from "./src/site.config.ts";
import { strings } from "./src/i18n/index.ts";
import { interpunct } from "./src/integrations/interpunct.ts";
import { imageSizes } from "./src/lib/image-sizes.mjs";
import { codeLight, codeDark, tokenClasses } from "./src/shiki-themes.ts";

// Your settings are in src/site.config.ts. You should rarely need this file.

// First, so that a mistake in the settings is reported before anything else trips on it.
const theme = interpunct(site);
const t = strings(site.lang);
const upright = {
  src: /** @type {[string]} */ (["./src/assets/fonts/upright.woff2"]),
  weight: "400 600",
  style: /** @type {const} */ ("normal"),
};
const italic = {
  src: /** @type {[string]} */ (["./src/assets/fonts/italic.woff2"]),
  weight: "400 600",
  style: /** @type {const} */ ("italic"),
};
const font = {
  provider: fontProviders.local(),
  // Our own metric-matched fallbacks are in src/styles/fonts.css.
  fallbacks: [],
  optimizedFallbacks: false,
  display: /** @type {const} */ ("swap"),
};

export default defineConfig({
  site: site.url,
  // Every page is a folder and every address ends with a slash, so any static
  // host serves it without a redirect.
  trailingSlash: "always",
  build: { format: "directory" },

  // The browser prefetches by itself, without a script (see BaseHead.astro).
  prefetch: false,

  integrations: [theme, mdx(), sitemap({ filter: (page) => !page.endsWith("/search/") })],

  // Images in posts are sized for the reading column and sharp screens.
  image: {
    layout: "constrained",
    breakpoints: [576, 768, 1152, 1728],
    responsiveStyles: false,
  },

  fonts: [
    {
      ...font,
      name: "Text",
      cssVariable: "--font-face",
      options: { variants: [upright, italic] },
    },
    {
      // The upright file again, under a second name and with no italic. Until the
      // italic file has loaded, italics are drawn as slanted upright letters of
      // the same typeface instead of a system font, so the text does not reflow.
      // Same file, same address: nothing extra is downloaded.
      ...font,
      name: "Text Upright",
      cssVariable: "--font-face-upright",
      options: { variants: [upright] },
    },
  ],

  markdown: {
    processor: satteri({
      hastPlugins: [imageSizes],
      features: { gfm: { footnotes: { label: t.footnotes, backLabel: t.backToReference } } },
    }),
    shikiConfig: {
      themes: { light: codeLight, dark: codeDark },
      defaultColor: "light-dark()",
      transformers: [tokenClasses],
      wrap: false,
    },
  },

  devToolbar: { enabled: false },
});
