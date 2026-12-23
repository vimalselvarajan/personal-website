import type { ProjectFrontmatter } from "@/lib/content-schema";

export type ProjectGallery = Pick<
  ProjectFrontmatter,
  "slug" | "image" | "imageAlt" | "imageCaption" | "imageWidth" | "imageHeight" | "gallery"
>;

/** Limits what crosses into the client carousel to the fields it renders. */
export function getProjectGallery(project: ProjectFrontmatter): ProjectGallery {
  const { slug, image, imageAlt, imageCaption, imageWidth, imageHeight, gallery } = project;
  return { slug, image, imageAlt, imageCaption, imageWidth, imageHeight, gallery };
}
