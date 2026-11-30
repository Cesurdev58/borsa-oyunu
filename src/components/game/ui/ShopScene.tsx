/**
 * Dükkân sahnesi: her dükkân türü kendi binasıyla çizilir (büfe kulübesi + buzdolabı, manav kasaları,
 * kafe vitrini + şemsiyeli masa, butik mankenleri, elektronik TV duvarı, mobilya salonu, market rafları,
 * galeri salonu + arabalar). Ürünler gerçek raf doluluğuna göre görünür; boşalan yerler boş kalır.
 * Açıkken gündüz ve ışıklar yanık; kapalıyken gece, ışıklar sönük ve kepenk yarı iniktir.
 * Saf SVG, ağ isteği yok. Her ürün `data-good` taşır (testler sayar).
 */
import React from 'react';
import type { ShopType } from '../../../models/trade';

export const SCENE_W = 360;
export const SCENE_H = 210;
const GROUND = 188;
const FONT = "'Baloo 2', 'Nunito Variable', system-ui, sans-serif";

/** Her türün sahnesinde kaç ürün yeri var (doluluk bu sayıya oranlanır). */
export const SCENE_SLOTS: Record<ShopType, number> = {
  BUFE: 28,
  MANAV: 18,
  KAFE: 17,
  GIYIM_MAGAZASI: 13,
  ELEKTRONIK_MAGAZASI: 15,
  MOBILYA_MAGAZASI: 8,
  MARKET: 24,
  OTOMOBIL_GALERISI: 3,
};

interface Ctx {
  lit: boolean;
  /** i. ürün yeri dolu mu? (boşluklar rafa dağılsın diye karışık sırayla dolar) */
  has: (i: number) => boolean;
  goods: string[];
  uid: string;
}

/* ───────── ortak parçalar ───────── */

const Sky: React.FC<{ lit: boolean; uid: string }> = ({ lit, uid }) => (
  <g>
    <defs>
      <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={lit ? '#7cc4f0' : '#0b1430'} />
        <stop offset="1" stopColor={lit ? '#d9efff' : '#1e2a4a'} />
      </linearGradient>
    </defs>
    <rect width={SCENE_W} height={SCENE_H} fill={`url(#sky-${uid})`} />
    {lit ? (
      <g fill="#fff" opacity="0.85">
        <ellipse cx="62" cy="22" rx="20" ry="7" />
        <ellipse cx="78" cy="18" rx="14" ry="8" />
        <ellipse cx="292" cy="30" rx="22" ry="7" />
        <ellipse cx="306" cy="25" rx="12" ry="7" />
      </g>
    ) : (
      <g>
        <circle cx="300" cy="22" r="9" fill="#fef3c7" />
        <circle cx="304" cy="19" r="8" fill="#0b1430" />
        {[
          [40, 14], [92, 30], [150, 12], [205, 26], [250, 10], [340, 36], [20, 40],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.3" fill="#fff" opacity="0.8" />
        ))}
      </g>
    )}
    {/* arkadaki binalar */}
    <g fill={lit ? '#b9d7ea' : '#16213f'}>
      <rect x="0" y="34" width="44" height="160" />
      <rect x="300" y="28" width="60" height="160" />
      <rect x="120" y="40" width="70" height="150" />
    </g>
  </g>
);

const Sidewalk: React.FC = () => (
  <g>
    <rect x="0" y={GROUND - 2} width={SCENE_W} height="4" fill="#9ca3af" />
    <rect x="0" y={GROUND + 2} width={SCENE_W} height={SCENE_H - GROUND} fill="#d6d3d1" />
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={i} x1={i * 40 + 10} y1={GROUND + 2} x2={i * 40} y2={SCENE_H} stroke="#a8a29e" strokeWidth="1" />
    ))}
  </g>
);

const Sign: React.FC<{ x: number; y: number; w: number; h: number; text: string; bg: string; fg: string; italic?: boolean }> = ({
  x, y, w, h, text, bg, fg, italic,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={bg} />
    <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx="3" fill="none" stroke={fg} strokeOpacity="0.35" />
    <text
      x={x + w / 2}
      y={y + h / 2 + h * 0.23}
      textAnchor="middle"
      fontFamily={FONT}
      fontWeight="800"
      fontStyle={italic ? 'italic' : undefined}
      fontSize={h * 0.68}
      letterSpacing="1.5"
      fill={fg}
    >
      {text}
    </text>
  </g>
);

const Awning: React.FC<{ x: number; y: number; w: number; h: number; a: string; b: string; n: number }> = ({ x, y, w, h, a, b, n }) => {
  const sw = w / n;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <path
          key={i}
          d={`M${x + i * sw} ${y} h${sw} v${h} q${-sw / 2} ${h * 0.55} ${-sw} 0 z`}
          fill={i % 2 === 0 ? a : b}
        />
      ))}
      <rect x={x - 2} y={y - 3} width={w + 4} height="4" rx="2" fill="#00000033" />
    </g>
  );
};

/** Cam: açıkken sıcak ışık, kapalıyken koyu. */
const glass = (lit: boolean, cool = false) => (lit ? (cool ? '#e6f4ff' : '#fff6dc') : '#2b3654');

/** Kapalıyken pencerenin üstünü örten kepenk + içi karartma. */
const Closed: React.FC<{ x: number; y: number; w: number; h: number; lit: boolean; shutter?: boolean }> = ({ x, y, w, h, lit, shutter = true }) =>
  lit ? null : (
    <g pointerEvents="none">
      <rect x={x} y={y} width={w} height={h} fill="#020617" opacity="0.42" />
      {shutter && (
        <g>
          <rect x={x} y={y} width={w} height={h * 0.42} fill="#94a3b8" />
          {Array.from({ length: Math.floor((h * 0.42) / 5) }).map((_, i) => (
            <line key={i} x1={x} y1={y + 4 + i * 5} x2={x + w} y2={y + 4 + i * 5} stroke="#64748b" strokeWidth="1" />
          ))}
          <rect x={x} y={y + h * 0.42 - 3} width={w} height="3" fill="#475569" />
        </g>
      )}
    </g>
  );

const Door: React.FC<{ x: number; y: number; w: number; h: number; frame: string; lit: boolean }> = ({ x, y, w, h, frame, lit }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={frame} />
    <rect x={x + 5} y={y + 6} width={w - 10} height={h - 18} rx="2" fill={glass(lit)} />
    <rect x={x + w - 9} y={y + h * 0.55} width="3" height="12" rx="1.5" fill="#fbbf24" />
    {!lit && (
      <g>
        <line x1={x + w / 2 - 8} y1={y + 10} x2={x + w / 2} y2={y + 4} stroke="#e5e7eb" strokeWidth="0.8" />
        <line x1={x + w / 2 + 8} y1={y + 10} x2={x + w / 2} y2={y + 4} stroke="#e5e7eb" strokeWidth="0.8" />
        <rect x={x + w / 2 - 15} y={y + 10} width="30" height="11" rx="2" fill="#dc2626" />
        <text x={x + w / 2} y={y + 18.5} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="7.5" fill="#fff">
          KAPALI
        </text>
      </g>
    )}
  </g>
);

const Lamp: React.FC<{ x: number; y: number; lit: boolean }> = ({ x, y, lit }) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y + 8} stroke="#1f2937" strokeWidth="1" />
    <path d={`M${x - 6} ${y + 14} q6 -9 12 0 z`} fill="#1f2937" />
    {lit && <path d={`M${x - 5} ${y + 14} L${x - 16} ${y + 46} L${x + 16} ${y + 46} L${x + 5} ${y + 14} z`} fill="#fde68a" opacity="0.28" />}
  </g>
);

/* ───────── türler ───────── */

const Bufe: React.FC<Ctx> = ({ lit, has, goods }) => (
  <g>
    {/* kulübe */}
    <rect x="28" y="62" width="234" height={GROUND - 62} fill="#fde68a" />
    <rect x="28" y="150" width="234" height={GROUND - 150} fill="#dc2626" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={34 + i * 19} y="156" width="10" height={GROUND - 162} rx="2" fill="#b91c1c" />
    ))}
    <rect x="22" y="48" width="246" height="16" rx="3" fill="#7c2d12" />
    <Sign x={92} y={47} w={106} h={22} text="BÜFE" bg="#dc2626" fg="#fff" />
    <Awning x={30} y={70} w={230} h={13} a="#dc2626" b="#fbbf24" n={10} />
    {/* satış penceresi */}
    <rect x="44" y="86" width="202" height="62" rx="3" fill={glass(lit)} stroke="#7c2d12" strokeWidth="3" />
    {[113, 143].map((y) => (
      <rect key={y} x="47" y={y} width="196" height="3" fill="#92400e" />
    ))}
    {/* üst raf: şişeler */}
    {Array.from({ length: 8 }).map((_, i) => {
      if (!has(i)) return null;
      const x = 54 + i * 23;
      const c = goods[i % goods.length];
      return (
        <g key={`b${i}`} data-good="">
          <rect x={x} y="94" width="10" height="19" rx="3" fill={c} />
          <rect x={x + 3} y="89" width="4" height="6" fill={c} />
          <rect x={x + 2.5} y="87" width="5" height="3" rx="1" fill="#111827" />
          <rect x={x + 1} y="100" width="8" height="6" fill="#fff" opacity="0.75" />
        </g>
      );
    })}
    {/* alt raf: cips paketleri */}
    {Array.from({ length: 8 }).map((_, i) => {
      if (!has(8 + i)) return null;
      const x = 52 + i * 23;
      const c = goods[(i + 2) % goods.length];
      return (
        <g key={`c${i}`} data-good="">
          <path d={`M${x} 123 q9 -4 18 0 v20 q-9 3 -18 0 z`} fill={c} />
          <ellipse cx={x + 9} cy="133" rx="5" ry="4" fill="#fef9c3" />
        </g>
      );
    })}
    {/* tezgâh ve gazeteler */}
    <rect x="38" y="147" width="214" height="6" rx="2" fill="#7c2d12" />
    {[60, 80, 100].map((x, i) => (
      <g key={x}>
        <rect x={x} y={141 - i} width="16" height="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
        <line x1={x + 2} y1={143 - i} x2={x + 14} y2={143 - i} stroke="#94a3b8" strokeWidth="0.8" />
      </g>
    ))}
    <Closed x={44} y={86} w={202} h={62} lit={lit} />
    {/* buzdolabı */}
    <rect x="272" y="82" width="66" height={GROUND - 82} rx="4" fill="#f8fafc" stroke="#94a3b8" />
    <rect x="272" y="82" width="66" height="12" rx="4" fill="#dc2626" />
    <text x="305" y="91.5" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="8" fill="#fff">
      SOĞUK İÇECEK
    </text>
    <rect x="278" y="98" width="54" height="84" rx="2" fill={lit ? '#dbeafe' : '#334155'} />
    {[122, 146, 170].map((y) => (
      <rect key={y} x="278" y={y} width="54" height="2" fill="#94a3b8" />
    ))}
    {Array.from({ length: 12 }).map((_, i) => {
      if (!has(16 + i)) return null;
      const row = Math.floor(i / 4);
      const x = 282 + (i % 4) * 12.5;
      const y = 106 + row * 24;
      return <rect key={`k${i}`} data-good="" x={x} y={y} width="8" height="16" rx="2.5" fill={goods[(i + row) % goods.length]} />;
    })}
  </g>
);

type Fruit = { c: string; r: number; leaf?: boolean; kind?: 'banana' | 'melon' | 'long' };
const FRUITS: Fruit[] = [
  { c: '#dc2626', r: 5.5, leaf: true }, // elma
  { c: '#f97316', r: 5.5 }, // portakal
  { c: '#facc15', r: 4.8 }, // limon
  { c: '#16a34a', r: 9, kind: 'melon' }, // karpuz
  { c: '#ef4444', r: 5 }, // domates
  { c: '#7e22ce', r: 3.2 }, // üzüm
  { c: '#fde047', r: 0, kind: 'banana' }, // muz
  { c: '#65a30d', r: 5.5, leaf: true }, // yeşil elma
  { c: '#4c1d95', r: 0, kind: 'long' }, // patlıcan
];

const Crate: React.FC<{ x: number; y: number; fruit?: Fruit; idx: number }> = ({ x, y, fruit, idx }) => {
  const w = 48;
  const pile = [
    [7, 0], [16, 0], [25, 0], [34, 0], [42, 0], [11, -6], [20, -6], [29, -6], [38, -6], [24, -11],
  ];
  return (
    <g>
      {fruit && (
        <g data-good="">
          {fruit.kind === 'melon'
            ? [[14, -3], [34, -3]].map(([dx, dy], k) => (
                <g key={k}>
                  <ellipse cx={x + dx} cy={y + dy} rx="10" ry="8" fill={fruit.c} />
                  <path d={`M${x + dx - 6} ${y + dy - 5} q6 5 0 10 M${x + dx} ${y + dy - 8} q2 8 0 16 M${x + dx + 6} ${y + dy - 5} q-6 5 0 10`} stroke="#14532d" strokeWidth="1.2" fill="none" />
                </g>
              ))
            : fruit.kind === 'banana'
              ? [6, 18, 30].map((dx, k) => (
                  <path key={k} d={`M${x + dx} ${y - 2} q8 6 14 -6 q-6 7 -14 2 z`} fill={fruit.c} stroke="#a16207" strokeWidth="0.6" />
                ))
              : fruit.kind === 'long'
                ? [5, 15, 25, 35].map((dx, k) => (
                    <g key={k}>
                      <ellipse cx={x + dx + 4} cy={y - 3} rx="5" ry="3.5" fill={fruit.c} transform={`rotate(-20 ${x + dx + 4} ${y - 3})`} />
                      <rect x={x + dx + 7} y={y - 9} width="3" height="3" fill="#15803d" />
                    </g>
                  ))
                : pile.map(([dx, dy], k) => (
                    <g key={k}>
                      <circle cx={x + dx} cy={y + dy - fruit.r + 2} r={fruit.r} fill={fruit.c} />
                      <circle cx={x + dx - fruit.r * 0.35} cy={y + dy - fruit.r * 1.3 + 2} r={fruit.r * 0.28} fill="#fff" opacity="0.35" />
                      {fruit.leaf && k > 7 && <path d={`M${x + dx} ${y + dy - fruit.r * 2 + 2} q3 -3 5 -1`} stroke="#15803d" strokeWidth="1.4" fill="none" />}
                    </g>
                  ))}
        </g>
      )}
      <rect x={x} y={y} width={w} height="20" rx="2" fill="#b45309" />
      {[5, 11].map((dy) => (
        <rect key={dy} x={x} y={y + dy} width={w} height="2" fill="#d97706" />
      ))}
      <rect x={x + 16} y={y + 6} width="16" height="9" rx="1.5" fill="#fff" />
      <text x={x + 24} y={y + 13} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="7" fill="#14532d">
        {`₺${(idx % 5) * 5 + 15}`}
      </text>
    </g>
  );
};

const Manav: React.FC<Ctx> = ({ lit, has }) => (
  <g>
    <rect x="12" y="56" width="336" height={GROUND - 56} fill="#14532d" />
    <rect x="20" y="86" width="320" height={GROUND - 86} fill={lit ? '#f6efd9' : '#3a3f52'} />
    {/* arka raf */}
    <rect x="20" y="98" width="320" height="4" fill="#92400e" />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={26 + i * 22.5} y="88" width="16" height="10" rx="2" fill={['#fca5a5', '#bbf7d0', '#fde68a'][i % 3]} opacity="0.8" />
    ))}
    <Sign x={110} y={58} w={140} h={22} text="MANAV" bg="#15803d" fg="#fff" />
    <Awning x={12} y={80} w={336} h={18} a="#16a34a" b="#f8fafc" n={14} />
    {/* teraslı tezgâh: üç sıra kasa */}
    {[116, 140, 164].map((y, row) =>
      Array.from({ length: 6 }).map((_, i) => {
        const idx = row * 6 + i;
        const fruit = has(idx) ? FRUITS[(idx * 5 + row) % FRUITS.length] : undefined;
        return <Crate key={idx} x={24 + i * 53 + (row % 2) * 4} y={y} fruit={fruit} idx={idx} />;
      })
    )}
    {/* terazi */}
    <line x1="330" y1="98" x2="330" y2="108" stroke="#334155" strokeWidth="1.2" />
    <path d="M320 110 h20 l-4 4 h-12 z" fill="#94a3b8" />
    <Closed x={20} y={100} w={320} h={GROUND - 100} lit={lit} />
  </g>
);

const Kafe: React.FC<Ctx> = ({ lit, has }) => (
  <g>
    <rect x="12" y="50" width="336" height={GROUND - 50} fill="#6b3f1d" />
    {Array.from({ length: 21 }).map((_, i) => (
      <line key={i} x1={12 + i * 16} y1="50" x2={12 + i * 16} y2={GROUND} stroke="#000" strokeOpacity="0.12" />
    ))}
    <Sign x={36} y={56} w={150} h={22} text="KAFE" bg="#f5e6d3" fg="#451a03" />
    <g transform="translate(160 61)">
      <path d="M0 2 h12 v6 a6 6 0 0 1 -12 0 z" fill="#451a03" />
      <path d="M12 4 a3 3 0 0 1 0 6" stroke="#451a03" strokeWidth="1.5" fill="none" />
    </g>
    <Awning x={24} y={84} w={200} h={14} a="#78350f" b="#f5e6d3" n={10} />
    {/* büyük cam */}
    <rect x="28" y="100" width="192" height="74" rx="3" fill={glass(lit)} stroke="#3b1d08" strokeWidth="4" />
    {[66, 124, 182].map((x) => (
      <Lamp key={x} x={x} y={102} lit={lit} />
    ))}
    {/* arka raf: kavanoz ve fincanlar */}
    <rect x="34" y="128" width="180" height="3" fill="#78350f" />
    {Array.from({ length: 7 }).map((_, i) => {
      if (!has(i)) return null;
      const x = 40 + i * 25;
      return i % 2 === 0 ? (
        <g key={i} data-good="">
          <rect x={x} y="114" width="12" height="14" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="0.8" />
          <rect x={x + 1} y="119" width="10" height="9" rx="2" fill="#7c2d12" />
          <rect x={x + 2} y="111" width="8" height="3" rx="1" fill="#92400e" />
        </g>
      ) : (
        <g key={i} data-good="">
          <path d={`M${x} 119 h11 v5 a5.5 4 0 0 1 -11 0 z`} fill="#fff" />
          <path d={`M${x + 11} 120 a2.5 2.5 0 0 1 0 5`} stroke="#fff" strokeWidth="1.3" fill="none" />
          <path d={`M${x} 128 h11`} stroke="#d6d3d1" strokeWidth="1.5" />
          {lit && <path d={`M${x + 4} 116 q-2 -3 0 -6 M${x + 8} 116 q2 -3 0 -6`} stroke="#fff" strokeOpacity="0.7" fill="none" />}
        </g>
      );
    })}
    {/* tezgâh, espresso makinesi, pasta vitrini */}
    <rect x="32" y="156" width="184" height="16" fill="#3b1d08" />
    <rect x="38" y="138" width="34" height="18" rx="2" fill="#cbd5e1" />
    <rect x="42" y="142" width="26" height="5" fill="#475569" />
    <rect x="47" y="147" width="3" height="5" fill="#1f2937" />
    <rect x="58" y="147" width="3" height="5" fill="#1f2937" />
    <rect x="80" y="134" width="130" height="22" rx="2" fill="#fffbeb" opacity="0.6" stroke="#a16207" strokeWidth="1" />
    <rect x="80" y="145" width="130" height="1.5" fill="#a16207" />
    {Array.from({ length: 10 }).map((_, i) => {
      if (!has(7 + i)) return null;
      const row = Math.floor(i / 5);
      const x = 86 + (i % 5) * 25;
      const y = 136 + row * 11;
      const c = ['#fbcfe8', '#92400e', '#fde68a', '#f97316', '#fef3c7'][(i + row) % 5];
      return (
        <g key={`p${i}`} data-good="">
          <path d={`M${x} ${y + 8} h16 v-4 q-8 -6 -16 0 z`} fill={c} />
          <rect x={x} y={y + 5} width="16" height="1.5" fill="#fff" opacity="0.8" />
          <circle cx={x + 8} cy={y + 1.5} r="1.6" fill="#dc2626" />
        </g>
      );
    })}
    <Closed x={28} y={100} w={192} h={74} lit={lit} />
    <Door x={234} y={100} w={46} h={GROUND - 100} frame="#3b1d08" lit={lit} />
    {/* dışarıdaki şemsiyeli masa */}
    <path d="M286 112 L316 96 L346 112 z" fill="#78350f" />
    <path d="M296 112 L316 96 L306 112 z M326 112 L316 96 L336 112 z" fill="#f5e6d3" />
    <rect x="315" y="112" width="2" height="54" fill="#3b1d08" />
    <ellipse cx="316" cy="164" rx="16" ry="3" fill="#1f2937" />
    <rect x="315" y="164" width="2" height="22" fill="#1f2937" />
    <path d="M290 186 v-16 h10 M300 170 v16 M342 186 v-16 h-10 M332 170 v16" stroke="#1f2937" strokeWidth="2" fill="none" />
    <path d="M311 160 h7 v3 a3.5 2.5 0 0 1 -7 0 z" fill="#fff" />
    {/* kara tahta menü */}
    <path d="M198 186 l6 -26 h18 l6 26" stroke="#78350f" strokeWidth="2" fill="none" />
    <rect x="203" y="162" width="20" height="18" fill="#1f2937" />
    <line x1="206" y1="167" x2="219" y2="167" stroke="#fff" strokeOpacity="0.8" />
    <line x1="206" y1="172" x2="216" y2="172" stroke="#fff" strokeOpacity="0.6" />
    <line x1="206" y1="176" x2="218" y2="176" stroke="#fff" strokeOpacity="0.6" />
  </g>
);

const Giyim: React.FC<Ctx> = ({ lit, has, goods }) => (
  <g>
    <rect x="12" y="50" width="336" height={GROUND - 50} fill="#f3e8ff" />
    <rect x="12" y="50" width="336" height="6" fill="#4c1d95" />
    <rect x="12" y={GROUND - 8} width="336" height="8" fill="#4c1d95" />
    <Sign x={110} y={60} w={140} h={22} text="BUTİK" bg="#4c1d95" fg="#fff" italic />
    {/* sol vitrin: mankenler */}
    <Awning x={22} y={88} w={140} h={10} a="#7e22ce" b="#e9d5ff" n={8} />
    <rect x="26" y="100" width="132" height="80" rx="2" fill={glass(lit)} stroke="#4c1d95" strokeWidth="3" />
    {[50, 92, 134].map((x, i) => {
      const dressed = has(i);
      const c = goods[i % goods.length];
      return (
        <g key={i} data-good={dressed ? '' : undefined}>
          <rect x={x - 1} y="150" width="2" height="24" fill="#4b5563" />
          <ellipse cx={x} cy="175" rx="9" ry="2.5" fill="#4b5563" />
          <circle cx={x} cy="110" r="5.5" fill="#e7e5e4" />
          <rect x={x - 1.5} y="115" width="3" height="4" fill="#e7e5e4" />
          {dressed ? (
            i === 1 ? (
              <g>
                <path d={`M${x - 9} 119 h18 l3 13 h-5 v18 h-14 v-18 h-5 z`} fill={c} />
                <path d={`M${x - 3} 119 l3 6 l3 -6`} fill="#fff" />
                <rect x={x - 7} y="150" width="14" height="4" fill="#1e293b" />
              </g>
            ) : (
              <path d={`M${x - 6} 119 h12 l2 12 l7 24 h-30 l7 -24 z`} fill={c} />
            )
          ) : (
            <path d={`M${x - 6} 119 h12 l1 14 l-3 16 h-8 l-3 -16 z`} fill="#e7e5e4" stroke="#d6d3d1" />
          )}
        </g>
      );
    })}
    <Closed x={26} y={100} w={132} h={80} lit={lit} />
    <Door x={170} y={98} w={44} h={GROUND - 106} frame="#4c1d95" lit={lit} />
    {/* sağ vitrin: askılık + katlı ürünler */}
    <Awning x={222} y={88} w={118} h={10} a="#7e22ce" b="#e9d5ff" n={7} />
    <rect x="226" y="100" width="110" height="80" rx="2" fill={glass(lit)} stroke="#4c1d95" strokeWidth="3" />
    <rect x="232" y="108" width="98" height="2" fill="#6b7280" />
    {Array.from({ length: 6 }).map((_, i) => {
      if (!has(3 + i)) return null;
      const x = 238 + i * 15.5;
      const c = goods[(i + 1) % goods.length];
      return (
        <g key={`s${i}`} data-good="">
          <path d={`M${x + 6} 110 v-2 a2 2 0 1 1 2 -2`} stroke="#6b7280" fill="none" strokeWidth="0.8" />
          <path d={`M${x} 114 l6 -3 l6 3 l-1 3 h-1 v18 h-8 v-18 h-1 z`} fill={c} />
        </g>
      );
    })}
    <rect x="232" y="160" width="98" height="3" fill="#a78bfa" />
    {Array.from({ length: 4 }).map((_, i) => {
      if (!has(9 + i)) return null;
      const x = 238 + i * 24;
      return (
        <g key={`f${i}`} data-good="">
          {[0, 1, 2].map((k) => (
            <rect key={k} x={x} y={154 - k * 5} width="18" height="5" rx="1.5" fill={goods[(i + k) % goods.length]} stroke="#fff" strokeWidth="0.5" />
          ))}
        </g>
      );
    })}
    <Closed x={226} y={100} w={110} h={80} lit={lit} />
    {/* kapı önünde alışveriş poşetleri */}
    <path d="M216 186 h10 v-12 h-10 z" fill="#ec4899" />
    <path d="M218 174 q3 -5 6 0" stroke="#ec4899" fill="none" />
  </g>
);

const Elektronik: React.FC<Ctx> = ({ lit, has, goods }) => (
  <g>
    <rect x="12" y="50" width="336" height={GROUND - 50} fill="#e2e8f0" />
    <rect x="12" y="50" width="336" height="32" fill="#1d4ed8" />
    <path d="M118 58 l-6 10 h5 l-3 9 l9 -12 h-5 l3 -7 z" fill="#facc15" />
    <text x="198" y="73" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="17" letterSpacing="1.5" fill="#fff">
      ELEKTRONİK
    </text>
    {/* tam cam cephe */}
    <rect x="22" y="88" width="314" height={GROUND - 88} fill={glass(lit, true)} />
    {/* TV duvarı */}
    {Array.from({ length: 6 }).map((_, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 34 + col * 62;
      const y = 94 + row * 31;
      if (!has(i)) return <rect key={i} x={x + 22} y={y + 10} width="10" height="4" fill="#94a3b8" />;
      return (
        <g key={i} data-good="">
          <rect x={x} y={y} width="54" height="27" rx="2" fill="#0f172a" />
          <rect x={x + 2} y={y + 2} width="50" height="23" fill={lit ? ['#38bdf8', '#22c55e', '#f97316', '#a855f7', '#0ea5e9', '#facc15'][i] : '#1e293b'} />
          {lit && <path d={`M${x + 2} ${y + 25} l14 -10 l10 6 l12 -12 l14 16 z`} fill="#fff" opacity="0.35" />}
        </g>
      );
    })}
    {/* ön masa: dizüstüler ve telefonlar */}
    <rect x="30" y="160" width="248" height="5" fill="#cbd5e1" />
    <rect x="40" y="165" width="4" height={GROUND - 165} fill="#94a3b8" />
    <rect x="264" y="165" width="4" height={GROUND - 165} fill="#94a3b8" />
    {Array.from({ length: 4 }).map((_, i) => {
      if (!has(6 + i)) return null;
      const x = 40 + i * 46;
      return (
        <g key={`l${i}`} data-good="">
          <path d={`M${x + 4} 158 l3 -18 h26 l3 18 z`} fill="#334155" />
          <path d={`M${x + 7} 156 l2 -14 h22 l2 14 z`} fill={lit ? '#7dd3fc' : '#1e293b'} />
          <rect x={x} y="157" width="40" height="3" rx="1" fill="#64748b" />
        </g>
      );
    })}
    {Array.from({ length: 5 }).map((_, i) => {
      if (!has(10 + i)) return null;
      const x = 226 + i * 10;
      return (
        <g key={`t${i}`} data-good="">
          <rect x={x} y="143" width="8" height="15" rx="1.8" fill={goods[i % goods.length]} />
          <rect x={x + 1} y="145" width="6" height="11" rx="1" fill={lit ? '#bae6fd' : '#0f172a'} />
        </g>
      );
    })}
    <Closed x={22} y={88} w={314} h={GROUND - 88} lit={lit} />
    {/* cam çerçevesi */}
    {[22, 214, 284, 336].map((x) => (
      <rect key={x} x={x - 2} y="88" width="4" height={GROUND - 88} fill="#334155" />
    ))}
    <rect x="20" y="86" width="318" height="4" fill="#334155" />
    <Door x={288} y={98} w={44} h={GROUND - 98} frame="#334155" lit={lit} />
    <circle cx="246" cy="104" r="13" fill="#dc2626" />
    <text x="246" y="108.5" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="11" fill="#fff">
      %20
    </text>
  </g>
);

const Mobilya: React.FC<Ctx> = ({ lit, has, goods }) => (
  <g>
    <rect x="12" y="50" width="336" height={GROUND - 50} fill="#b45309" />
    {Array.from({ length: 12 }).map((_, r) =>
      Array.from({ length: 12 }).map((__, c) => 12 + c * 28 + (r % 2) * 14 + 26 > 348 ? null : (
        <rect key={`${r}-${c}`} x={12 + c * 28 + (r % 2) * 14} y={50 + r * 11.5} width="26" height="10" fill="#c2410c" opacity="0.35" />
      ))
    )}
    <Sign x={96} y={56} w={168} h={22} text="MOBİLYA" bg="#713f12" fg="#fef3c7" />
    <rect x="22" y="86" width="256" height={GROUND - 86} fill={lit ? '#fdf6e3' : '#3a3f52'} stroke="#713f12" strokeWidth="4" />
    <ellipse cx="150" cy="180" rx="78" ry="6" fill="#d6a77a" opacity="0.7" />
    {/* 0 dolap */}
    {has(0) && (
      <g data-good="">
        <rect x="30" y="104" width="38" height="78" rx="2" fill="#92400e" />
        <line x1="49" y1="106" x2="49" y2="180" stroke="#713f12" />
        <circle cx="46" cy="142" r="1.5" fill="#fbbf24" />
        <circle cx="52" cy="142" r="1.5" fill="#fbbf24" />
      </g>
    )}
    {/* 1 lambader */}
    {has(1) && (
      <g data-good="">
        <rect x="80" y="118" width="2" height="62" fill="#1f2937" />
        <ellipse cx="81" cy="181" rx="6" ry="1.5" fill="#1f2937" />
        <path d="M72 120 l4 -14 h10 l4 14 z" fill={lit ? '#fde68a' : '#a8a29e'} />
      </g>
    )}
    {/* 2 tablo */}
    {has(2) && (
      <g data-good="">
        <rect x="128" y="96" width="44" height="28" fill="#713f12" />
        <rect x="131" y="99" width="38" height="22" fill="#bae6fd" />
        <path d="M131 121 l12 -12 l9 8 l7 -5 l10 9 z" fill="#16a34a" />
        <circle cx="160" cy="105" r="3" fill="#facc15" />
      </g>
    )}
    {/* 3 kanepe */}
    {has(3) && (
      <g data-good="">
        <rect x="96" y="138" width="108" height="22" rx="6" fill={goods[0]} />
        <rect x="90" y="150" width="120" height="18" rx="5" fill={goods[0]} />
        <rect x="102" y="148" width="46" height="9" rx="3" fill={goods[3]} opacity="0.9" />
        <rect x="152" y="148" width="46" height="9" rx="3" fill={goods[3]} opacity="0.9" />
        <rect x="86" y="146" width="12" height="22" rx="4" fill={goods[1]} />
        <rect x="202" y="146" width="12" height="22" rx="4" fill={goods[1]} />
        <rect x="96" y="168" width="3" height="10" fill="#451a03" />
        <rect x="201" y="168" width="3" height="10" fill="#451a03" />
      </g>
    )}
    {/* 4 sehpa */}
    {has(4) && (
      <g data-good="">
        <rect x="126" y="170" width="48" height="4" rx="2" fill="#78350f" />
        <rect x="130" y="174" width="3" height="8" fill="#451a03" />
        <rect x="167" y="174" width="3" height="8" fill="#451a03" />
        <rect x="146" y="164" width="6" height="6" rx="1" fill="#e5e7eb" />
      </g>
    )}
    {/* 5 berjer */}
    {has(5) && (
      <g data-good="">
        <rect x="222" y="140" width="34" height="26" rx="6" fill={goods[1]} />
        <rect x="218" y="154" width="42" height="14" rx="5" fill={goods[1]} />
        <rect x="224" y="168" width="3" height="10" fill="#451a03" />
        <rect x="251" y="168" width="3" height="10" fill="#451a03" />
      </g>
    )}
    {/* 6 kitaplık */}
    {has(6) && (
      <g data-good="">
        <rect x="222" y="94" width="48" height="40" fill="#78350f" />
        {[0, 1].map((r) =>
          Array.from({ length: 7 }).map((_, k) => (
            <rect key={`${r}${k}`} x={225 + k * 6} y={97 + r * 19} width="5" height="15" fill={['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed'][(k + r) % 5]} />
          ))
        )}
      </g>
    )}
    {/* 7 saksı bitkisi */}
    {has(7) && (
      <g data-good="">
        <path d="M184 182 l2 -12 h12 l2 12 z" fill="#b45309" />
        <path d="M192 170 q-10 -12 -4 -22 q4 10 4 22 q0 -16 8 -24 q2 14 -8 24" fill="#16a34a" />
      </g>
    )}
    <Closed x={22} y={86} w={256} h={GROUND - 86} lit={lit} />
    <Door x={288} y={96} w={50} h={GROUND - 96} frame="#713f12" lit={lit} />
  </g>
);

const Market: React.FC<Ctx> = ({ lit, has, goods }) => {
  const windowGoods = (wx: number, base: number) =>
    [108, 134, 160].map((sy, s) =>
      Array.from({ length: 4 }).map((_, g) => {
        const idx = base + s * 4 + g;
        const x = wx + 6 + g * 28;
        const shelf = <rect key={`sh${idx}`} x={x - 3} y={sy} width="28" height="3" fill="#94a3b8" />;
        if (!has(idx)) return shelf;
        const kind = (idx + s) % 3;
        const c = goods[(idx + g) % goods.length];
        return (
          <g key={idx}>
            {shelf}
            <g data-good="">
              {[0, 1, 2].map((k) =>
                kind === 0 ? (
                  <rect key={k} x={x + k * 7.5} y={sy - 14} width="6.5" height="14" rx="1" fill={c} />
                ) : kind === 1 ? (
                  <rect key={k} x={x + k * 7.5} y={sy - 9} width="6.5" height="9" rx="2.5" fill={c} stroke="#fff" strokeWidth="0.6" />
                ) : (
                  <g key={k}>
                    <rect x={x + k * 7.5 + 1} y={sy - 15} width="4.5" height="15" rx="2" fill={c} />
                    <rect x={x + k * 7.5 + 2.2} y={sy - 18} width="2" height="3" fill="#111827" />
                  </g>
                )
              )}
            </g>
          </g>
        );
      })
    );
  return (
    <g>
      <rect x="8" y="50" width="344" height={GROUND - 50} fill="#f0fdfa" />
      <rect x="8" y="50" width="344" height="30" fill="#0d9488" />
      <rect x="8" y="80" width="344" height="5" fill="#134e4a" />
      <g transform="translate(116 57)">
        <path d="M0 2 h4 l3 11 h12 l3 -8 h-16" stroke="#fff" strokeWidth="2" fill="none" />
        <circle cx="9" cy="16" r="1.8" fill="#fff" />
        <circle cx="18" cy="16" r="1.8" fill="#fff" />
      </g>
      <text x="196" y="72" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="19" letterSpacing="2.5" fill="#fff">
        MARKET
      </text>
      {[18, 220].map((wx, w) => (
        <g key={wx}>
          <rect x={wx} y="90" width="122" height="88" fill={glass(lit, true)} stroke="#134e4a" strokeWidth="3" />
          {windowGoods(wx, w * 12)}
          <Closed x={wx} y={90} w={122} h={88} lit={lit} />
        </g>
      ))}
      {/* indirim afişi */}
      <rect x="112" y="94" width="26" height="18" rx="2" fill="#dc2626" transform="rotate(6 125 103)" />
      <text x="125" y="107" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="10" fill="#fff" transform="rotate(6 125 103)">
        %30
      </text>
      {/* otomatik kapı */}
      <rect x="148" y="92" width="64" height={GROUND - 92} fill="#134e4a" />
      <rect x="152" y="96" width="27" height={GROUND - 96} fill={glass(lit, true)} />
      <rect x="181" y="96" width="27" height={GROUND - 96} fill={glass(lit, true)} />
      {!lit && <rect x="152" y="96" width="56" height={GROUND - 96} fill="#020617" opacity="0.42" />}
      {/* alışveriş arabası */}
      <g stroke="#475569" strokeWidth="1.6" fill="none">
        <path d="M228 166 h4 l4 14 h18 l4 -11 h-24" />
        <path d="M237 169 l2 8 M243 169 v11 M249 169 l-1 11" strokeWidth="0.8" />
      </g>
      <circle cx="239" cy="184" r="2.2" fill="#475569" />
      <circle cx="253" cy="184" r="2.2" fill="#475569" />
    </g>
  );
};

const Car: React.FC<{ x: number; y: number; c: string; lit: boolean; tag?: string }> = ({ x, y, c, lit, tag }) => (
  <g data-good="">
    <path d={`M${x} ${y} v-10 q0 -4 5 -5 l14 -2 l14 -11 h28 l14 11 l10 2 q4 1 4 6 v9 z`} fill={c} />
    <path d={`M${x + 22} ${y - 18} l11 -9 h12 v9 z M${x + 49} ${y - 18} v-9 h11 l10 9 z`} fill={lit ? '#bfdbfe' : '#1e293b'} />
    <rect x={x + 2} y={y - 10} width="5" height="3" rx="1" fill="#fde68a" />
    <rect x={x + 81} y={y - 10} width="4" height="3" rx="1" fill="#ef4444" />
    {[18, 70].map((dx) => (
      <g key={dx}>
        <circle cx={x + dx} cy={y} r="8" fill="#111827" />
        <circle cx={x + dx} cy={y} r="3.5" fill="#cbd5e1" />
      </g>
    ))}
    {tag && (
      <g>
        <rect x={x + 34} y={y - 15} width="22" height="8" rx="1.5" fill="#fff" />
        <text x={x + 45} y={y - 9} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="6.5" fill="#dc2626">
          {tag}
        </text>
      </g>
    )}
  </g>
);

const Galeri: React.FC<Ctx> = ({ lit, has, goods }) => (
  <g>
    <rect x="8" y="54" width="236" height={GROUND - 54} fill="#1e293b" />
    <rect x="8" y="54" width="236" height="28" fill="#0f172a" />
    <rect x="8" y="80" width="236" height="3" fill="#d4a017" />
    <text x="126" y="75" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="19" letterSpacing="4" fill="#fff">
      GALERİ
    </text>
    <rect x="16" y="88" width="220" height={GROUND - 88} fill={glass(lit, true)} />
    <rect x="16" y={GROUND - 6} width="220" height="6" fill="#cbd5e1" />
    {lit &&
      [60, 160].map((x) => <path key={x} d={`M${x - 4} 90 L${x - 34} 182 L${x + 34} 182 L${x + 4} 90 z`} fill="#fff" opacity="0.35" />)}
    {has(0) && <Car x={20} y={178} c={goods[0]} lit={lit} tag="₺" />}
    {has(1) && <Car x={124} y={178} c={goods[1]} lit={lit} tag="₺" />}
    <Closed x={16} y={88} w={220} h={GROUND - 88} lit={lit} shutter={false} />
    {[16, 88, 162, 236].map((x) => (
      <rect key={x} x={x - 2} y="88" width="4" height={GROUND - 88} fill="#0f172a" />
    ))}
    {/* açık hava sergisi + bayraklar */}
    <rect x="344" y="70" width="3" height={GROUND - 70} fill="#64748b" />
    <path d="M244 84 Q294 100 345 72" stroke="#64748b" fill="none" />
    {Array.from({ length: 8 }).map((_, i) => {
      const t = (i + 0.5) / 8;
      const x = 244 + t * 101;
      const y = (1 - t) * (1 - t) * 84 + 2 * (1 - t) * t * 100 + t * t * 72;
      return <path key={i} d={`M${x - 4} ${y} h8 l-4 9 z`} fill={['#dc2626', '#facc15', '#2563eb', '#16a34a'][i % 4]} />;
    })}
    {has(2) && <Car x={252} y={178} c={goods[2]} lit={lit} tag="₺" />}
  </g>
);

const SCENES: Record<ShopType, React.FC<Ctx>> = {
  BUFE: Bufe,
  MANAV: Manav,
  KAFE: Kafe,
  GIYIM_MAGAZASI: Giyim,
  ELEKTRONIK_MAGAZASI: Elektronik,
  MOBILYA_MAGAZASI: Mobilya,
  MARKET: Market,
  OTOMOBIL_GALERISI: Galeri,
};

/** Karışık doldurma sırası: i. yerin sırası (boşluklar rafın tek ucunda toplanmasın). */
function slotRank(i: number, n: number): number {
  let step = 7;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  while (gcd(step, n) !== 1) step++;
  return (i * step) % n;
}

export interface ShopSceneProps {
  shopType: ShopType;
  /** Raf doluluğu 0–1 */
  fillRatio: number;
  /** Açıkken gündüz/ışıklar yanık, kapalıyken gece/kepenk */
  open: boolean;
  goods: string[];
  /** Üstteki gökyüzü şeridini kırp (küçük kartlar için) */
  cropSky?: boolean;
  className?: string;
  label?: string;
}

export const ShopScene: React.FC<ShopSceneProps> = ({ shopType, fillRatio, open, goods, cropSky, className, label }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const ratio = Math.max(0, Math.min(1, Number.isFinite(fillRatio) ? fillRatio : 0));
  const n = SCENE_SLOTS[shopType] ?? SCENE_SLOTS.BUFE;
  const filled = Math.round(ratio * n);
  const has = (i: number) => slotRank(i, n) < filled;
  const Scene = SCENES[shopType] ?? Bufe;
  const top = cropSky ? 44 : 0;
  return (
    <svg
      viewBox={`0 ${top} ${SCENE_W} ${SCENE_H - top}`}
      className={className ?? 'block w-full h-auto'}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      data-scene={shopType}
    >
      <Sky lit={open} uid={uid} />
      <Sidewalk />
      <Scene lit={open} has={has} goods={goods} uid={uid} />
    </svg>
  );
};
