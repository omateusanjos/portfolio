import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { postsForLocale } from "../../data/posts";
import { buildRss } from "../../data/rss";
import ui from "../../i18n/ui";

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("The site URL must be configured in astro.config.mjs");

  const t = ui["pt-br"];
  const body = buildRss({
    locale: "pt-br",
    posts: postsForLocale(await getCollection("blog"), "pt-br"),
    siteUrl: site.toString(),
    title: `${t.nav.blog} — ${t.meta.title}`,
    description: t.meta.description,
  });

  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
