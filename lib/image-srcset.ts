import { assetUrl } from "@/config/site";

export function buildSrcSet(widths: readonly number[], pathForWidth: (width: number) => string) {
  return widths.map((width) => `${assetUrl(pathForWidth(width))} ${width}w`).join(", ");
}
