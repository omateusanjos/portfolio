import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { postsForLocale } from "../data/posts";
import { buildRss } from "../data/rss";
import ui from "../i18n/ui";

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("The site URL must be configured in astro.config.mjs");

  const t = ui.en;
  const body = buildRss({
    locale: "en",
    posts: postsForLocale(await getCollection("blog"), "en"),
    siteUrl: site.toString(),
    title: `${t.nav.blog} — ${t.meta.title}`,
    description: t.meta.description,
  });

  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
