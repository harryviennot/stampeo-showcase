import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import { sharedMdxOptions } from "@/lib/blog/mdx-options";

/**
 * Compile options of the comparison pages. `arrangeBody` rewrites a heading
 * into a `title={…}` attribute, so they keep attribute expressions (next-mdx-remote
 * still rejects eval, Function, process and friends). No allowlist: no bot
 * pull request can change one, because the content gate allows only content/blog/.
 */
export const comparisonMdxOptions: NonNullable<MDXRemoteProps["options"]> = { blockJS: false, mdxOptions: sharedMdxOptions };
