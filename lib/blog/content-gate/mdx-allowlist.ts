import { createProcessor } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";

/** The components a bot's post may use, each with the string attributes it takes. */
const COMPONENTS: Record<string, readonly string[]> = {
  FAQItem: ["question"],
  StatBox: ["value", "label"],
  CallToAction: ["title", "buttonText", "href", "trackAs"],
  Highlight: [],
  InfoBox: ["type", "title"],
  PointsCardStyles: ["variant"],
};

/** One block comment between the braces, and nothing else. */
const COMMENT = /^\s*\/\*(?:(?!\*\/)[\s\S])*\*\/\s*$/;
/** A path on this site (not `//host`, not `/\host`, which browsers read as a host) or an https URL. */
const SAFE_URL = /^(?:\/(?![/\\])|https:\/\/)[^\s\\\u0000-\u001f]*$/i;

interface MdxAttribute {
  type: string;
  name?: string;
  value?: unknown;
}
interface MdxNode {
  type: string;
  name?: string | null;
  value?: unknown;
  url?: string;
  attributes?: MdxAttribute[];
  children?: MdxNode[];
  position?: { start: { line: number } };
}

const processor = createProcessor({ remarkPlugins: [remarkGfm] });

/**
 * What in a post's body is not plain markdown plus the allowed components with
 * string attributes: an expression (except a comment), an import or export, any
 * other element, an attribute that is not a string literal, and a link that is
 * neither a path nor https. `firstLine` is the file line the body starts on.
 */
export function mdxProblems(body: string, firstLine = 1): string[] {
  let tree: MdxNode;
  try {
    tree = processor.parse(body) as unknown as MdxNode;
  } catch (error) {
    return [`the MDX does not parse: ${(error as Error).message.split("\n")[0]}`];
  }

  const problems: string[] = [];
  const report = (node: MdxNode, message: string) =>
    problems.push(`line ${firstLine + (node.position?.start.line ?? 1) - 1}: ${message}`);
  const checkUrl = (node: MdxNode, url: string) => {
    if (!SAFE_URL.test(url)) report(node, `the link "${url}" is neither a path on this site nor https://`);
  };

  const visit = (node: MdxNode) => {
    switch (node.type) {
      case "mdxjsEsm":
        report(node, "an import or export is not allowed");
        break;
      case "mdxFlowExpression":
      case "mdxTextExpression":
        if (!COMMENT.test(String(node.value))) report(node, "an expression {…} is not allowed, only {/* comments */}");
        break;
      case "html":
        report(node, "raw HTML is not allowed");
        break;
      case "link":
      case "image":
      case "definition":
        checkUrl(node, node.url ?? "");
        break;
      case "mdxJsxFlowElement":
      case "mdxJsxTextElement":
        checkElement(node);
        break;
    }
    node.children?.forEach(visit);
  };

  const checkElement = (node: MdxNode) => {
    const allowed = node.name ? COMPONENTS[node.name] : undefined;
    if (!node.name) return report(node, "a fragment <> is not allowed");
    if (!allowed) return report(node, `the element <${node.name}> is not allowed`);

    for (const attribute of node.attributes ?? []) {
      if (attribute.type !== "mdxJsxAttribute" || typeof attribute.value !== "string") {
        report(node, `<${node.name}> takes string attributes only (found ${attribute.name ?? "an expression"})`);
      } else if (!allowed.includes(attribute.name ?? "")) {
        report(node, `<${node.name}> does not take the attribute ${attribute.name}`);
      } else if (attribute.name === "href") {
        checkUrl(node, attribute.value);
      }
    }
  };

  visit(tree);
  return problems;
}
