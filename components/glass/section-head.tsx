/** The numbered pill above each section title: its place in the page's reading order. */
export function SecPill({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="sec-pill" data-reveal="">
      <span className="sec-num" aria-hidden>
        {n}
      </span>
      {children}
    </p>
  );
}
