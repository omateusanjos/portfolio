import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { allTags, blogPath, postPath, postsForLocale, rssPath, searchPath, tagPath } from "../data/posts";
import { locales } from "../i18n";

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("The site URL must be configured in astro.config.mjs");

  const baseUrl = site.toString().replace(/\/$/, "");
  const posts = await getCollection("blog");
  const paths = [
    "/",
    "/pt-br/",
    ...locales.flatMap((locale) => [
      blogPath(locale),
      searchPath(locale),
      rssPath(locale),
      ...allTags(posts, locale).map((tag) => tagPath(locale, tag)),
      ...postsForLocale(posts, locale).map((post) => postPath(locale, post)),
    ]),
  ];
  const urls = paths.map((path) => `  <url>\n    <loc>${baseUrl}${path}</loc>\n  </url>`).join("\n");

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(content, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
