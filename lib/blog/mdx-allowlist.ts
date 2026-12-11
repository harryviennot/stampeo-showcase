import { POINTS_CARD_STYLE_VARIANTS } from "../../components/blog/mdx/points-card-style-variants";

/** Free text, a path on this site, or one of a fixed set of values. */
type AttributeRule = "text" | "path" | readonly string[];

/** The components a blog post may use, each with the string attributes it takes. */
const COMPONENTS = new Map<string, ReadonlyMap<string, AttributeRule>>([
  ["FAQItem", new Map<string, AttributeRule>([["question", "text"]])],
  ["StatBox", new Map<string, AttributeRule>([["value", "text"], ["label", "text"]])],
  ["CallToAction", new Map<string, AttributeRule>([["title", "text"], ["buttonText", "text"], ["href", "path"]])],
  ["Highlight", new Map()],
  ["InfoBox", new Map<string, AttributeRule>([["type", ["tip", "info", "warning"]], ["title", "text"]])],
  ["PointsCardStyles", new Map<string, AttributeRule>([["variant", Object.keys(POINTS_CARD_STYLE_VARIANTS)]])],
]);

/** One block comment between the braces, and nothing else. */
const COMMENT = /^\s*\/\*(?:(?!\*\/)[\s\S])*\*\/\s*$/;
/** A path on this site: not `//host`, and not `/\host`, which browsers read as a host. */
const PATH = /^\/(?![/\\])[^\s\\\u0000-\u001f]*$/;
const HTTPS = /^https:\/\/[^\s\\\u0000-\u001f]+$/i;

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
  identifier?: string;
  attributes?: MdxAttribute[];
  children?: MdxNode[];
  position?: { start: { line: number } };
}

/**
 * What in a post's MDX tree is not plain markdown plus the allowed components
 * with string attributes: an expression (except a comment), an import or export,
 * any other element, an attribute that is not a string literal of its kind, a
 * link that is neither a path nor https, and an image that is not a path.
 * `firstLine` is the file line the tree's first line sits on.
 */
export function allowlistProblems(tree: unknown, firstLine = 1): string[] {
  const problems: string[] = [];
  const root = tree as MdxNode;
  const report = (node: MdxNode, message: string) =>
    problems.push(`line ${firstLine + (node.position?.start.line ?? 1) - 1}: ${message}`);

  const imageReferences = new Set<string>();
  const collect = (node: MdxNode) => {
    if (node.type === "imageReference" && node.identifier) imageReferences.add(node.identifier);
    node.children?.forEach(collect);
  };
  collect(root);

  const checkLink = (node: MdxNode, url: string) => {
    if (!PATH.test(url) && !HTTPS.test(url)) report(node, `the link "${url}" is neither a path on this site nor https://`);
  };
  const checkImage = (node: MdxNode, url: string) => {
    if (!PATH.test(url)) report(node, `the image "${url}" must be a path on this site, not another site's file`);
  };

  const checkElement = (node: MdxNode) => {
    if (!node.name) return report(node, "a fragment <> is not allowed");
    const rules = COMPONENTS.get(node.name);
    if (!rules) return report(node, `the element <${node.name}> is not allowed`);

    for (const attribute of node.attributes ?? []) {
      const value = attribute.value;
      if (attribute.type !== "mdxJsxAttribute" || typeof value !== "string") {
        report(node, `<${node.name}> takes string attributes only (found ${attribute.name ?? "an expression"})`);
        continue;
      }
      const rule = rules.get(attribute.name ?? "");
      if (rule === undefined) report(node, `<${node.name}> does not take the attribute ${attribute.name}`);
      else if (rule === "path") {
        if (!PATH.test(value)) report(node, `<${node.name}> ${attribute.name} "${value}" must be a site path starting with /, not another address`);
      }
      else if (typeof rule !== "string" && !rule.includes(value)) {
        report(node, `<${node.name}> ${attribute.name} is "${value}", one of ${rule.join(", ")} is expected`);
      }
    }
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
        checkLink(node, node.url ?? "");
        break;
      case "image":
        checkImage(node, node.url ?? "");
        break;
      case "definition":
        (imageReferences.has(node.identifier ?? "") ? checkImage : checkLink)(node, node.url ?? "");
        break;
      case "mdxJsxFlowElement":
      case "mdxJsxTextElement":
        checkElement(node);
        break;
    }
    node.children?.forEach(visit);
  };

  visit(root);
  return problems;
}

/** A remark plugin: a post that breaks the allowlist does not compile. */
export function remarkMdxAllowlist() {
  return (tree: unknown) => {
    const problems = allowlistProblems(tree);
    if (problems.length > 0) throw new Error(`the post is outside the MDX allowlist:\n${problems.join("\n")}`);
  };
}
