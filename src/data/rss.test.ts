import { describe, it, expect } from "vitest";
import type { CollectionEntry } from "astro:content";
import { buildRss } from "./rss";

const post = (title: string, description: string) =>
  ({
    id: "en/hello",
    data: { title, description, pubDate: new Date("2026-01-01T00:00:00Z"), tags: [], draft: false },
  }) as unknown as CollectionEntry<"blog">;

describe("data/rss", () => {
  it("builds a feed with absolute links and escaped text", () => {
    const feed = buildRss({
      locale: "en",
      posts: [post("A & B <draft>", 'He said "hi"')],
      siteUrl: "https://example.com/",
      title: "Blog",
      description: "Notes",
    });

    expect(feed).toContain("<language>en-US</language>");
    expect(feed).toContain("https://example.com/blog/hello/");
    expect(feed).toContain("A &amp; B &lt;draft&gt;");
    expect(feed).toContain("He said &quot;hi&quot;");
    expect(feed).toContain("<pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>");
  });

  it("uses the Portuguese language tag", () => {
    const feed = buildRss({ locale: "pt-br", posts: [], siteUrl: "https://example.com/", title: "Blog", description: "" });
    expect(feed).toContain("<language>pt-BR</language>");
  });
});
