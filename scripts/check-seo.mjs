import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

async function htmlFiles(directory = "dist") {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : entry.name === "index.html" ? [path] : [];
  }))).flat();
}

const robots = await readFile("dist/robots.txt", "utf8");
const sitemapUrl = robots.match(/^Sitemap:\s*(\S+)/m)?.[1];
assert.ok(sitemapUrl, "robots.txt must announce the sitemap");
const origin = new URL(sitemapUrl).origin;
assert.equal(new URL(sitemapUrl).pathname, "/sitemap.xml");

const pages = new Map();
for (const file of await htmlFiles()) {
  const content = await readFile(file, "utf8");
  const canonical = content.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) continue; // e.g. the CMS's standalone admin shell

  const relativeDir = relative("dist", join(file, ".."));
  const route = !relativeDir ? "/" : `/${relativeDir.split(sep).join("/")}/`;
  assert.equal(canonical, new URL(route, `${origin}/`).href, `canonical must be absolute and self-referencing: ${file}`);
  pages.set(canonical, { route, content });
}

const alternates = (content) => [...content.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  .map(([, language, href]) => [language, href]);
const isArticlePath = (route) => /^\/(?:pt-br\/)?blog\/(?!search\/|tag\/)[^/]+\/$/.test(route);

for (const [canonical, { route, content }] of pages) {
  const links = alternates(content);
  const noindex = /<meta name="robots" content="noindex(?:,|")/.test(content);
  if (noindex) assert.equal(links.length, 0, `${route} is noindex and must not emit hreflang`);

  if (links.length) {
    assert.deepEqual(links.map(([language]) => language).sort(), ["en", "pt-BR", "x-default"]);
    const alternateMap = new Map(links);
    const lang = content.match(/<html lang="([^"]+)"/)?.[1];
    assert.ok(lang === "en" || lang === "pt-BR", `unexpected language for ${route}`);
    assert.equal(alternateMap.get(lang), canonical, `${route} must include its hreflang self`);
    assert.equal(alternateMap.get("x-default"), alternateMap.get("en"), `${route} x-default must point to English`);
    for (const language of ["en", "pt-BR"]) {
      const target = pages.get(alternateMap.get(language));
      assert.ok(target, `${route} hreflang ${language} must point to a generated page`);
      assert.equal(new Map(alternates(target.content)).get(lang), canonical, `${route} hreflang must be reciprocal`);
    }
  }

  const isHome = route === "/" || route === "/pt-br/";
  const isArticle = isArticlePath(route);
  if (isHome || route === "/blog/" || route === "/pt-br/blog/") {
    assert.equal(links.length, 3, `${route} must expose its fixed locale pair`);
  }
  if (isArticle) {
    const counterpart = route.startsWith("/pt-br/") ? route.slice("/pt-br".length) : `/pt-br${route}`;
    assert.equal(links.length, [...pages.values()].some((page) => page.route === counterpart) ? 3 : 0,
      `${route} must expose hreflang only when its published counterpart exists`);
  }
  const jsonLd = content.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
  if (isHome) assert.match(jsonLd ?? "", /"@type":"ProfilePage"/);
  else assert.doesNotMatch(jsonLd ?? "", /"@type":"ProfilePage"/);
  if (isArticle) {
    assert.match(content, /<meta property="og:type" content="article"/, `${route} must use og:type article`);
    assert.match(jsonLd ?? "", /"@type":"BlogPosting"/, `${route} must emit BlogPosting JSON-LD`);
    assert.match(jsonLd ?? "", /"@id":".*#person"/, `${route} author must use the shared Person identity`);
    assert.doesNotMatch(jsonLd ?? "", /</, `${route} JSON-LD must escape '<' inside script text`);
  }
}

for (const route of ["/", "/pt-br/", "/blog/", "/pt-br/blog/"]) {
  assert.ok([...pages.values()].some((page) => page.route === route), `required page missing: ${route}`);
}

const header = pages.get(new URL("/blog/", `${origin}/`).href)?.content ?? "";
const avatarSrcset = header.match(/<img[^>]+srcset="([^"]+)"/)?.[1];
assert.match(avatarSrcset ?? "", / 1x, .* 2x/);
for (const [, path] of avatarSrcset.matchAll(/(\/_astro\/[^ ]+) (?:1x|2x)/g)) {
  assert.ok((await stat(join("dist", path.slice(1)))).size <= 20_000, "avatar variants must stay under 20 KB");
}
assert.ok((await stat("dist/favicon.png")).size <= 20_000, "favicon must stay under 20 KB");

const sitemap = await readFile("dist/sitemap.xml", "utf8");
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
const expected = [...pages]
  .filter(([, { route }]) => {
    if (/^\/(?:pt-br\/)?blog\/(?:search|tag)(?:\/|$)/.test(route)) return false;
    if (isArticlePath(route)) return true;
    return ["/", "/pt-br/", "/blog/", "/pt-br/blog/"].includes(route);
  })
  .map(([canonical]) => canonical)
  .sort();
assert.deepEqual(locations.sort(), expected, "sitemap must contain only homes, blog indexes, and generated published articles");
for (const url of locations) assert.ok(pages.has(url), `sitemap URL must have generated HTML: ${url}`);
