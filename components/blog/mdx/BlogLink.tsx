import type { ComponentProps } from "react";
import { ContactLink } from "@/components/ui/ContactLink";
import { TrackedAnchor } from "@/components/ui/TrackedAnchor";
import type { CTALocation } from "@/lib/analytics";
import { isOutsideLink } from "@/lib/blog/outside-link";
import { blogLinkLocation, isDirectContactHref } from "@/lib/cta/taxonomy";

/**
 * A markdown link in a blog post. A link to the signup or contact page, or to
 * an email, phone or WhatsApp app, reports its click; every other link renders
 * as written, except that a blog post's link to another site is marked
 * `nofollow ugc noopener` (`target` stays as the post wrote it).
 */
export function BlogLink({
  href,
  trackAs: signupAs = "blog_link",
  nofollowOutside = true,
  ...props
}: ComponentProps<"a"> & {
  /** Where a link to the signup page is reported from, for pages that reuse this link. */
  trackAs?: Extract<CTALocation, "blog_link" | "comparison_link">;
  /** Mark links to other sites `nofollow ugc noopener`. The blog's posts do; the comparison pages turn it off. */
  nofollowOutside?: boolean;
}) {
  if (href !== undefined && isDirectContactHref(href)) {
    return <ContactLink {...props} href={href} />;
  }
  const found = href === undefined ? null : blogLinkLocation(href);
  if (href === undefined || found === null) {
    const rel = nofollowOutside && href !== undefined && isOutsideLink(href) ? "nofollow ugc noopener" : props.rel;
    return <a {...props} href={href} rel={rel} />;
  }
  return <TrackedAnchor {...props} href={href} trackAs={found === "blog_link" ? signupAs : found} />;
}
