import { existsSync } from "node:fs";
import { join } from "node:path";

const types = { svg: "image/svg+xml", png: "image/png", ico: "image/x-icon" };

/** Your own icon in public/, if there is one. Otherwise the theme draws the dot. */
export function ownFavicon() {
  for (const [extension, type] of Object.entries(types)) {
    const file = `favicon.${extension}`;
    if (existsSync(join(process.cwd(), "public", file))) return { href: `/${file}`, type };
  }
}

export const dotFavicon = { href: "/favicon.svg", type: types.svg };
