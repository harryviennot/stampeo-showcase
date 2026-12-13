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

interface Position {
  start: { line: number; offset?: number };
  end?: { offset?: number };
}
interface MdxAttribute {
  type: string;
  name?: string;
  value?: unknown;
  position?: Position;
}
interface MdxNode {
  type: string;
  name?: string | null;
  value?: unknown;
  url?: string;
  identifier?: string;
  attributes?: MdxAttribute[];
  children?: MdxNode[];
  position?: Position;
}

/**
 * What in a post's MDX tree is not plain markdown plus the allowed components
 * with string attributes: an expression (except a comment), an import or export,
 * any other element, an attribute that is not a string literal of its kind, a
 * link that is neither a path nor https, and an image that is not a path.
 * A destination or href written with a character reference or a backslash
 * escape (`https&#58;//…`) is refused too: it must read the same in the source
 * as in the tree. `source` is the text the tree was parsed from, and `firstLine`
 * the file line its first line sits on.
 */
export function allowlistProblems(tree: unknown, source: string, firstLine = 1): string[] {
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

  const sourceOf = (node: { position?: Position }) => {
    const { start, end } = node.position ?? { start: {} as { offset?: number } };
    return start.offset === undefined || end?.offset === undefined ? undefined : source.slice(start.offset, end.offset);
  };
  /** The destination as written: after the label of a link or image, or after `[label]:` of a definition. */
  const destinationAsWritten = (node: MdxNode) => {
    const text = sourceOf(node);
    if (text === undefined) return undefined;
    const rest = node.type === "definition" ? text.slice(text.indexOf("]:") + 2) : text.slice(text.lastIndexOf("](") + 2, -1);
    const trimmed = rest.trim();
    return trimmed.startsWith("<") ? trimmed.slice(1, trimmed.indexOf(">")) : trimmed.split(/\s/)[0];
  };
  const checkWritten = (node: MdxNode, url: string) => {
    if (destinationAsWritten(node) !== url) {
      report(node, `the address "${url}" is written with a character reference or an escape: write it out`);
    }
  };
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
        const written = sourceOf(attribute)?.replace(/^[^=]*=\s*/, "").replace(/^(["'])([\s\S]*)\1$/, "$2");
        if (written !== value) report(node, `<${node.name}> ${attribute.name} is written with a character reference: write it out`);
      } else if (typeof rule !== "string" && !rule.includes(value)) {
        report(node, `<${node.name}> ${attribute.name} is "${value}", one of ${rule.join(", ")} is expected`);
      }
    }
  };

  /** A bare URL or `www.` address in the text (GFM): it has no `](` and is its own source. */
  const isAutolinkLiteral = (node: MdxNode) => !sourceOf(node)?.includes("](");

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
        if (!isAutolinkLiteral(node)) checkWritten(node, node.url ?? "");
        break;
      case "image":
        checkImage(node, node.url ?? "");
        checkWritten(node, node.url ?? "");
        break;
      case "definition":
        (imageReferences.has(node.identifier ?? "") ? checkImage : checkLink)(node, node.url ?? "");
        checkWritten(node, node.url ?? "");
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
  return (tree: unknown, file: { value: unknown }) => {
    const problems = allowlistProblems(tree, String(file.value));
    if (problems.length > 0) throw new Error(`the post is outside the MDX allowlist:\n${problems.join("\n")}`);
  };
}
