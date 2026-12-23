"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { isCurrentRoute } from "@/lib/routes";

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="site-nav">
      {siteConfig.nav.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={isCurrentRoute(pathname, href) ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
