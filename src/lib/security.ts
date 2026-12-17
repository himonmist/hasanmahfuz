/**
 * URL allow-list used for every href/src rendered from data.
 * Only https, mailto, tel, same-page anchors and same-origin absolute paths are allowed.
 */
const SAFE_PROTOCOL = /^(https:\/\/|mailto:|tel:)/i;

export function isSafeUrl(raw: string): boolean {
  if (typeof raw !== "string") return false;
  // Browsers strip control chars/whitespace before resolving the scheme.
  // eslint-disable-next-line no-control-regex
  const url = raw.replace(/[\u0000-\u0020\u007f]/g, "");
  if (!url) return false;
  if (url.startsWith("#")) return /^#[\w-]*$/.test(url);
  if (url.startsWith("/")) return !url.startsWith("//") && !url.includes("\\");
  return SAFE_PROTOCOL.test(url);
}

export interface LinkProps {
  href: string;
  target?: "_blank";
  rel?: "noopener noreferrer";
}

export function linkProps(url: string): LinkProps {
  if (!isSafeUrl(url)) return { href: "#" };
  if (/^https:\/\//i.test(url)) return { href: url, target: "_blank", rel: "noopener noreferrer" };
  return { href: url };
}
