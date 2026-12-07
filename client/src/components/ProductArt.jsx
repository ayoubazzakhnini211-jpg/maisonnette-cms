/**
 * Illustrations « studio » originales, une par produit du catalogue.
 * Elles servent tant qu'aucune photo n'est renseignée dans l'admin.
 * Repère commun : viewBox 400×400, produit posé à y = 322.
 */
import { useId } from 'react';

const INK = '#2a302c';
const GREEN = '#205c49';
const SAGE = '#9db8aa';

const ART = {
  'brosse-rotative-electrique': (g) => (
    <>
      <path d="M163 278 286 84" stroke={g('white')} strokeWidth="25" strokeLinecap="round" />
      <path d="M163 278 286 84" stroke="#000" strokeOpacity=".05" strokeWidth="8" strokeLinecap="round" transform="translate(7 5)" />
      <path d="M252 138 290 78" stroke={GREEN} strokeWidth="34" strokeLinecap="round" />
      <circle cx="262" cy="122" r="5" fill="#fff" />
      <path d="M92 294c0-8 29-15 65-15s65 7 65 15v10h-130z" fill="#e9e6df" />
      {Array.from({ length: 27 }, (_, i) => <path key={i} d={`M${96 + i * 4.7} 300l${(i - 13) * 0.5} 22`} stroke={i % 3 ? SAGE : GREEN} strokeWidth="3.2" strokeLinecap="round" />)}
      <ellipse cx="157" cy="293" rx="65" ry="15" fill={g('white')} />
      <rect x="146" y="262" width="30" height="28" rx="9" fill={GREEN} transform="rotate(32 161 276)" />
      <ellipse cx="291" cy="311" rx="35" ry="10" fill={g('white')} />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${262 + i * 4.8} 314v10`} stroke={SAGE} strokeWidth="3" strokeLinecap="round" />)}
      <rect x="280" y="295" width="22" height="13" rx="5" fill={GREEN} />
    </>
  ),
  'pommeau-de-douche-filtrant': (g) => (
    <>
      <rect x="178" y="296" width="44" height="26" rx="5" fill={g('chrome')} />
      <rect x="172" y="170" width="56" height="130" rx="16" fill="#fff" fillOpacity=".55" stroke="#fff" strokeWidth="2" />
      {Array.from({ length: 54 }, (_, i) => <circle key={i} cx={183 + (i % 5) * 8.4 + ((i / 5) % 2 | 0) * 3} cy={196 + Math.floor(i / 5) * 9.4} r="4.6" fill={['#d8c3a0', '#efe9dc', SAGE, '#b99d78'][(i * 7) % 4]} />)}
      <rect x="181" y="176" width="7" height="118" rx="3.5" fill="#fff" fillOpacity=".65" />
      <rect x="170" y="164" width="60" height="18" rx="6" fill={g('chrome')} />
      <path d="M184 166c0-30-8-34-24-52h80c-16 18-24 22-24 52z" fill={g('chrome')} />
      <ellipse cx="200" cy="104" rx="66" ry="36" fill={g('chrome')} />
      <ellipse cx="200" cy="101" rx="54" ry="27" fill="#eef0ee" />
      {[[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785) * 18, Math.sin(i * 0.785) * 9]), ...Array.from({ length: 14 }, (_, i) => [Math.cos(i * 0.449) * 38, Math.sin(i * 0.449) * 18])].map(([x, y], i) => <circle key={i} cx={200 + x} cy={101 + y} r="2.4" fill="#6f7975" />)}
    </>
  ),
  'nettoyeur-vapeur-portable': (g) => (
    <>
      <path d="M108 190c0-48 26-70 82-70h22c36 0 54 18 54 46" fill="none" stroke={GREEN} strokeWidth="24" strokeLinecap="round" />
      <path d="M96 218c0-34 22-48 62-48h92c34 0 52 22 52 56v62c0 22-14 34-36 34H130c-22 0-34-12-34-34z" fill={g('white')} />
      <path d="M96 262h206v26c0 22-14 34-36 34H130c-22 0-34-12-34-34z" fill={GREEN} />
      <path d="M298 204h30l34 14v14l-34 8h-30z" fill={INK} />
      <rect x="168" y="156" width="46" height="18" rx="9" fill={INK} />
      <circle cx="150" cy="222" r="16" fill="none" stroke={SAGE} strokeWidth="4" />
      <circle cx="150" cy="222" r="4" fill={GREEN} />
      <path d="M368 214c14-8 2-22 18-32M372 228c18-2 20-14 34-14M368 240c14 8 6 20 22 28" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".85" />
    </>
  ),
  'organiseurs-de-frigo-transparents-set': () => {
    const bin = (x, y, w, h) => (
      <g>
        <rect x={x} y={y} width={w} height={h} rx="12" fill="#fff" fillOpacity=".32" stroke="#fff" strokeWidth="3" />
        <rect x={x - 5} y={y - 5} width={w + 10} height="11" rx="5.5" fill="#fff" fillOpacity=".85" />
        <rect x={x + w / 2 - 22} y={y + 12} width="44" height="9" rx="4.5" fill="#8f9b95" fillOpacity=".35" />
      </g>
    );
    return (
      <>
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={128 + i * 48} cy="297" r="23" fill={i % 2 ? '#e3bd4f' : '#eccb62'} />)}
        {bin(94, 258, 212, 64)}
        {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={128 + i * 28} cy={226 - (i % 2) * 9} rx="19" ry="26" fill={i % 2 ? '#7fa36b' : '#5f8a55'} />)}
        {bin(106, 194, 188, 58)}
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={146 + i * 30} y="128" width="20" height="56" rx="8" fill={['#b9533d', '#d98c4a', GREEN, '#b9533d'][i]} /><rect x={151 + i * 30} y="116" width="10" height="14" rx="3" fill={INK} /></g>)}
        {bin(126, 142, 148, 46)}
      </>
    );
  },
  'sacs-sous-vide-pompe-electrique': (g) => (
    <>
      {[[296, '#6f8f80'], [264, '#c9b79a'], [232, '#e9e4da']].map(([y, c], i) => (
        <g key={y}>
          <rect x={72 + i * 8} y={y - 4} width="208" height="32" rx="10" fill="#fff" fillOpacity=".5" stroke="#fff" strokeWidth="2" />
          <rect x={92 + i * 8} y={y + 2} width="168" height="20" rx="10" fill={c} />
          <path d={`M${106 + i * 8} ${y + 8}h132M${112 + i * 8} ${y + 15}h116`} stroke="#000" strokeOpacity=".09" strokeWidth="2" />
          <rect x={74 + i * 8} y={y - 2} width="11" height="28" rx="3" fill={SAGE} />
        </g>
      ))}
      <circle cx="176" cy="240" r="9" fill={GREEN} />
      <rect x="300" y="226" width="56" height="96" rx="20" fill={g('white')} />
      <rect x="312" y="208" width="32" height="24" rx="8" fill={GREEN} />
      <circle cx="328" cy="262" r="7" fill={GREEN} />
      <rect x="300" y="296" width="56" height="5" fill={SAGE} />
    </>
  ),
  'lampe-murale-led-sans-fil': (g) => (
    <>
      <path d="M170 140 96 20h208l-74 120z" fill={g('glowUp')} />
      <path d="M170 238 92 380h216l-78-142z" fill={g('glowDown')} />
      <rect x="164" y="136" width="72" height="106" rx="14" fill={g('brass')} />
      <rect x="170" y="132" width="60" height="8" rx="4" fill="#fff4d6" />
      <rect x="170" y="238" width="60" height="8" rx="4" fill="#fff4d6" />
      <circle cx="200" cy="189" r="8" fill="#fff4d6" fillOpacity=".9" />
    </>
  ),
  'organiseur-coulissant-sous-l-evier': (g) => (
    <>
      <path d="M104 112v210M296 112v210M104 112h192" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      {[[134, 74, 26, GREEN], [168, 90, 30, '#f4f2ec'], [208, 62, 34, SAGE], [250, 82, 26, '#c9a77a']].map(([x, h, w, c]) => (
        <g key={x}><rect x={x} y={196 - h} width={w} height={h} rx="9" fill={c} /><rect x={x + w / 2 - 6} y={184 - h} width="12" height="14" rx="3" fill={INK} /></g>
      ))}
      <rect x="92" y="188" width="216" height="38" rx="8" fill={g('white')} />
      <rect x="174" y="200" width="52" height="7" rx="3.5" fill={INK} />
      {[[128, 54, 40, '#e9e4da'], [176, 40, 52, '#c9a77a'], [236, 62, 34, GREEN]].map(([x, h, w, c]) => <rect key={x} x={x} y={292 - h} width={w} height={h} rx="10" fill={c} />)}
      <rect x="84" y="282" width="232" height="40" rx="8" fill={g('white')} />
      <rect x="174" y="295" width="52" height="7" rx="3.5" fill={INK} />
    </>
  ),
  'rouleau-anti-poils-reutilisable': (g) => (
    <g transform="rotate(-28 200 215)">
      <path d="M200 208v34" stroke={INK} strokeWidth="18" />
      <rect x="178" y="236" width="44" height="118" rx="22" fill={g('green')} />
      <rect x="189" y="262" width="8" height="66" rx="4" fill="#fff" fillOpacity=".25" />
      <rect x="104" y="118" width="192" height="96" rx="26" fill={g('white')} />
      <rect x="132" y="130" width="136" height="72" rx="8" fill="#a8483c" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${140 + i * 12} 134v64`} stroke="#fff" strokeOpacity=".16" strokeWidth="3" />)}
    </g>
  ),
  'diffuseur-effet-flamme': (g) => (
    <>
      <ellipse cx="200" cy="170" rx="96" ry="104" fill={g('halo')} />
      <path d="M200 74c8 42 52 62 52 108 0 34-22 54-52 54s-52-20-52-54c0-28 18-40 22-62 14 12 14 24 14 34 16-18 22-48 16-80z" fill={g('flame')} />
      <path d="M202 150c4 22 24 32 24 54 0 17-10 28-26 28s-26-11-26-28c0-18 20-28 28-54z" fill="#ffe3a8" />
      <path d="M118 236h164v62c0 15-12 24-30 24H148c-18 0-30-9-30-24z" fill={g('dark')} />
      <ellipse cx="200" cy="236" rx="82" ry="14" fill="#3a423d" />
      <ellipse cx="200" cy="236" rx="50" ry="6" fill="#f0a35a" fillOpacity=".8" />
      <circle cx="200" cy="290" r="6" fill={SAGE} />
    </>
  ),
  'machine-sous-vide-pour-aliments': (g) => (
    <>
      <rect x="66" y="198" width="268" height="70" rx="20" fill={g('dark')} />
      <rect x="66" y="238" width="268" height="40" rx="12" fill={g('white')} />
      <rect x="100" y="214" width="130" height="8" rx="4" fill="#fff" fillOpacity=".18" />
      {[268, 288, 308].map((x, i) => <circle key={x} cx={x} cy="218" r="6" fill={i ? '#8d968f' : SAGE} />)}
      <path d="M112 268h176l14 52H98z" fill="#fff" fillOpacity=".55" stroke="#fff" strokeWidth="2.5" />
      <path d="M118 278h164" stroke={GREEN} strokeWidth="3" strokeDasharray="2 5" />
      <ellipse cx="164" cy="299" rx="36" ry="14" fill="#a8483c" />
      <path d="M142 299c12-8 28-8 44 0" fill="none" stroke="#f0cfc4" strokeWidth="3" />
      {[222, 242, 262].map((x, i) => <circle key={x} cx={x} cy={300 + (i % 2) * 5} r="11" fill={i % 2 ? '#7fa36b' : '#5f8a55'} />)}
    </>
  ),
};

const grad = (id, stops, vertical) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
    {stops.map(([o, c, a = 1]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
  </linearGradient>
);

export const hasArt = (slug) => Boolean(ART[slug]);

export default function ProductArt({ slug, label, variant }) {
  const uid = useId().replace(/:/g, '');
  const g = (name) => `url(#${uid}${name})`;
  const thumb = variant === 'sm' || variant === 'xs';
  const hero = variant === 'hero';
  const wallOnly = slug === 'lampe-murale-led-sans-fil';

  return (
    <svg className="product-art" viewBox={thumb ? '56 66 288 288' : '0 0 400 400'} role="img" aria-label={label}>
      <defs>
        {grad(`${uid}white`, [[0, '#ffffff'], [0.55, '#f6f4ef'], [1, '#d9d5cb']])}
        {grad(`${uid}chrome`, [[0, '#e9ecea'], [0.35, '#ffffff'], [0.7, '#a9b1ad'], [1, '#c9cfcc']])}
        {grad(`${uid}green`, [[0, '#2d7560'], [1, '#16412f']])}
        {grad(`${uid}dark`, [[0, '#48514b'], [1, '#1d231f']])}
        {grad(`${uid}brass`, [[0, '#d9bd87'], [0.4, '#f0dcae'], [1, '#a6854f']])}
        {grad(`${uid}glowUp`, [[0, '#ffefc2', 0], [1, '#fff0c4', 0.95]], true)}
        {grad(`${uid}glowDown`, [[0, '#fff0c4', 0.95], [1, '#ffefc2', 0]], true)}
        {grad(`${uid}flame`, [[0, '#f3b35c'], [1, '#d9662f']], true)}
        <radialGradient id={`${uid}halo`}><stop offset="0" stopColor="#ffbe73" stopOpacity=".5" /><stop offset="1" stopColor="#ffbe73" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${uid}shadow`}><stop offset="0" stopColor="#3a2f1e" stopOpacity=".3" /><stop offset="1" stopColor="#3a2f1e" stopOpacity="0" /></radialGradient>
      </defs>

      {/* Décor : sol, et pour le hero une niche en arche avec un socle */}
      {!thumb && !hero && !wallOnly && <rect x="-800" y="292" width="2000" height="900" fill="#6b5a3c" fillOpacity=".07" />}
      {hero && (
        <>
          <path d="M62 360V172a138 138 0 0 1 276 0v188z" fill={SAGE} fillOpacity=".3" />
          <rect x="-800" y="338" width="2000" height="900" fill="#6b5a3c" fillOpacity=".09" />
          <path d="M70 322v34c0 12 58 22 130 22s130-10 130-22v-34z" fill="#ded6c7" />
          <ellipse cx="200" cy="322" rx="130" ry="20" fill="#f3eee4" />
        </>
      )}
      {!wallOnly && <ellipse cx="200" cy="322" rx={hero ? 118 : 150} ry="13" fill={g('shadow')} />}
      <g transform={slug === 'nettoyeur-vapeur-portable' ? 'translate(22 32) scale(.9)' : undefined}>{ART[slug](g)}</g>
    </svg>
  );
}
