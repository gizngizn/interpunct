# Configuration

See also [content](content.md), [publications](publications.md) and [publishing](publishing.md).

Everything is in `src/site.config.ts`. Your editor shows what each setting does when you hover it,
and the build stops with a plain message if something is wrong.

## You and your site

| Setting       | What it does                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------- |
| `url`         | Your site's address, without a slash at the end. Link previews, RSS and the sitemap need it. |
| `name`        | Shown at the top of every page and in the footer                                             |
| `title`       | For the browser tab and RSS. Defaults to your name                                           |
| `description` | For search results, on pages without their own                                               |
| `lang`        | Language of the theme's own words: `"en"` or `"sv"`                                          |
| `dateLocale`  | How dates are written: `"en-GB"`, `"en-US"`, `"sv-SE"` …                                     |
| `since`       | First year in the footer                                                                     |

## Appearance

`dot` is the colour of the moving dot, as hex. It is the only colour there is.

These colours work well for the dot in both light and dark:

| Colour               | Hex       |
| -------------------- | --------- |
| Orange (the default) | `#ff4f00` |
| Red                  | `#e5383b` |
| Pink                 | `#e0408a` |
| Violet               | `#8f63e8` |
| Blue                 | `#2f7fe6` |
| Green                | `#1f9254` |

The build warns you if a colour is hard to see against either background.

## Browser icon

The icon in the browser tab is the dot, in your colour. To use your own, put one file in `public/`
named `favicon.svg`, `favicon.png` or `favicon.ico`. Nothing else needs changing; delete the file to
get the dot back. If there are several, the first in that order is used.

## Menu and links

`nav` is the menu, in order. Your name always links home. Addresses on your own site end with a
slash. A page you leave out of the menu still exists, and a page you add to `src/pages/` joins it
like this:

```ts
{ label: "Teaching", href: "/teaching/" },
```

`links` are shown on every page with `links: true` at the top. Icons are chosen from the address:
email, RSS, GitHub, GitLab, ORCID, Google Scholar, Mastodon, Bluesky, LinkedIn, X, YouTube and
Instagram. Anything else gets a plain link icon.

## Sections

`writing`, `projects` and `publications` each have `enabled`. Switching one off removes its pages,
its menu item, its list on the home page and its place in search and the sitemap. Your files stay
where they are. Links you have written yourself in a page are yours to change.

`title` renames a section's heading, and `description` is for search results. Rename the menu item
in `nav`.

| `writing`     |                                                                                |
| ------------- | ------------------------------------------------------------------------------ |
| `tags`        | Tags under posts, and a page for each                                          |
| `readingTime` | “4 min read” beside the date                                                   |
| `contents`    | Table of contents on posts with at least this many headings; `false` for never |
| `adjacent`    | Links to the older and newer post                                              |

`publications` has [its own page](publications.md).

## Search and link previews

`search` adds a search page, linked from the footer. It looks through everything on the site and
sends nothing anywhere. It is the only page that loads a script.

`socialImages` draws a preview image for every page, with its title. A post or
project with an `image` uses that instead.

## Theme credit

`credit` shows a link to the theme in the footer. Set it to `false` to remove it.

## Adding a language

Copy `src/i18n/en.ts`, translate it, and add it to the list in `src/i18n/index.ts`. Then set `lang`.
The site has one language at a time.
