import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer id="site-footer" className="site-footer print:hidden">
      <Container className="site-footer-inner">
        <p>© {new Date().getFullYear()} {siteConfig.name}</p>
        <nav aria-label="Contact and social links" className="link-row">
          <a href={siteConfig.links.email}>Email</a>
          <ExternalAnchor href={siteConfig.links.github}>GitHub</ExternalAnchor>
          <ExternalAnchor href={siteConfig.links.linkedin}>LinkedIn</ExternalAnchor>
        </nav>
      </Container>
    </footer>
  );
}
