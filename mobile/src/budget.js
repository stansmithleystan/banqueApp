// Logique métier du budget, indépendante de l'interface.

export const CATS = [
  { id: 'logement', n: 'Logement', c: '#0b0b0b', t: 'besoin', i: 'House' },
  { id: 'energie', n: 'Énergie & eau', c: '#3d3d3d', t: 'besoin', i: 'Zap' },
  { id: 'transport', n: 'Transport', c: '#5e5e5e', t: 'besoin', i: 'TrainFront' },
  { id: 'alim', n: 'Courses', c: '#7a7a7a', t: 'besoin', i: 'ShoppingCart' },
  { id: 'assur', n: 'Assurances & santé', c: '#959595', t: 'besoin', i: 'ShieldPlus' },
  { id: 'credit', n: 'Crédits', c: '#c4231b', t: 'besoin', i: 'Landmark' },
  { id: 'telecom', n: 'Téléphone & internet', c: '#2e6f8e', t: 'besoin', i: 'Smartphone' },
  { id: 'abos', n: 'Abonnements', c: '#6f5bd6', t: 'envie', i: 'Repeat' },
  { id: 'loisirs', n: 'Loisirs & sorties', c: '#d98a1f', t: 'envie', i: 'PartyPopper' },
  { id: 'autre', n: 'Autres', c: '#b0a99f', t: 'envie', i: 'Tag' },
];

export const REST_COLOR = '#2bb673';
export const REST_ICON = 'PiggyBank';

// Couleur lisible (noir ou blanc) sur une tuile de la couleur donnée
export const onColor = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.5 ? '#0b0b0b' : '#ffffff';
};

export const catOf = (id) => CATS.find((c) => c.id === id) || CATS[CATS.length - 1];

export const uid = () => Math.random().toString(36).slice(2, 9);

export const num = (v) => {
  const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// Formatage manuel : évite les écarts d'Intl entre moteurs JS.
export const eur = (v) => {
  const r = Math.round(v * 100) / 100;
  const neg = r < 0;
  const abs = Math.abs(r);
  const dec = abs % 1 ? 2 : 0;
  const [int, frac] = abs.toFixed(dec).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return `${neg ? '−' : ''}${grouped}${frac ? ',' + frac : ''}\u00a0€`;
};

export const pct = (v) => `${String(Math.round(v * 10) / 10).replace('.', ',')}\u00a0%`;

export const EMPTY = { incomes: [], charges: [], goal: 10 };

export function totals(state) {
  const rev = state.incomes.reduce((s, i) => s + num(i.a), 0);
  const chg = state.charges.reduce((s, i) => s + num(i.a), 0);
  const by = {};
  state.charges.forEach((c) => {
    by[c.cat] = (by[c.cat] || 0) + num(c.a);
  });
  return { rev, chg, rest: rev - chg, by };
}

export function summary(state) {
  const { rev, chg, rest, by } = totals(state);
  const goal = Math.max(0, Math.min(100, +state.goal || 0));
  const ep = (rev * goal) / 100;
  const rp = rev ? (rest / rev) * 100 : 0;

  let verdict;
  if (!rev) verdict = 'Commence par saisir ton revenu et tes charges juste en dessous.';
  else if (rest < 0) verdict = `Attention : tes charges dépassent ton revenu de ${eur(-rest)}. Regarde les pistes plus bas pour réduire tes dépenses.`;
  else if (rp < 10) verdict = `Il te reste ${eur(rest)} par mois. C'est serré : chaque charge réduite compte.`;
  else if (rp < 25) verdict = `Il te reste ${eur(rest)} par mois. Correct — mets de côté dès le début du mois pour épargner vraiment.`;
  else verdict = `Il te reste ${eur(rest)} par mois. Belle marge : automatise un virement d'épargne le jour de ta paie.`;

  const segs = CATS.filter((c) => by[c.id]).map((c) => ({ id: c.id, n: c.n, c: c.c, i: c.i, v: by[c.id] }));
  if (rest > 0) segs.push({ id: 'reste', n: 'Reste à vivre', c: REST_COLOR, i: REST_ICON, v: rest });
  const base = Math.max(rev, chg) || 1;
  const bar = segs.map((s) => ({ ...s, w: (s.v / base) * 100 }));
  const legend = [...segs].sort((a, b) => b.v - a.v).map((s) => ({ ...s, p: (s.v / (rev || base)) * 100 }));

  const left = rest - ep;
  const goalInfo = rev
    ? { ok: left >= 0, ep, year: ep * 12, left, leftPct: (left / rev) * 100, maxPct: (Math.max(0, rest) / rev) * 100 }
    : null;

  const besoin = CATS.filter((c) => c.t === 'besoin').reduce((s, c) => s + (by[c.id] || 0), 0);
  const envie = CATS.filter((c) => c.t === 'envie').reduce((s, c) => s + (by[c.id] || 0), 0);
  const rule = [
    ['Besoins (logement, factures, courses, crédits…)', besoin, 50, true],
    ['Envies (abonnements, loisirs, autres)', envie, 30, true],
    ['Épargne visée', ep, 20, false],
  ].map(([n, v, t, isMax]) => {
    const p = rev ? (v / rev) * 100 : 0;
    return { n, p, t, good: rev ? (isMax ? p <= t : p >= t) : null };
  });

  return { rev, chg, rest, rp, goal, ep, verdict, bar, legend, goalInfo, rule, tips: tips(rev, by, rest) };
}

export function tips(rev, by, rest) {
  const t = [];
  const share = (id) => (rev ? ((by[id] || 0) / rev) * 100 : 0);
  if (share('logement') > 33) t.push(['Logement au-dessus de 33 %', `Ton logement pèse ${pct(share('logement'))} du revenu. Vérifie ton droit aux APL sur caf.fr, ou envisage une colocation à terme.`]);
  if (by.abos) t.push(['Fais le tri dans tes abonnements', `Tu paies ${eur(by.abos)}/mois, soit ${eur(by.abos * 12)}/an. Résilie ceux que tu n'as pas utilisés ce mois-ci.`]);
  if (by.telecom > 30) t.push(['Forfait téléphone & box', 'Plus de 30 € par mois : les forfaits mobiles sans engagement démarrent sous 10 €. Compare avant de renouveler.']);
  if (by.assur) t.push(['Remets tes assurances en concurrence', 'Après un an, tu peux résilier assurance auto ou habitation à tout moment et souvent payer moins.']);
  if (by.credit && rev && share('credit') > 35) t.push(['Crédits trop lourds', "Tes crédits dépassent 35 % du revenu. Un conseiller ou la Banque de France peut t'aider à faire le point."]);
  if (by.loisirs) t.push(['Plafonne tes sorties', 'Fixe une enveloppe loisirs hebdomadaire en liquide ou sur une carte dédiée pour ne pas déborder.']);
  t.push(['Paie-toi en premier', "Programme un virement automatique vers ton livret le jour de ta paie : ce qui n'est pas sur le compte courant ne se dépense pas."]);
  t.push(['Courses : liste et budget fixe', 'Une liste et un budget fixe par semaine réduisent les achats impulsifs, souvent de 10 à 20 %.']);
  if (rest < 0) t.unshift(["Priorité : revenir à l'équilibre", 'Classe tes charges de la plus élevée à la plus basse et cherche d\'abord à réduire les deux plus grosses.']);
  return t.slice(0, 6);
}

export function demoState(goal = 10) {
  return {
    goal,
    incomes: [
      { id: uid(), n: 'Salaire net', a: '1850' },
      { id: uid(), n: "Prime d'activité", a: '120' },
    ],
    charges: [
      ['Loyer + charges', '650', 'logement'], ['Électricité', '55', 'energie'], ['Navigo', '86', 'transport'],
      ['Courses', '280', 'alim'], ['Assurance habitation', '15', 'assur'], ['Mutuelle', '35', 'assur'],
      ['Forfait mobile', '20', 'telecom'], ['Box internet', '30', 'telecom'], ['Streaming vidéo', '14', 'abos'],
      ['Musique', '11', 'abos'], ['Salle de sport', '30', 'abos'], ['Sorties & restos', '120', 'loisirs'],
    ].map(([n, a, cat]) => ({ id: uid(), n, a, cat })),
  };
}

export function sanitize(d) {
  if (!d || typeof d !== 'object') return EMPTY;
  return {
    incomes: Array.isArray(d.incomes) ? d.incomes.map((x) => ({ id: x.id || uid(), n: String(x.n ?? ''), a: String(x.a ?? '') })) : [],
    charges: Array.isArray(d.charges) ? d.charges.map((x) => ({ id: x.id || uid(), n: String(x.n ?? ''), a: String(x.a ?? ''), cat: catOf(x.cat).id })) : [],
    goal: Number.isFinite(+d.goal) ? +d.goal : 10,
  };
}
