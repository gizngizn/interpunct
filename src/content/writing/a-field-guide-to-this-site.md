---
title: A Field Guide to This Site
description: Everything a post can contain, in one place. Keep it as a reference, or delete it.
date: 2025-06-01
tags: [Tools]
contents: false
---

This post uses every element the theme supports. If something looks right here, it looks right
everywhere. Set `draft: true` at the top of the file to keep it for yourself.

## Text

Emphasis is set in a true _italic_, and **strong text** is one step heavier. Links look like
[this one](https://example.com) wherever they lead. European text should not fall back to another
typeface: _Åsa åt räksmörgås på Öland; Zoë’s café served crème brûlée; Łódź, Škoda, Ærøskøbing._

### A third-level heading

Headings differ from body text by weight and colour more than by size, so a post reads as one
piece.

#### A fourth, if you must

You rarely must.

## Lists

- A list without an order.
- A second item, long enough to wrap onto another line so that you can see how the text hangs
  beneath itself.
  - A nested item.

1. A list with one.
2. Write a Markdown file.
3. Build the site.

## Quotations

> A quotation sits behind a thin rule, in the same size as the text around it, because it is part
> of what is being said.

## Code

Inline code such as `const posts = await getPosts()` sits in a light wash. Blocks are highlighted
when the site is built, so no script is sent to the reader:

```ts
/** Posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("writing", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
```

```sh
pnpm build && pnpm preview
```

## Tables

| Element | Markdown   | Notes                       |
| ------- | ---------- | --------------------------- |
| Italic  | `_text_`   | Loads the italic file       |
| Caption | `_text_`   | On the line below a picture |
| Note    | `text[^1]` | Collected at the end        |

## Notes

Footnotes gather at the end of the post.[^1] They link both ways and may contain
[links](https://example.com) and `code`.[^2]

---

Press <kbd>Ctrl</kbd> <kbd>P</kbd> and the menus disappear: every page prints cleanly.

[^1]: Like this one. The arrow takes you back to where you were reading.

[^2]: Keep them short. A footnote that needs its own heading is a paragraph in disguise.
