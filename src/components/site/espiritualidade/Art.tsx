import type { ArtKind } from "@/lib/espiritualidade";

// Ilustrações próprias (não são fotografias nem registros reais da ICM).
// Servem até que a administração envie fotos pelo painel.
const C = {
  sand: "#F4ECDF", cream: "#FBF6EE", clay: "#C9774E", terra: "#9C5638", sage: "#8FA98A", moss: "#5E7A5B",
  gold: "#D4A853", honey: "#E8C27A", violet: "#7D71E3", deep: "#4632A8", navy: "#16234A", cyan: "#2BB6D8", magenta: "#C443B8",
  skin1: "#5B3A29", skin2: "#8D5B3E", skin3: "#C08A63", skin4: "#E3B996", skin5: "#F1D3B8",
};

/** Figura humana abstrata: cabeça + ombros em arco. */
function Person({ x, y, s = 1, skin, cloth, hair }: { x: number; y: number; s?: number; skin: string; cloth: string; hair?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 170 C-70 45 70 45 70 170 Z" fill={cloth} />
      {hair && <circle cx="0" cy="18" r="40" fill={hair} />}
      <circle cx="0" cy="24" r="34" fill={skin} />
    </g>
  );
}

function Scene({ kind, uid }: { kind: ArtKind; uid: string }) {
  const g = `${uid}-g`;
  switch (kind) {
    case "dawn":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F6D7A7" /><stop offset="0.55" stopColor="#E9A77F" /><stop offset="1" stopColor={C.terra} />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill={`url(#${g})`} />
          <circle cx="1120" cy="420" r="210" fill="#FBE7C2" opacity="0.85" />
          <circle cx="1120" cy="420" r="320" fill="#FBE7C2" opacity="0.18" />
          <path d="M0 640 C300 560 520 610 800 580 C1100 545 1300 600 1600 560 L1600 900 L0 900 Z" fill={C.sage} opacity="0.9" />
          <path d="M0 730 C380 670 640 720 960 690 C1250 662 1420 700 1600 680 L1600 900 L0 900 Z" fill={C.moss} />
          <Person x={520} y={560} s={1.25} skin={C.skin2} cloth={C.deep} hair={C.skin1} />
          <Person x={690} y={590} s={1.05} skin={C.skin4} cloth={C.clay} />
          <Person x={850} y={570} s={1.15} skin={C.skin1} cloth={C.gold} hair="#2A1C14" />
          <Person x={1000} y={600} s={0.95} skin={C.skin3} cloth={C.magenta} hair="#6B3B24" />
        </>
      );
    case "circle":
      return (
        <>
          <rect width="1000" height="1250" fill={C.sand} />
          <circle cx="500" cy="560" r="380" fill={C.honey} opacity="0.45" />
          {[C.skin1, C.skin4, C.skin2, C.skin5, C.skin3, C.skin2].map((skin, i) => {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const cloth = [C.clay, C.sage, C.deep, C.gold, C.moss, C.magenta][i];
            return <Person key={i} x={500 + Math.cos(a) * 250} y={480 + Math.sin(a) * 250} s={0.95} skin={skin} cloth={cloth} />;
          })}
          <circle cx="500" cy="600" r="70" fill={C.cream} opacity="0.9" />
        </>
      );
    case "portraits":
      return (
        <>
          <rect width="1000" height="1250" fill={C.cream} />
          {[
            { x: 60, y: 60, w: 420, h: 540, bg: C.clay, skin: C.skin1, cloth: C.gold, hair: "#1F1410" },
            { x: 520, y: 60, w: 420, h: 360, bg: C.sage, skin: C.skin5, cloth: C.deep, hair: C.honey },
            { x: 520, y: 460, w: 420, h: 720, bg: C.deep, skin: C.skin3, cloth: C.clay, hair: "#3A2418" },
            { x: 60, y: 640, w: 420, h: 540, bg: C.gold, skin: C.skin2, cloth: C.moss, hair: "#C9C3BA" },
          ].map((p, i) => (
            <g key={i}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="36" fill={p.bg} />
              <g clipPath={`url(#${uid}-c${i})`}>
                <Person x={p.x + p.w / 2} y={p.y + p.h * 0.42} s={p.w / 220} skin={p.skin} cloth={p.cloth} hair={p.hair} />
              </g>
              <clipPath id={`${uid}-c${i}`}><rect x={p.x} y={p.y} width={p.w} height={p.h} rx="36" /></clipPath>
            </g>
          ))}
        </>
      );
    case "book":
      return (
        <>
          <rect width="1000" height="1250" fill={C.navy} />
          <circle cx="500" cy="420" r="300" fill={C.gold} opacity="0.18" />
          <circle cx="500" cy="420" r="170" fill={C.honey} opacity="0.25" />
          <path d="M500 640 C400 590 250 580 120 610 L120 1000 C250 970 400 980 500 1030 Z" fill={C.cream} />
          <path d="M500 640 C600 590 750 580 880 610 L880 1000 C750 970 600 980 500 1030 Z" fill={C.sand} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i} stroke={C.terra} strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round">
              <path d={`M170 ${680 + i * 45} C280 ${662 + i * 45} 380 ${668 + i * 45} 460 ${690 + i * 45}`} fill="none" />
              <path d={`M540 ${690 + i * 45} C620 ${668 + i * 45} 720 ${662 + i * 45} 830 ${680 + i * 45}`} fill="none" />
            </g>
          ))}
          {[[300, 300], [690, 250], [560, 180], [420, 210], [780, 400], [230, 450]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 7 : 11} fill={C.honey} />
          ))}
        </>
      );
    case "prism":
      return (
        <>
          <rect width="1000" height="1250" fill="#F1E9DD" />
          <path d="M120 1100 L500 180 L880 1100 Z" fill="none" stroke={C.navy} strokeWidth="10" />
          {[C.clay, C.gold, C.sage, C.cyan, C.violet, C.magenta].map((c, i) => (
            <path key={i} d={`M500 640 L1000 ${470 + i * 70} L1000 ${520 + i * 70} Z`} fill={c} opacity="0.85" />
          ))}
          <path d="M0 610 L500 640 L0 665 Z" fill={C.cream} stroke={C.navy} strokeWidth="4" />
          <circle cx="220" cy="260" r="80" fill={C.honey} opacity="0.6" />
        </>
      );
    case "body":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#E7B48F" /><stop offset="1" stopColor={C.terra} />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill={`url(#${g})`} />
          <path d="M-50 520 C220 380 420 650 700 520 C960 400 1180 640 1650 470 L1650 900 L-50 900 Z" fill={C.skin2} opacity="0.85" />
          <path d="M-50 650 C260 560 470 760 800 650 C1100 550 1300 740 1650 640 L1650 900 L-50 900 Z" fill={C.skin1} opacity="0.9" />
          <path d="M-50 380 C300 260 520 470 820 370 C1120 270 1350 430 1650 330" fill="none" stroke={C.skin5} strokeWidth="38" strokeLinecap="round" opacity="0.8" />
          <path d="M-50 450 C330 330 560 540 860 440 C1150 340 1380 500 1650 400" fill="none" stroke={C.skin4} strokeWidth="22" strokeLinecap="round" opacity="0.7" />
          {/* duas mãos que se encontram */}
          <path d="M560 300 C640 250 720 260 790 300 L800 330 C730 310 660 310 600 340 Z" fill={C.skin5} />
          <path d="M1040 300 C960 250 880 260 810 300 L800 330 C870 310 940 310 1000 340 Z" fill={C.skin2} />
          <circle cx="800" cy="300" r="26" fill={C.honey} />
        </>
      );
    case "rest":
      return (
        <>
          <rect width="1000" height="1250" fill="#E9EFE6" />
          <circle cx="680" cy="330" r="190" fill={C.honey} opacity="0.55" />
          <path d="M0 820 C220 740 420 790 620 760 C800 735 900 760 1000 745 L1000 1250 L0 1250 Z" fill={C.sage} />
          <path d="M0 960 C260 900 520 950 760 915 C880 900 950 910 1000 905 L1000 1250 L0 1250 Z" fill={C.moss} />
          {/* broto que nasce da rachadura */}
          <path d="M500 1250 L500 930" stroke={C.terra} strokeWidth="10" />
          <path d="M500 990 C430 960 400 900 420 860 C470 880 500 930 500 990 Z" fill="#B5CBA9" />
          <path d="M500 950 C570 920 600 860 585 820 C535 840 505 890 500 950 Z" fill="#CFE0C3" />
          {[[180, 230], [300, 160], [840, 560], [130, 520]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q20 -18 40 0 q20 -18 40 0`} fill="none" stroke={C.navy} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
          ))}
        </>
      );
    case "dialogue":
      return (
        <>
          <rect width="1600" height="900" fill={C.sand} />
          {[
            [330, C.clay], [580, C.sage], [830, C.gold], [1080, C.deep], [1330, C.terra],
          ].map(([x, c], i) => (
            <circle key={i} cx={x as number} cy={450 + (i % 2 ? 40 : -40)} r="230" fill={c as string} opacity="0.55" style={{ mixBlendMode: "multiply" }} />
          ))}
          <path d="M0 820 C400 780 1200 860 1600 800 L1600 900 L0 900 Z" fill={C.moss} opacity="0.5" />
        </>
      );
    case "cosmos":
      return (
        <>
          <rect width="1000" height="1250" fill={C.navy} />
          {Array.from({ length: 60 }).map((_, i) => (
            <circle key={i} cx={(i * 197) % 1000} cy={(i * 331) % 760} r={(i % 3) + 1.5} fill={C.cream} opacity={0.4 + (i % 4) * 0.15} />
          ))}
          <circle cx="500" cy="420" r="150" fill={C.gold} opacity="0.9" />
          <ellipse cx="500" cy="420" rx="320" ry="90" fill="none" stroke={C.honey} strokeWidth="5" opacity="0.6" transform="rotate(-18 500 420)" />
          <ellipse cx="500" cy="420" rx="420" ry="140" fill="none" stroke={C.cyan} strokeWidth="3" opacity="0.4" transform="rotate(12 500 420)" />
          <path d="M0 900 C200 840 380 880 500 860 C660 834 820 870 1000 840 L1000 1250 L0 1250 Z" fill={C.moss} />
          {[180, 330, 650, 820].map((x, i) => (
            <g key={i} transform={`translate(${x} ${880 - (i % 2) * 20})`}>
              <path d="M0 0 L0 -140" stroke={C.sage} strokeWidth="8" />
              <path d="M0 -60 C-50 -80 -60 -130 -40 -150 C-10 -120 0 -90 0 -60 Z" fill="#A9C39F" />
              <path d="M0 -90 C50 -110 60 -160 40 -180 C10 -150 0 -120 0 -90 Z" fill="#C2D8B6" />
            </g>
          ))}
        </>
      );
    case "justice":
      return (
        <>
          <rect width="1600" height="900" fill={C.navy} />
          <circle cx="1250" cy="220" r="140" fill={C.gold} opacity="0.85" />
          {Array.from({ length: 11 }).map((_, i) => {
            const skins = [C.skin1, C.skin3, C.skin5, C.skin2, C.skin4];
            const cloth = [C.clay, C.sage, C.deep, C.gold, C.terra, C.violet][i % 6];
            return <Person key={i} x={80 + i * 145} y={520 + (i % 2) * 40} s={1.05} skin={skins[i % 5]} cloth={cloth} />;
          })}
          {[230, 520, 810, 1100, 1390].map((x, i) => (
            <g key={i}>
              <path d={`M${x} 540 L${x + 10} 330`} stroke={C.cream} strokeWidth="9" strokeLinecap="round" />
              <circle cx={x + 12} cy="318" r="20" fill={i % 2 ? C.skin4 : C.skin2} />
            </g>
          ))}
          <rect x="0" y="820" width="1600" height="80" fill={C.terra} />
        </>
      );
    case "joy":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={C.gold} /><stop offset="0.5" stopColor={C.clay} /><stop offset="1" stopColor={C.magenta} />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill={`url(#${g})`} />
          {Array.from({ length: 70 }).map((_, i) => (
            <rect key={i} x={(i * 233) % 1600} y={(i * 127) % 520} width="16" height="30" rx="4" fill={[C.cream, C.sage, C.cyan, C.deep, C.honey][i % 5]} transform={`rotate(${(i * 37) % 180} ${(i * 233) % 1600} ${(i * 127) % 520})`} opacity="0.85" />
          ))}
          {Array.from({ length: 8 }).map((_, i) => {
            const skins = [C.skin2, C.skin5, C.skin1, C.skin3];
            return (
              <g key={i}>
                <Person x={170 + i * 180} y={560} s={1.05} skin={skins[i % 4]} cloth={[C.deep, C.sage, C.navy, C.cream][i % 4]} />
                <path d={`M${120 + i * 180} 660 L${90 + i * 180} 520`} stroke={skins[i % 4]} strokeWidth="22" strokeLinecap="round" />
                <path d={`M${220 + i * 180} 660 L${250 + i * 180} 520`} stroke={skins[i % 4]} strokeWidth="22" strokeLinecap="round" />
              </g>
            );
          })}
        </>
      );
    case "community":
      return (
        <>
          <rect width="1000" height="1250" fill="#EFE5D6" />
          <path d="M0 1250 L0 520 C200 400 800 400 1000 520 L1000 1250 Z" fill={C.honey} opacity="0.5" />
          {[[200, 640, C.skin1, C.sage], [380, 600, C.skin4, C.deep], [560, 620, C.skin2, C.clay], [740, 650, C.skin5, C.moss],
            [290, 830, C.skin3, C.gold], [470, 820, C.skin1, C.violet], [650, 840, C.skin4, C.terra]].map(([x, y, skin, cloth], i) => (
            <Person key={i} x={x as number} y={y as number} s={1.1} skin={skin as string} cloth={cloth as string} />
          ))}
          <path d="M100 1100 C350 1020 650 1020 900 1100" fill="none" stroke={C.terra} strokeWidth="10" strokeLinecap="round" />
        </>
      );
    case "bloom":
      return (
        <>
          <rect width="1600" height="900" fill="#F3EADB" />
          {[[200, 180, 1.3], [1420, 220, 1.1], [180, 760, 0.9], [1450, 720, 1.4], [800, 820, 0.7]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity="0.75">
              {Array.from({ length: 6 }).map((_, k) => (
                <ellipse key={k} cx="0" cy="-55" rx="30" ry="58" fill={[C.clay, C.honey, C.sage, C.violet, C.gold][i % 5]} transform={`rotate(${k * 60})`} opacity="0.8" />
              ))}
              <circle r="24" fill={C.terra} />
            </g>
          ))}
          <path d="M0 450 C300 380 500 520 800 450 C1100 380 1300 520 1600 450" fill="none" stroke={C.sage} strokeWidth="6" opacity="0.5" />
        </>
      );
    case "table":
      return (
        <>
          <rect width="1600" height="900" fill="#EFE3D0" />
          <ellipse cx="800" cy="520" rx="560" ry="250" fill={C.terra} />
          <ellipse cx="800" cy="500" rx="540" ry="230" fill="#B8714B" />
          {/* mãos de várias pessoas ao redor da mesa */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            const x = 800 + Math.cos(a) * 500;
            const y = 500 + Math.sin(a) * 215;
            const skin = [C.skin1, C.skin4, C.skin2, C.skin5, C.skin3, C.skin2, C.skin1, C.skin4][i];
            return <ellipse key={i} cx={x} cy={y} rx="58" ry="30" fill={skin} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
          })}
          {/* pão e cálice, simples */}
          <ellipse cx="720" cy="490" rx="120" ry="62" fill={C.honey} />
          <path d="M630 480 Q720 440 810 480" fill="none" stroke="#C9974E" strokeWidth="8" strokeLinecap="round" />
          <path d="M880 420 L980 420 Q975 500 930 505 Q885 500 880 420 Z" fill={C.gold} />
          <rect x="924" y="505" width="12" height="40" fill={C.gold} />
          <ellipse cx="930" cy="550" rx="40" ry="10" fill={C.gold} />
        </>
      );
    case "path":
      return (
        <>
          <defs>
            <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FCE6BF" /><stop offset="1" stopColor="#F0C48C" />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill={`url(#${g})`} />
          <circle cx="800" cy="330" r="150" fill="#FFF4DC" />
          <circle cx="800" cy="330" r="260" fill="#FFF4DC" opacity="0.35" />
          <path d="M0 470 C300 420 500 480 800 440 C1100 400 1300 460 1600 430 L1600 900 L0 900 Z" fill={C.sage} />
          <path d="M0 560 C320 520 520 580 820 540 C1120 500 1320 560 1600 530 L1600 900 L0 900 Z" fill={C.moss} />
          <path d="M760 900 C770 760 800 640 790 470 C810 640 860 760 980 900 Z" fill={C.honey} opacity="0.95" />
          {[120, 260, 1340, 1480, 420, 1180].map((x, i) => (
            <g key={i} transform={`translate(${x} ${600 + (i % 3) * 60})`}>
              <path d="M0 0 L0 -120" stroke="#4A3524" strokeWidth="12" />
              <circle cx="0" cy="-160" r={70 - (i % 3) * 10} fill={i % 2 ? "#4F6B4C" : "#6C8A67"} />
            </g>
          ))}
        </>
      );
  }
}

const WIDE: ArtKind[] = ["dawn", "body", "dialogue", "justice", "joy", "bloom", "path", "table"];

export function Art({ kind, className = "" }: { kind: ArtKind; className?: string }) {
  const wide = WIDE.includes(kind);
  const uid = `art-${kind}`;
  return (
    <svg viewBox={wide ? "0 0 1600 900" : "0 0 1000 1250"} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
      <Scene kind={kind} uid={uid} />
    </svg>
  );
}
