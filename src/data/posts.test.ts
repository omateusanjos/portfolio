import { describe, it, expect } from "vitest";
import type { CollectionEntry } from "astro:content";
import {
  allTags,
  blogPath,
  isPublishedPost,
  postPath,
  postStructuredData,
  postsForLocale,
  postsWithTag,
  rssPath,
  searchPath,
  tagPath,
} from "./posts";

const post = (id: string, day: number, draft = false, tags: string[] = []) =>
  ({
    id,
    data: { pubDate: new Date(`2026-01-${day}`), draft, tags, title: id, description: id },
  }) as unknown as CollectionEntry<"blog">;

describe("data/posts", () => {
  it("filters by locale, hides drafts and sorts newest first", () => {
    const posts = [
      post("en/old", 1),
      post("pt-br/hello", 2),
      post("en/new", 3),
      post("en/draft", 4, true),
    ];

    expect(postsForLocale(posts, "en").map((item) => item.id)).toEqual(["en/new", "en/old"]);
    expect(postsForLocale(posts, "pt-br").map((item) => item.id)).toEqual(["pt-br/hello"]);
  });

  it("does not treat missing or draft translations as published pairs", () => {
    expect(isPublishedPost(undefined)).toBe(false);
    expect(isPublishedPost(post("pt-br/draft", 4, true))).toBe(false);
    expect(isPublishedPost(post("pt-br/live", 3))).toBe(true);
  });

  it("builds localized URLs", () => {
    expect(blogPath("en")).toBe("/blog/");
    expect(blogPath("pt-br")).toBe("/pt-br/blog/");
    expect(postPath("en", post("en/hello", 1))).toBe("/blog/hello/");
    expect(postPath("pt-br", post("pt-br/hello", 1))).toBe("/pt-br/blog/hello/");
    expect(searchPath("en")).toBe("/blog/search/");
    expect(tagPath("pt-br", "a b")).toBe("/pt-br/blog/tag/a%20b/");
    expect(rssPath("pt-br")).toBe("/pt-br/rss.xml");
  });

  it("collects and filters tags", () => {
    const posts = [
      post("en/one", 1, false, ["engineering", "writing"]),
      post("en/two", 2, false, ["engineering"]),
      post("pt-br/one", 3, false, ["engenharia"]),
    ];

    expect(allTags(posts, "en")).toEqual(["engineering", "writing"]);
    expect(postsWithTag(posts, "en", "engineering").map((item) => item.id)).toEqual(["en/two", "en/one"]);
  });

  it("builds BlogPosting structured data", () => {
    const item = postStructuredData({
      post: post("en/hello", 1),
      locale: "en",
      url: "https://example.com/blog/hello/",
      siteUrl: "https://example.com/",
      authorName: "Mateus Anjos",
    });

    expect(item["@type"]).toBe("BlogPosting");
    expect(item.headline).toBe("en/hello");
    expect(item.author).toEqual({
      "@type": "Person",
      "@id": "https://example.com/#person",
      name: "Mateus Anjos",
      url: "https://example.com/",
    });
  });
});
