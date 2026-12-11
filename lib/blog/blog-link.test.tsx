import { describe, expect, test } from "bun:test";
import type { ComponentProps, ComponentType } from "react";
import { mdxComponents } from "@/components/blog/mdx";
import { getPostBySlug } from "./index";
import { compileBlogMDX } from "./mdx";
import { compileComparisonMDX } from "../compare/page/mdx";
import { renderEn } from "../testing/render-en";

/** The `a` a blog post's markdown links render through. */
const PostLink = mdxComponents.a as ComponentType<ComponentProps<"a">>;
const rel = (html: string) => html.match(/rel="([^"]*)"/)?.[1];

describe("a link in a blog post", () => {
  test.each([
    ["an https link to another site", "https://example.org/study"],
    ["an http link to another site", "http://example.org/study"],
    ["a link to a site whose name only ends like ours", "https://notstampeo.app/x"],
    ["a link to another site that mentions ours in its path", "https://example.org/stampeo.app"],
  ])("gets rel=\"nofollow ugc noopener\" for %s", (_case, href) => {
    expect(rel(renderEn(<PostLink href={href}>a source</PostLink>))).toBe("nofollow ugc noopener");
  });

  test.each([
    ["a path on the site", "/en/blog/digital-stamp-card"],
    ["a page on stampeo.app", "https://stampeo.app/en/pricing"],
    ["a page on a subdomain of stampeo.app", "https://app.stampeo.app/login"],
    ["an anchor", "#faq"],
  ])("renders %s without a rel", (_case, href) => {
    expect(rel(renderEn(<PostLink href={href}>a page</PostLink>))).toBeUndefined();
  });

  test("leaves target as the post wrote it", () => {
    expect(renderEn(<PostLink href="https://example.org/study">a source</PostLink>)).not.toContain("target=");
  });

  test("the comparison pages, which turn it off, keep their links to other sites as written", async () => {
    const view = { page: { market: "us", content: "A [source](https://example.org/source) link." }, competitor: { name: "Acme" }, stampeo: {} };
    const { verdict } = await compileComparisonMDX(view as never);
    const html = renderEn(verdict);

    expect(html).toContain('href="https://example.org/source"');
    expect(rel(html)).toBeUndefined();
  });

  test("a live post's outside link reaches the HTML with the rel", async () => {
    const post = getPostBySlug("points-loyalty-card-wallet", "en");
    const html = renderEn(await compileBlogMDX(post?.content ?? ""));
    const outside = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>/g)].filter(([, href]) => !new URL(href).hostname.endsWith("stampeo.app"));

    expect(outside.length).toBeGreaterThan(0);
    for (const [tag] of outside) expect(tag).toContain('rel="nofollow ugc noopener"');
  });
});
