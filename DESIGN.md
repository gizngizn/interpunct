# Design

The interface should disappear behind the writing. These are the decisions that make it do so. Break
them if you like, but break them on purpose.

**One column of text.** 36 rem wide, about 70 characters. The menu sits to its left and stays put;
dates and the table of contents sit to its right. On a phone it all becomes one column.

**One typeface.** It is Inter. Hierarchy comes from weight, colour and space before it comes from size. Page
titles are the only large text, and they are not very large.

**Greys, and one dot.** Headings are ink, text a step softer, dates softer still. The dot is the
only colour in the interface. It marks where you are in the menu and which appearance is chosen,
and it moves when that changes. It is never used for text or links, which is why it keeps meaning
something.

**Links are underlined.** A thin grey line that darkens under the pointer.

**Lists are titles and dates.** No cards, pictures, excerpts or badges. A list should be possible to
read down.

**Quiet motion.** Pages cross-fade, a post's title glides from the list into place, and the dot
slides. All of it is over in about a quarter of a second, and none of it makes anyone wait. Readers who ask for less
motion get only the fade.

**Nothing jumps.** Fonts have stand-ins of the same proportions, and images have their size from the
start.

**Everyone can read it.** Text has a contrast of at least 4.5:1 in light and dark. Everything can be
reached from the keyboard. On touch screens, menus and links that stand on their own are 44 px tall to
a finger, and no target covers another.

## Where things are

| To change                            | Look in                     |
| ------------------------------------ | --------------------------- |
| Colours, text sizes, spacing, widths | `src/styles/tokens.css`     |
| Layout, lists, menu, footer, print   | `src/styles/global.css`     |
| How posts look                       | `src/styles/typography.css` |
| Motion                               | `src/styles/motion.css`     |
