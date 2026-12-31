import type { CollectionEntry } from "astro:content";
import type { Locale } from "../i18n";

export type Post = CollectionEntry<"blog">;

export function isPublishedPost(post: Post | undefined): post is Post {
  return Boolean(post && !post.data.draft);
}

export function postsForLocale(posts: Post[], locale: Locale): Post[] {
  return posts
    .filter((post) => post.id.startsWith(`${locale}/`) && !post.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function postSlug(locale: Locale, post: Post): string {
  return post.id.slice(locale.length + 1);
}

export function blogPath(locale: Locale): string {
  return locale === "en" ? "/blog/" : "/pt-br/blog/";
}

export function postPath(locale: Locale, post: Post): string {
  return `${blogPath(locale)}${postSlug(locale, post)}/`;
}

export function tagPath(locale: Locale, tag: string): string {
  return `${blogPath(locale)}tag/${encodeURIComponent(tag)}/`;
}

export function searchPath(locale: Locale): string {
  return `${blogPath(locale)}search/`;
}

export function rssPath(locale: Locale): string {
  return locale === "en" ? "/rss.xml" : "/pt-br/rss.xml";
}

export function allTags(posts: Post[], locale: Locale): string[] {
  return [...new Set(postsForLocale(posts, locale).flatMap((post) => post.data.tags))].sort();
}

export function postsWithTag(posts: Post[], locale: Locale, tag: string): Post[] {
  return postsForLocale(posts, locale).filter((post) => post.data.tags.includes(tag));
}

export function postStructuredData({
  post,
  locale,
  url,
  siteUrl,
  authorName,
}: {
  post: Post;
  locale: Locale;
  url: string;
  siteUrl: string;
  authorName: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.data.title,
    description: post.data.description,
    datePublished: post.data.pubDate.toISOString(),
    mainEntityOfPage: url,
    author: { "@type": "Person", "@id": `${siteUrl}#person`, name: authorName, url: siteUrl },
    inLanguage: locale === "en" ? "en" : "pt-BR",
  };
}
