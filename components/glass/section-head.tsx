const kanjiDigits = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/**
 * The numbered pill above each section title: its place in the page's
 * reading order, the same number in kanji, and the section's name in
 * Japanese as a quiet label beside it (decorative, hidden from screen readers).
 */
export function SecPill({ n, jp, children }: { n: string; jp?: string; children: React.ReactNode }) {
  return (
    <p className="sec-pill" data-reveal="">
      <span className="sec-num" aria-hidden>
        {n}
      </span>
      <span className="sec-kan" aria-hidden>
        {kanjiDigits[Number(n) % 10]}
      </span>
      {children}
      {jp ? (
        <span className="sec-jp" aria-hidden lang="ja">
          {jp}
        </span>
      ) : null}
    </p>
  );
}
