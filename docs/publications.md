# Publications

Set one source in `src/site.config.ts`, or both:

```ts
publications: {
  enabled: true,
  orcid: "0000-0002-1825-0097",
  bibtex: "src/data/publications.bib",
  types: ["journal-article", "conference-paper"],
  linkTo: "doi",
},
```

With neither, the section is off.

## ORCID

The list is fetched from your public [ORCID](https://orcid.org) record when the site is built, with
authors, volume and pages from Crossref. Your readers' browsers never contact either.

To keep it current without doing anything:

1. In ORCID, allow **Crossref** to update your record (Account settings → Trusted parties). New
   articles that carry your iD are then added for you.
2. Rebuild the site now and then. On GitHub, open `.github/workflows/publications.yml` and remove
   the `#` before the schedule. It rebuilds the list every Monday and commits it if it changed,
   which makes most hosts publish the site again.

Each successful fetch is saved to `src/data/publications.cache.json`. Commit that file: if ORCID is
down during a build, the saved list is used.

- `types` decides what is listed. ORCID's names include `journal-article`, `conference-paper`,
  `book-chapter`, `book`, `preprint` and `dissertation-thesis`.
- To hide one work, make it private in ORCID.
- `linkTo: "pubmed"` sends titles to PubMed where the work is there, and to its DOI where not.

## BibTeX

Export from Zotero, Mendeley or anywhere else, and save it as the file you named in `bibtex`. All
entries are listed, whatever their type. Four extra fields become small links under a work:

```bibtex
pdf    = {https://example.com/paper.pdf},
code   = {https://github.com/you/paper},
data   = {https://example.com/data},
slides = {https://example.com/slides.pdf},
```

## Both

A work in both places is listed once, matched by DOI, or by title if one of them has no DOI. ORCID
supplies the reference and BibTeX adds its links.

## Your name

Your name is emphasised in author lists if the family name and first initial match `name`. If you
have published under another, add it: `alsoKnownAs: ["N. Marsh"]`. A co-author with the same family
name and initial will be emphasised too.
