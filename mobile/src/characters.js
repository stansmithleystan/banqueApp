// Personnages animés du reste à vivre, partagés entre le web et le mobile.
// Chaque nœud : formes SVG (viewBox 0 0 200 220), pivot de rotation, enfants
// et une animation décrite par des images clés { tx, ty, rot, sx, sy, op }.

export const VIEW = { w: 200, h: 220 };

const INK = '#0b0b0b';
const O = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };
const rect = (x, y, width, height, fill, extra) => ['rect', { x, y, width, height, rx: 4, fill, ...O, ...extra }];
const circle = (cx, cy, r, fill, extra) => ['circle', { cx, cy, r, fill, ...O, ...extra }];
const ellipse = (cx, cy, rx, ry, fill, extra) => ['ellipse', { cx, cy, rx, ry, fill, ...O, ...extra }];
const path = (d, fill, extra) => ['path', { d, fill, ...O, ...extra }];
const line = (d, extra) => ['path', { d, fill: 'none', ...O, ...extra }];
// Bras : un trait épais cerné de noir
const limb = (d, color) => [
  ['path', { d, fill: 'none', stroke: INK, strokeWidth: 20, strokeLinecap: 'round' }],
  ['path', { d, fill: 'none', stroke: color, strokeWidth: 14, strokeLinecap: 'round' }],
];
const NO = { stroke: 'none' };

const shadow = { id: 'shadow', pivot: [100, 204], shapes: [ellipse(100, 204, 54, 7, 'rgba(11,11,11,0.18)', NO)] };

/* ---------- Le mendiant : reste à vivre trop bas ---------- */
const B = { skin: '#f1c9a0', coat: '#8b5a2b', pants: '#5a5f6b', scarf: '#c4231b' };

export const BEGGAR = {
  id: 'beggar',
  turn: { from: -14, to: 14, dur: 4000 },
  message: 'Une petite pièce ? Ton reste à vivre est trop bas.',
  label: 'Un mendiant tend son gobelet : ton reste à vivre est trop bas',
  nodes: [
    { ...shadow, anim: { dur: 1600, frames: [{ sx: 1 }, { sx: 0.96 }] } },
    {
      id: 'legs',
      shapes: [
        rect(78, 145, 18, 52, B.pants), rect(104, 145, 18, 52, B.pants),
        rect(106, 166, 10, 10, '#a88b5c', { strokeWidth: 2 }),
        ellipse(85, 199, 15, 7, '#3b2a1e'), ellipse(117, 199, 15, 7, '#3b2a1e'),
        circle(129, 198, 3, B.skin, { strokeWidth: 2 }),
      ],
    },
    {
      id: 'upper',
      pivot: [100, 150],
      anim: { dur: 1600, frames: [{ ty: 0, sy: 1 }, { ty: 2, sy: 0.98 }] },
      children: [
        { id: 'armL', pivot: [74, 102], anim: { dur: 2000, frames: [{ rot: -3 }, { rot: 4 }] }, shapes: [...limb('M74 102 Q62 124 68 146', B.coat), circle(68, 150, 7, B.skin)] },
        {
          id: 'body',
          shapes: [
            path('M70 96 Q100 84 130 96 L138 152 L130 160 L122 152 L112 161 L102 152 L92 160 L82 152 L72 160 L62 152 Z', B.coat),
            rect(110, 116, 14, 12, '#b08850', { strokeWidth: 2 }),
            line('M112 120 L122 120 M112 124 L122 124', { strokeWidth: 1.5 }),
            path('M86 100 L80 124 L91 121 L95 103 Z', B.scarf),
            path('M78 92 Q100 104 122 92 L121 101 Q100 113 79 101 Z', B.scarf),
          ],
        },
        {
          id: 'head',
          pivot: [100, 92],
          anim: { dur: 2400, frames: [{ rot: -6 }, { rot: 5 }] },
          shapes: [
            circle(72, 66, 7, B.skin), circle(128, 66, 7, B.skin),
            circle(100, 62, 28, B.skin),
            ellipse(100, 78, 19, 10, '#d9ab84', NO),
            circle(90, 61, 9, '#fff'), circle(111, 61, 9, '#fff'),
            circle(91, 65, 3.5, INK, NO), circle(110, 65, 3.5, INK, NO),
            line('M80 53 L95 47 M120 53 L105 47'),
            ellipse(100, 71, 5, 4, '#e6a57e', { strokeWidth: 2.5 }),
            line('M89 84 Q100 76 111 84'),
            path('M72 50 Q100 14 128 50 Z', '#2e6f8e'),
            rect(69, 44, 62, 11, '#245a73'),
            circle(110, 33, 4, B.skin, { strokeWidth: 2 }),
          ],
          children: [
            { id: 'tear', anim: { dur: 1800, loop: true, frames: [{ ty: 0, op: 0 }, { ty: 0, op: 1 }, { ty: 18, op: 0 }] }, shapes: [path('M84 69 Q80 76 84 79 Q88 76 84 69 Z', '#7cc7ff', { strokeWidth: 2 })] },
          ],
        },
        {
          id: 'armR',
          pivot: [126, 102],
          anim: { dur: 320, frames: [{ rot: -7 }, { rot: 7 }] },
          shapes: [
            ...limb('M126 102 Q140 120 146 130', B.coat),
            path('M142 116 L164 116 L160 144 L146 144 Z', '#b0b6bf'),
            ellipse(153, 116, 11, 3.5, '#d6dbe1'),
            circle(145, 132, 7, B.skin),
          ],
        },
      ],
    },
    {
      id: 'coin',
      pivot: [153, 40],
      anim: { dur: 2600, loop: true, frames: [{ ty: 0, op: 0, sx: 1 }, { ty: 4, op: 1, sx: -1 }, { ty: 40, op: 1, sx: 1 }, { ty: 74, op: 1, sx: -1 }, { ty: 76, op: 0, sx: 1 }, { ty: 76, op: 0, sx: 1 }] },
      shapes: [circle(153, 40, 8, '#f4c430'), line('M153 35 L153 45', { stroke: '#a87d10', strokeWidth: 2 })],
    },
  ],
};

/* ---------- L'homme riche : belle marge ---------- */
const R = { skin: '#6b4226', jacket: '#2bb673', pants: '#1a1a1a', gold: '#f4c430' };
const bill = (id, x, delay) => ({
  id,
  pivot: [x + 11, 16],
  anim: { dur: 2400, delay, loop: true, frames: [{ ty: 0, rot: -30, op: 0 }, { ty: 24, rot: 0, op: 1 }, { ty: 150, rot: 40, op: 1 }, { ty: 190, rot: 70, op: 0 }] },
  shapes: [rect(x, 10, 22, 12, '#7ed39a', { strokeWidth: 2, rx: 2 }), circle(x + 11, 16, 3, R.jacket, NO)],
});

export const RICH = {
  id: 'rich',
  turn: { from: -22, to: 22, dur: 1200 },
  message: 'Belle marge ! Ton reste à vivre danse de joie.',
  label: 'Un homme riche sourit et danse : ton reste à vivre est confortable',
  nodes: [
    bill('bill1', 24, 0), bill('bill2', 154, 800), bill('bill3', 88, 1600),
    { ...shadow, anim: { dur: 300, frames: [{ sx: 1 }, { sx: 0.84 }] } },
    { id: 'legL', pivot: [88, 146], anim: { dur: 300, frames: [{ rot: 0 }, { rot: -18 }] }, shapes: [rect(80, 146, 17, 48, R.pants), ellipse(86, 198, 15, 7, INK), ellipse(81, 195, 4, 2, '#fff', NO)] },
    { id: 'legR', pivot: [112, 146], anim: { dur: 300, frames: [{ rot: 14 }, { rot: 0 }] }, shapes: [rect(103, 146, 17, 48, R.pants), ellipse(116, 198, 15, 7, INK), ellipse(121, 195, 4, 2, '#fff', NO)] },
    {
      id: 'upper',
      pivot: [100, 150],
      anim: { dur: 300, frames: [{ ty: 0, rot: -4 }, { ty: -8, rot: 4 }] },
      children: [
        {
          id: 'armL',
          pivot: [74, 100],
          anim: { dur: 300, frames: [{ rot: -20 }, { rot: 16 }] },
          shapes: [
            ...limb('M74 100 Q58 82 54 60', R.jacket),
            path('M38 40 L54 22 L68 32 L52 50 Z', '#7ed39a', { strokeWidth: 2 }),
            path('M44 46 L64 30 L74 42 L54 56 Z', '#7ed39a', { strokeWidth: 2 }),
            circle(59, 43, 3, R.jacket, NO),
            circle(54, 56, 7, R.skin),
          ],
        },
        {
          id: 'body',
          shapes: [
            path('M70 98 Q100 86 130 98 L134 150 Q100 156 66 150 Z', R.jacket),
            path('M89 92 L100 118 L111 92 Z', '#fff'),
            line('M89 92 L96 122 M111 92 L104 122', { strokeWidth: 2.5 }),
            path('M91 95 L100 100 L91 105 Z', R.gold, { strokeWidth: 2 }),
            path('M109 95 L100 100 L109 105 Z', R.gold, { strokeWidth: 2 }),
            circle(100, 130, 2.5, INK, NO), circle(100, 141, 2.5, INK, NO),
            path('M114 108 L126 108 L120 115 Z', R.gold, { strokeWidth: 2 }),
          ],
        },
        {
          id: 'head',
          pivot: [100, 90],
          anim: { dur: 600, frames: [{ rot: -10 }, { rot: 10 }] },
          shapes: [
            circle(72, 64, 7, R.skin), circle(128, 64, 7, R.skin),
            circle(100, 60, 28, R.skin),
            path('M72 54 Q72 30 100 30 Q128 30 128 54 Q118 42 100 42 Q82 42 72 54 Z', '#1a1a1a'),
            line('M82 47 Q90 42 97 47 M103 47 Q110 42 118 47'),
            line('M83 59 Q90 51 97 59 M103 59 Q110 51 117 59', { strokeWidth: 3.5 }),
            ellipse(81, 69, 5, 3, '#8a5232', NO), ellipse(119, 69, 5, 3, '#8a5232', NO),
            ellipse(100, 66, 5, 4, '#4e2f1a', { strokeWidth: 2.5 }),
            path('M84 72 Q100 95 116 72 Z', '#6e1b1b'),
            path('M86 73 L114 73 Q112 79 100 79 Q88 79 86 73 Z', '#fff', { strokeWidth: 2 }),
          ],
        },
        {
          id: 'armR',
          pivot: [126, 100],
          anim: { dur: 300, frames: [{ rot: 16 }, { rot: -20 }] },
          shapes: [...limb('M126 100 Q144 82 148 60', R.jacket), circle(148, 56, 7, R.skin)],
        },
      ],
    },
  ],
};

// Quel personnage afficher pour un résumé donné (null : marge moyenne, pas de personnage)
export const characterFor = (sum) => (sum.mood === 'broke' ? BEGGAR : sum.mood === 'rich' ? RICH : null);
