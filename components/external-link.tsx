import type { AnchorHTMLAttributes } from "react";
import { assertSafeExternalHref } from "@/lib/links";

export type ExternalAnchorProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "rel" | "target"
> & { href: string };

export function ExternalAnchor({ children, href, ...props }: ExternalAnchorProps) {
  assertSafeExternalHref(href);

  return (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
