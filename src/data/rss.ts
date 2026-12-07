import type { Locale } from "../i18n";
import { postPath, type Post } from "./posts";

const escapeXml = (value: string): string =>
  value.replace(
    /[<>&"']/g,
    (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char] ?? char,
  );

export function buildRss({
  locale,
  posts,
  siteUrl,
  title,
  description,
}: {
  locale: Locale;
  posts: Post[];
  siteUrl: string;
  title: string;
  description: string;
}): string {
  const items = posts
    .map((post) => {
      const url = new URL(postPath(locale, post), siteUrl).href;
      return `    <item>\n      <title>${escapeXml(post.data.title)}</title>\n      <link>${url}</link>\n      <guid isPermaLink="true">${url}</guid>\n      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>\n      <description>${escapeXml(post.data.description)}</description>\n    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${siteUrl}</link>
    <description>${escapeXml(description)}</description>
    <language>${locale === "en" ? "en-US" : "pt-BR"}</language>
${items}
  </channel>
</rss>
`;
}
