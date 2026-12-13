const OWN_HOST = "stampeo.app";

/** An absolute http(s) link to a site that is not stampeo.app or one of its subdomains. */
export function isOutsideLink(href: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const host = new URL(href).hostname.toLowerCase();
    return host !== OWN_HOST && !host.endsWith(`.${OWN_HOST}`);
  } catch {
    return true;
  }
}
