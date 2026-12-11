import { describe, expect, it } from "bun:test";
import { mdxProblems } from "./mdx-allowlist";

describe("mdxProblems", () => {
  it.each([
    ["plain markdown", "# A title\n\nSome *text*, a list:\n\n- one\n- two\n"],
    ["a table", "| a | b |\n|---|---|\n| 1 | 2 |\n"],
    ["a relative link and an https link, and a relative image", "[a](/en/blog/post) and [b](https://example.org/x?y=1) and ![c](/img/c.png)\n"],
    ["a raw ampersand in a query string, which is no entity", "[x](https://example.org/a?b=1&c=2)\n"],
    ["a title that holds an entity", '[x](https://example.org/a "Tom &amp; Jerry")\n'],
    ["a destination in angle brackets", "[x](<https://example.org/a>)\n"],
    ["a destination with balanced parentheses", "[x](https://en.wikipedia.org/wiki/Foo_(bar))\n"],
    ["a reference link to an https URL, and a reference image to a path", "[a][1] ![b][2]\n\n[1]: https://example.org\n[2]: /img/b.png\n"],
    ["a comment", "Text {/* TODO: link the cost post */} more.\n\n{/* another */}\n"],
    ["a component with string attributes", '<InfoBox type="tip" title="A tip">\nBody\n</InfoBox>\n'],
    ["every allowed component", [
      '<FAQItem question="Q?">\nA.\n</FAQItem>',
      '<StatBox value="34%" label="finished the card" />',
      '<CallToAction title="Try it" buttonText="Start" href="/onboarding" />',
      '<CallToAction title="See plans" buttonText="Pricing" href="/en/pricing" />',
      '<InfoBox type="warning" title="Careful">Body</InfoBox>',
      "<Highlight>Key point</Highlight>",
      '<PointsCardStyles variant="balance-styles-en" />',
    ].join("\n\n") + "\n"],
    ["a component inside a component", '<FAQItem question="Q?">\nSee <Highlight>this</Highlight> and [a post](/en/blog/x).\n</FAQItem>\n'],
  ])("lets %s through", (_case, body) => {
    expect(mdxProblems(body)).toEqual([]);
  });

  it.each([
    ["a raw HTML element", '<iframe src="https://example.org"></iframe>\n', "<iframe>"],
    ["a script element", "<script>alert(1)</script>\n", "<script>"],
    ["a lowercase element around markdown", "<div>\n\ntext\n\n</div>\n", "<div>"],
    ["a fragment", "<>text</>\n", "fragment"],
    ["a component that is not allowed", '<ImageWithCaption src="/a.png" />\n', "<ImageWithCaption>"],
    ["a dynamic import", '{import("node:child_process")}\n', "expression"],
    ["an expression in the text", "Sum: {1 + 1}\n", "expression"],
    ["code hidden after a comment", "{/* a */ alert(1) /* b */}\n", "expression"],
    ["an import", 'import x from "node:fs"\n\nText\n', "import or export"],
    ["an export", "export const x = 1\n\nText\n", "import or export"],
    ["an attribute expression", '<InfoBox type="tip" title={"a"}>x</InfoBox>\n', "string"],
    ["a spread attribute", "<InfoBox {...props}>x</InfoBox>\n", "string"],
    ["a bare attribute", "<InfoBox collapsed>x</InfoBox>\n", "string"],
    ["an attribute the component does not take", '<InfoBox onClick="x">y</InfoBox>\n', "onClick"],
    ["an object prop on PointsCardStyles", '<PointsCardStyles items={[{ style: "big_point" }]} />\n', "string"],
    ["a javascript: link", "[a](javascript:alert(1))\n", "javascript:"],
    ["a javascript: link spelled with an entity", "[a](java&#115;cript:alert(1))\n", "javascript:"],
    ["a data: link", "[a](data:text/html,x)\n", "data:"],
    ["an http link", "[a](http://example.org)\n", "http://"],
    ["a mailto link", "[a](mailto:x@example.org)\n", "mailto:"],
    ["a protocol-relative link", "[a](//example.org)\n", "//example.org"],
    ["a backslash link", "[a](/\\example.org)\n", "example.org"],
    ["an anchor-only link", "[a](#top)\n", "#top"],
    ["a javascript: image", "![a](javascript:alert(1))\n", "javascript:"],
    ["an https image", "![a](https://example.org/a.png)\n", "image"],
    ["an https image by reference", "![a][1]\n\n[1]: https://example.org/a.png\n", "image"],
    ["an element named like an Object method", "<constructor />\n", "<constructor>"],
    ["an element named toString", "<toString>x</toString>\n", "<toString>"],
    ["an InfoBox type that is not one of its three", '<InfoBox type="danger">x</InfoBox>\n', "danger"],
    ["a PointsCardStyles variant that does not exist", '<PointsCardStyles variant="nope" />\n', "nope"],
    ["a PointsCardStyles variant that names an Object property", '<PointsCardStyles variant="constructor" />\n', "constructor"],
    ["the trackAs attribute", '<CallToAction title="a" buttonText="b" trackAs="blog_cta" />\n', "trackAs"],
    ["a javascript: reference", "[a][1]\n\n[1]: javascript:alert(1)\n", "javascript:"],
    ["an https href on a CallToAction, even to a look-alike host", '<CallToAction title="a" buttonText="b" href="https://stampeo-signup.com./start" />\n', "site path"],
    ["an https href on a CallToAction to another site", '<CallToAction title="a" buttonText="b" href="https://evil.example/x" />\n', "site path"],
    ["an https href on a CallToAction to this site", '<CallToAction title="a" buttonText="b" href="https://stampeo.app/en/pricing" />\n', "site path"],
    ["a protocol-relative href on a CallToAction", '<CallToAction title="a" buttonText="b" href="//x" />\n', "site path"],
    ["a backslash href on a CallToAction", '<CallToAction title="a" buttonText="b" href="/\\x" />\n', "site path"],
    ["a link destination written with a character reference", "[x](https&#58;//evil.example)\n", "written"],
    ["a link destination written with a backslash escape", "[x](https\\://evil.example)\n", "written"],
    ["a link destination with an entity for an ampersand", "[x](https://example.org/a?b=1&amp;c=2)\n", "written"],
    ["a definition whose destination starts with a character reference", "[1]: &#104;ttps://evil.example\n", "written"],
    ["an image path written with a character reference", "![a](/img/a&#46;png)\n", "written"],
    ["a CallToAction href written with a character reference", '<CallToAction title="a" buttonText="b" href="&#47;onboarding" />\n', "written"],
    ["a javascript: href on a component", '<CallToAction title="a" buttonText="b" href="javascript:alert(1)" />\n', "javascript:"],
    ["an element nested in an allowed component", '<FAQItem question="Q?"><iframe /></FAQItem>\n', "<iframe>"],
    ["an HTML comment", "<!-- hidden -->\n", "parse"],
    ["an unclosed component", '<InfoBox type="tip">text\n', "parse"],
  ])("refuses %s", (_case, body, mention) => {
    const problems = mdxProblems(body);

    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join("\n")).toContain(mention);
  });

  it("numbers the line of a problem from the line the body starts on", () => {
    expect(mdxProblems("Fine.\n\n<iframe />\n", 10)).toEqual([expect.stringContaining("line 12")]);
  });
});
