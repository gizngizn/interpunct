# Content

## Posts

Add a file to `src/content/writing/`. The file name is the address: `on-rain.md` becomes
`/writing/on-rain/`.

```md
---
title: On Rain
description: One sentence, for search results, link previews and RSS.
date: 2026-12-31
tags: [Weather]
---

Write here.
```

| Optional          |                                                |
| ----------------- | ---------------------------------------------- |
| `updated`         | Shown beside the date                          |
| `draft: true`     | Visible in `pnpm dev`, left out when you build |
| `image`           | Link-preview image, e.g. `./card.png`          |
| `contents: false` | No table of contents on this post              |

**Images.** Give the post a folder, `on-rain/index.md`, and put the picture beside it:

```md
![What the picture shows](./rain.jpg)
_A caption, if you like, on the line directly below._
```

Pictures are resized and compressed when you build. In `.mdx` files you can also use the `Figure`
component; _How to Read a Spectrogram_ shows how. _A Field Guide to This Site_ contains every
element a post can have.

Files that start with an underscore are skipped.

## Projects

Add a file to `src/content/projects/`.

```md
---
title: Hush
description: One line about what it is.
year: 2025
until: now
url: https://example.com
repo: https://github.com/you/hush
featured: true
---
```

If you write anything below the settings, the project gets a page of its own. If not, its title
links straight to `url`, or to `repo`.

`until` is a year or `now`. `featured` puts it on the home page. `image` is shown at the top of the
project's page and needs a description in `imageAlt`.

## Pages

Every file in `src/pages/` is a page, and its name is the address. Delete the ones you don't want.

```md
---
layout: ../layouts/Page.astro
title: Colophon
description: How this site is made.
---
```

| Optional             |                                           |
| -------------------- | ----------------------------------------- |
| `hideTitle: true`    | Keeps the heading for screen readers only |
| `links: true`        | Your links, after the text                |
| `writing: 5`         | The latest posts, or `all`                |
| `projects: featured` | Projects: `featured`, a number, or `all`  |
| `publications: 3`    | The latest publications, or `all`         |
| `pdf: true`          | A “Save as PDF” button by the heading     |
| `noindex: true`      | Keeps the page out of search engines      |

Your home page is `src/pages/index.md`.

## CV

`src/pages/cv.mdx` is an ordinary page that uses one component:

```mdx
<Entry title="Research Fellow" place="Institute for Example Studies" when="2021–">
  What you did there. Optional.
</Entry>
```

“Save as PDF” opens the browser's print dialog. The menu, the footer and the button itself are left
out of the PDF, and your name is at the top. Remove `pdf: true` to hide the button. Delete the file
if you don't need a CV.
