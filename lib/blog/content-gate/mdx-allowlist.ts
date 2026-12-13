import { createProcessor } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { allowlistProblems } from "../mdx-allowlist";

const processor = createProcessor({ remarkPlugins: [remarkGfm] });

/** What in a post's body breaks the MDX allowlist (the one `blogMdxOptions` also enforces when the post compiles). `firstLine`: the file line the body starts on. */
export function mdxProblems(body: string, firstLine = 1): string[] {
  try {
    return allowlistProblems(processor.parse(body), body, firstLine);
  } catch (error) {
    return [`the MDX does not parse: ${(error as Error).message.split("\n")[0]}`];
  }
}
