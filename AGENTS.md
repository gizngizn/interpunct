# AGENTS.md

Instructions for coding agents working on a site built with the Interpunct theme. Read `DESIGN.md`
before changing how anything looks. User documentation is in `docs/`.

## Commands

```sh
pnpm dev      # http://localhost:4321
pnpm check    # must report 0 errors and 0 warnings
pnpm build    # must pass
pnpm format   # before committing
```

## Where things are

- `src/site.config.ts`: all settings. Types and their documentation: `src/lib/config-types.ts`.
- `src/pages/`: pages the owner writes, in Markdown, with `src/layouts/Page.astro`.
- `src/content/writing/`, `src/content/projects/`: content. Schema: `src/content.config.ts`.
- `src/routes/`: the theme's own pages. `src/integrations/interpunct.ts` adds them only for sections
  that are switched on, and validates the configuration.
- `src/lib/features.ts`: what is switched on, with dependencies resolved. Use this, not the config.
- `src/lib/entries.ts`: posts, projects, tags, dates. `src/lib/publications.ts`: ORCID and BibTeX.
- `src/i18n/`: every word the theme puts on a page.
- `src/styles/tokens.css`: colours, type and spacing. `src/styles/fonts.css`: the fallback font.

## Rules

- Plain Astro, TypeScript and CSS. No Tailwind, UI framework or client router.
- No new scripts in the browser without a strong reason. Pages must work with JavaScript off.
- No requests to other servers from the reader's browser. Fetch at build time, with a saved copy to
  fall back on.
- Use design tokens; every colour is `light-dark(light, dark)`. `--dot` is for the two dots only.
- Text in components comes from `src/i18n/`. Never hard-code a name, address or label.
- A new section or page type must be possible to switch off without leaving a trace.
- Internal addresses end with a slash.
- Keep contrast at 4.5:1 or more in light and dark, focus visible, `prefers-reduced-motion`
  respected, and layout shift at zero.
