"use client";

import Link from "next/link";
import { FileText, FlaskConical, FolderKanban, House, UserRound, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import type { NavItem, NavItemId } from "@/config/site";
import { ExternalAnchor } from "@/components/external-link";
import { GlassSurface } from "@/components/ui/glass-surface";
import { isCurrentRoute } from "@/lib/routes";
import { cn } from "@/lib/utils";

const dockIcons: Record<NavItemId, LucideIcon> = {
  home: House,
  projects: FolderKanban,
  research: FlaskConical,
  about: UserRound,
  resume: FileText,
};

type MobileNavDockProps = { items: readonly NavItem[] };

export function MobileNavDock({ items }: MobileNavDockProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Mobile primary" className="mobile-nav-dock lg:hidden">
      <GlassSurface className="mobile-nav-dock-surface">
        {items.map((item) => {
          const Icon = dockIcons[item.id];
          const active = !item.external && isCurrentRoute(pathname, item.href);
          const className = cn(
            "mobile-nav-dock-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            active && "is-active",
          );
          const content = (
            <>
              <Icon aria-hidden="true" className="size-[1.15rem]" />
              <span>{item.label}</span>
            </>
          );

          return item.external ? (
            <ExternalAnchor key={item.id} href={item.href} className={className}>
              {content}
            </ExternalAnchor>
          ) : (
            <Link
              key={item.id}
              href={item.href}
              transitionTypes={["nav-root"]}
              aria-current={active ? "page" : undefined}
              aria-label={item.id === "resume" ? "Résumé navigation" : undefined}
              className={className}
            >
              {content}
            </Link>
          );
        })}
      </GlassSurface>
    </nav>
  );
}
