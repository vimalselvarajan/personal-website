import { describe, expect, it } from "vitest";
import {
  getResearchImageVariantPath,
  getResearchImageVariantWidths,
} from "@/lib/research-image-variants";

describe("research image variants", () => {
  it("builds a candidate set that covers the rendered research poster width", () => {
    expect(getResearchImageVariantWidths(2500)).toEqual([384, 640, 736, 960, 1088, 1184, 1408, 2500]);
    expect(getResearchImageVariantWidths(1280)).toEqual([384, 640, 736, 960, 1088, 1184, 1280]);
    expect(getResearchImageVariantWidths(960)).toEqual([384, 640, 736, 960]);
    expect(getResearchImageVariantWidths(384)).toEqual([384]);
  });

  it("derives stable, base-path-independent research asset paths", () => {
    expect(getResearchImageVariantPath("optimal-read-selection", 1088))
      .toBe("/assets/images/research/responsive/optimal-read-selection-1088.webp");
    expect(getResearchImageVariantPath("optimal-read-selection", 640, "avif"))
      .toBe("/assets/images/research/responsive/optimal-read-selection-640.avif");
  });

  it.each([0, -1, 1.5])("rejects invalid source dimensions: %s", (width) => {
    expect(() => getResearchImageVariantWidths(width)).toThrow(/positive integer/);
  });

  it("rejects unsafe slugs and invalid candidate widths", () => {
    expect(() => getResearchImageVariantPath("../escape", 1280)).toThrow(/lowercase kebab-case/);
    expect(() => getResearchImageVariantPath("research", 0)).toThrow(/positive integer/);
    expect(() => getResearchImageVariantPath("research", 384, "png" as never)).toThrow(/avif or webp/);
  });
});
