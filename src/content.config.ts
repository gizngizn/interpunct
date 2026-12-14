import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Every .md and .mdx file in these folders is an entry. The file name (or the
// folder name, for <slug>/index.md) is its address. Names starting with _ are skipped.

const writing = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/writing" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One sentence, for search results, link previews and RSS. */
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      /** Visible in `pnpm dev`, left out of the built site. */
      draft: z.boolean().default(false),
      /** Set to false to leave the table of contents out of a long post. */
      contents: z.boolean().default(true),
      /** Link-preview image, instead of the one the theme draws. */
      image: image().optional(),
    }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** One line, shown under the title. */
        description: z.string(),
        year: z.number().int(),
        /** The year it ended, or "now" while it is ongoing: 2021–2024, 2021–. */
        until: z.union([z.number().int(), z.literal("now")]).optional(),
        /** Where it lives. A project with no text below its settings links straight here. */
        url: z.string().optional(),
        /** Its source code. */
        repo: z.string().optional(),
        /** Shown at the top of the project's page. Needs `imageAlt`. */
        image: image().optional(),
        imageAlt: z.string().optional(),
        /** Featured projects appear on the home page. */
        featured: z.boolean().default(false),
        draft: z.boolean().default(false),
      })
      .refine((p) => !p.image || p.imageAlt !== undefined, {
        message: "Describe the image in `imageAlt` for people who cannot see it.",
        path: ["imageAlt"],
      }),
});

export const collections = { writing, projects };
