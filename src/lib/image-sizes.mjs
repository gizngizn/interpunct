/**
 * Sätteri (Astro's Markdown processor) plugin: images in posts never render
 * wider than the reading column, so say so in `sizes` instead of Astro's
 * default `100vw`. Without it a desktop browser downloads a candidate two or
 * three times wider than the one it displays.
 */
export const SIZES = "(min-width: 38.5rem) 36rem, calc(100vw - 2.5rem)";

export const imageSizes = {
  name: "image-sizes",
  element: {
    filter: ["img"],
    visit(node, ctx) {
      ctx.setProperty(node, "sizes", SIZES);
    },
  },
};
