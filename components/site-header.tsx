import Link from "next/link";
import { Container } from "@/components/container";
import { SiteNav } from "@/components/site-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="site-header print:hidden">
      <Container className="site-header-inner">
        <Link href="/" className="site-name" aria-label={`${siteConfig.name}, home`}>{siteConfig.name}</Link>
        <SiteNav />
        <ThemeToggle />
      </Container>
    </header>
  );
}
