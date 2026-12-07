# Mateus Anjos Portfolio

Static portfolio built with Astro and Tailwind CSS.

## Development

```sh
npm install
npm run dev
```

The production build is generated with:

```sh
npm run build
```

## Content

`src/data/resume.ts` is the single source of truth for the portfolio and its machine-readable resume formats.

The site exposes these public routes:

| Route | Purpose |
| --- | --- |
| `/` | Human-readable portfolio |
| `/blog/` | Blog in English |
| `/blog/<slug>/` | Blog post in English |
| `/blog/search/` | Local post search |
| `/blog/tag/<tag>/` | Posts by tag |
| `/rss.xml` | RSS feed in English |
| `/pt-br/blog/` | Blog in Portuguese |
| `/pt-br/blog/<slug>/` | Blog post in Portuguese |
| `/pt-br/blog/search/` | Local post search in Portuguese |
| `/pt-br/blog/tag/<tag>/` | Posts by tag in Portuguese |
| `/pt-br/rss.xml` | RSS feed in Portuguese |
| `/admin/` | Sveltia CMS editor (not indexed) |
| `/resume.md` | Full resume in Markdown |
| `/resume.json` | Structured resume in JSON Resume format |
| `/llms.txt` | Short index for language models and agents |
| `/robots.txt` | Crawler permissions and sitemap location |
| `/sitemap.xml` | Canonical page sitemap |

The canonical production URL is configured through the `site` property in `astro.config.mjs`. Metadata and generated endpoints use this value instead of maintaining separate hard-coded URLs.

## Blog

Posts are Markdown files in `src/content/blog/en/` and `src/content/blog/pt-br/`, with `title`, `description`, `pubDate`, `tags` and optional `draft` frontmatter. Keep the same filename in both folders so a translation is linked through `hreflang`. Post pages carry `BlogPosting` JSON-LD; feeds are generated at `/rss.xml` and `/pt-br/rss.xml`, and search/tag pages are built from the same collection.

To write from the browser, open `/admin/` and sign in with a GitHub fine-grained personal access token limited to this repository with **Contents: read and write** and **Pull requests: read and write**. The token stays in the browser — never commit it. The CMS uses an editorial workflow: saving creates a pull request, and publishing merges it into `main`, which triggers the Vercel rebuild. Entries can also be edited directly as Markdown files in `src/content/blog/`.

Comments use giscus (free, backed by GitHub Discussions). To enable them, turn on Discussions and install the [giscus app](https://github.com/apps/giscus) on this public repository, generate the config on [giscus.app](https://giscus.app/) and set `PUBLIC_GISCUS_CATEGORY` and `PUBLIC_GISCUS_CATEGORY_ID` in `.env.local` and in the Vercel project. Without those values the comments section is omitted.
