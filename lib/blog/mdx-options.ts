import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import { remarkMdxAllowlist } from "./mdx-allowlist";

/** The plugins the blog and the comparison pages share. */
export const sharedMdxOptions = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { behavior: "wrap" }]],
} satisfies NonNullable<MDXRemoteProps["options"]>["mdxOptions"];

/**
 * Compile options of the blog, kept apart from mdx.ts so tests can assert on
 * them without pulling the whole component map into the test runtime.
 *
 * A post is data, not code: the allowlist plugin throws on any element,
 * attribute, expression, import or URL the content gate refuses, and
 * next-mdx-remote drops what is left of them (`blockJS`) in case one gets by.
 */
export const blogMdxOptions: NonNullable<MDXRemoteProps["options"]> = {
  blockJS: true,
  mdxOptions: { ...sharedMdxOptions, remarkPlugins: [...sharedMdxOptions.remarkPlugins, remarkMdxAllowlist] },
};
