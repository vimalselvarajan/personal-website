import type { Route } from "next";

export type NavItemId = "home" | "projects" | "research" | "about" | "resume";

type InternalNavItem = {
  id: NavItemId;
  label: string;
  href: Route;
  external: false;
};

type ExternalNavItem = {
  id: NavItemId;
  label: string;
  href: `https://${string}`;
  external: true;
};

export type NavItem = InternalNavItem | ExternalNavItem;

export const portfolioUrl = "https://vimalselvarajan.github.io/personal-website";
export const productionBasePath = new URL(portfolioUrl).pathname.replace(/\/$/, "");

const emailAddress = "vimalselvarajan@gmail.com";

export const siteConfig = {
  name: "Vimal Selvarajan",
  initials: "VS",
  role: "Computer Science Student & Undergraduate Researcher",
  introduction:
    "A UC Riverside researcher working across microarchitecture simulation, secure processing-in-memory systems, computational genomics, and hardware-control software.",
  bio: "I am a computer science student and undergraduate researcher at the University of California, Riverside. My work spans microarchitecture simulation, secure processing-in-memory systems, computational genomics, embedded hardware, and test automation.",
  email: emailAddress,
  links: {
    github: "https://github.com/vimalselvarajan",
    linkedin: "https://www.linkedin.com/in/vimal-selvarajan/",
    email: `mailto:${emailAddress}`,
    resume: "/resume",
    site: `${portfolioUrl}/`,
  },
  metadata: {
    title: "Vimal Selvarajan — Research & Engineering Portfolio",
    description:
      "Vimal Selvarajan's work in computer architecture, secure systems, computational genomics, embedded hardware, and software engineering at UC Riverside.",
    baseUrl: portfolioUrl,
  },
  nav: [
    { id: "home", label: "Home", href: "/", external: false },
    { id: "projects", label: "Projects", href: "/projects", external: false },
    { id: "research", label: "Research", href: "/research", external: false },
    { id: "resume", label: "Résumé", href: "/resume", external: false },
  ] satisfies NavItem[],
  footerNav: [
    { id: "home", label: "Home", href: "/", external: false },
    { id: "projects", label: "Projects", href: "/projects", external: false },
    { id: "research", label: "Research", href: "/research", external: false },
    { id: "about", label: "About", href: "/about", external: false },
    { id: "resume", label: "Résumé", href: "/resume", external: false },
  ] satisfies NavItem[],
} as const;

type NavigationVisibilityOptions = { includeProjectsOnResume?: boolean };

export function visibleNavigationItems<T extends NavItem>(
  items: readonly T[],
  pathname: string,
  { includeProjectsOnResume = false }: NavigationVisibilityOptions = {},
) {
  const normalizedPathname = pathname.replace(/\/$/, "");
  const hidesProjects = (!includeProjectsOnResume && normalizedPathname === "/resume") || normalizedPathname.startsWith("/research/");
  return hidesProjects ? items.filter((item) => item.id !== "projects") : items;
}

export function absoluteUrl(path = "") {
  return `${siteConfig.metadata.baseUrl}${path}`;
}

export function canonicalUrl<T extends string>(path: Route<T>) {
  return absoluteUrl(path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`);
}

export function assetUrl(path: string) {
  if (!path.startsWith("/")) throw new Error(`Asset paths must start with "/": ${path}`);
  const basePath = process.env.NODE_ENV === "production" ? productionBasePath : "";
  return `${basePath}${path}`;
}
