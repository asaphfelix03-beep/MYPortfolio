import { brandIcons, type BrandIcon } from "./brand-icons";
import { projects } from "./projects";
import { skillDomains } from "./skills";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole-word match; "Apache Spark" is written "Spark" in the content. */
const pattern = (b: BrandIcon) => new RegExp(`(^|[^\\w])${esc(b.title.replace(/^Apache /, ""))}(?![\\w])`, "i");

/** The brand named earliest in a free-text skill or tool name, if any. */
export function findBrand(text: string): BrandIcon | undefined {
  let best: { b: BrandIcon; at: number } | undefined;
  for (const b of brandIcons) {
    const m = pattern(b).exec(text);
    if (m && (!best || m.index < best.at)) best = { b, at: m.index };
  }
  return best?.b;
}

const corpus = [
  ...projects.flatMap((p) => p.technologies),
  ...skillDomains.flatMap((d) => d.skills.map((s) => s.name)),
].join(" | ");

/** Brands that the projects or the skills actually name, in the icon file's order. */
export const usedBrands = brandIcons.filter((b) => pattern(b).test(corpus));
