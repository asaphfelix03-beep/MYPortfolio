import { usedBrands } from "@/lib/brand-match";

/**
 * A band of the tools named in the projects and skills, scrolling sideways.
 * The list is drawn twice so the loop has no seam; the copy is hidden from
 * assistive tech. Still under reduced motion (see glass.css).
 */
export function TechMarquee() {
  const row = (copy: boolean) => (
    <ul className="tm-row" aria-hidden={copy || undefined}>
      {usedBrands.map((b) => (
        <li key={b.title}>
          <svg viewBox="0 0 24 24" focusable="false" aria-hidden>
            <path d={b.path} />
          </svg>
          {b.title}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="tm" aria-label="Outils utilisés">
      <div className="tm-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
