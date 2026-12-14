# Interpunct

A quiet [Astro](https://astro.build) theme for people who write. One column, one typeface, one
moving dot.

![The home page in light mode, with the writing page in dark mode on a phone](.github/screenshots/overview.png)

Writing, projects and publications, each easy to switch off. Publications can come from ORCID or
BibTeX. Light and dark, search, tags, RSS and a printable CV.

## Install

You need [Node.js](https://nodejs.org) 22.23 or newer.

```sh
npm create astro@latest my-site -- --template gizngizn/interpunct
cd my-site
npm run dev
```

Put your name in `src/site.config.ts` and start writing in `src/content/writing/`. The rest is in
[the docs](docs/configuration.md).

![A post in dark mode](.github/screenshots/post.png)

![Four pages on phones](.github/screenshots/phones.png)

[MIT licence](LICENSE). Inter is under the [SIL Open Font License](src/assets/fonts/LICENSE.txt).
