import { ArrowUp } from "lucide-react";
import { site } from "@/lib/site";

/** An Abidjan-like skyline drawn here from plain rectangles: lagoon towers, a bridge, palms. */
function Skyline() {
  const towers = [
    [0, 70, 46], [50, 40, 30], [84, 92, 36], [124, 58, 28], [156, 120, 42], [202, 76, 34],
    [240, 150, 38], [282, 104, 30], [316, 64, 44], [364, 132, 34], [402, 88, 40], [446, 52, 30],
    [480, 112, 36], [520, 72, 42], [566, 140, 32], [602, 96, 38], [644, 60, 30], [678, 124, 40],
    [722, 80, 34], [760, 48, 44], [808, 104, 32], [844, 70, 38], [886, 136, 34], [924, 90, 40],
    [968, 56, 32], [1004, 118, 36], [1044, 76, 44], [1092, 100, 30], [1126, 62, 40], [1170, 84, 30],
  ];
  return (
    <svg className="skyline" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false">
      {towers.map(([x, h, w]) => (
        <rect key={x} x={x} y={170 - h} width={w} height={h} rx="2" />
      ))}
      <path className="skyline-bridge" d="M0 150 Q300 118 600 150 T1200 150" />
    </svg>
  );
}

export function GlassFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="g-footer">
      <div className="g-footer-art" aria-hidden>
        <Skyline />
        <p className="g-wordmark g-wordmark-outline">{site.name.split(" ")[0]}</p>
        <p className="g-footer-kan" lang="ja">
          セキュリティ ・ コートジボワール
        </p>
      </div>
      <div className="g-container g-footer-row">
        <p>
          Conçu avec <span className="g-heart" aria-hidden>♥</span> par {site.name}
        </p>
        <p>© {year} Tous droits réservés</p>
        <a href={site.links.source} target="_blank" rel="noreferrer">
          Code source du site
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
        <a href="#ouverture" className="g-top">
          <ArrowUp size={16} aria-hidden />
          Haut de page
        </a>
      </div>
    </footer>
  );
}
