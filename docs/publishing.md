# Publishing

Set `url` in `src/site.config.ts` first. Then `pnpm build` makes a folder of plain files, `dist/`,
that any host can serve.

- **Vercel.** Import the repository. It recognises Astro. `vercel.json` sets caching.
- **Netlify.** Build command `pnpm build`, publish directory `dist`. `public/_headers` sets caching.
- **Cloudflare Pages.** Build command `pnpm build`, output directory `dist`. It uses the same
  `_headers` file.
- **Your own server.** Copy `dist/` to it. Serve `404.html` for missing pages, and let everything
  under `/_astro/` be cached for a year: those names change when the files do.

The theme expects to live at the root of a domain, `example.com` or `you.example.com`, and not in a
folder such as `example.com/blog/`.

## Before you publish

- Look at the icon in the browser tab. It is the dot in your colour unless you add
  [your own](configuration.md#browser-icon).
- Read `src/pages/404.md`.
- Build once and look for warnings.
