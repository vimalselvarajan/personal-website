import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/app/globals.css";
import { absoluteUrl, siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";
import { createPageMetadata } from "@/lib/metadata";
import { validateSiteRouteReferences } from "@/lib/site-routes";

validateSiteRouteReferences();

// Subset of Atkinson Hyperlegible Next: ASCII, common accented letters and punctuation, weights 400 to 650.
// Characters or weights outside that range need a new subset.
const atkinson = localFont({
  src: "./fonts/atkinson-hyperlegible-next-subset.woff2",
  weight: "400 650",
  display: "swap",
  variable: "--font-atkinson",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.metadata.baseUrl),
  ...createPageMetadata({
    path: "/",
    title: siteConfig.metadata.title,
    description: siteConfig.metadata.description,
  }),
  title: { default: siteConfig.metadata.title, template: `%s — ${siteConfig.name}` },
  icons: { icon: absoluteUrl("/assets/icons/site-icon.svg") },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#151515" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={atkinson.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <a href="#main-content" className="skip-link print:hidden">Skip to content</a>
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
