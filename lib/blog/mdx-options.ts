import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { MDXRemoteProps } from "next-mdx-remote/rsc";

/**
 * Compile options shared by the blog MDX pipeline.
 *
 * Kept apart from mdx.ts so tests can assert on them without pulling the whole
 * component map (and the client components behind it) into the test runtime.
 */
export const blogMdxOptions: NonNullable<MDXRemoteProps["options"]> = {
  // A post is data, not code: next-mdx-remote drops every `{…}` expression
  // (comments included) and every attribute expression before compiling, and
  // imports and exports with them.
  blockJS: true,
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { behavior: "wrap" }]],
  },
};
