import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { MDXRemoteProps } from "next-mdx-remote/rsc";

const mdxOptions = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { behavior: "wrap" }]],
} satisfies NonNullable<MDXRemoteProps["options"]>["mdxOptions"];

/**
 * Compile options of the blog, kept apart from mdx.ts so tests can assert on
 * them without pulling the whole component map into the test runtime.
 *
 * A post is data, not code: next-mdx-remote drops every `{…}` expression
 * (comments included), attribute expression, import and export before compiling.
 */
export const blogMdxOptions: NonNullable<MDXRemoteProps["options"]> = { blockJS: true, mdxOptions };

/**
 * Comparison pages are written by the team and pass expressions to their
 * components, so they keep attribute expressions (next-mdx-remote still
 * rejects eval, Function, process and friends). No bot pull request can change
 * one: the content gate allows only files under content/blog/.
 */
export const comparisonMdxOptions: NonNullable<MDXRemoteProps["options"]> = { blockJS: false, mdxOptions };
