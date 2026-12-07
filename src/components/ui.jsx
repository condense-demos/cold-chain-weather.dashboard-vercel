import { LEVEL } from '../lib/format.js';

export const Section = ({ title, right, children, className = '', id }) => (
  <section id={id} className={`scroll-mt-24 ${className}`}>
    <div className="mb-3 flex items-end justify-between">
      <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
      {right}
    </div>
    {children}
  </section>
);

export const Card = ({ children, className = '' }) => <div className={`card p-5 ${className}`}>{children}</div>;

export const RiskBadge = ({ level, score }) => {
  const L = LEVEL[level] ?? LEVEL.LOW;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-bold text-white ${L.chip}`}>
      {score !== undefined ? score : L.label}{score !== undefined && <span className="font-medium opacity-90">· {L.label}</span>}
    </span>
  );
};

export function Gauge({ score, level, size = 132 }) {
  const L = LEVEL[level] ?? LEVEL.LOW;
  const r = 46, c = 2 * Math.PI * r, arc = c * 0.75;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Risk score ${score}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${arc} ${c}`} transform="rotate(135 60 60)" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={L.color} strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(arc * score) / 100} ${c}`} transform="rotate(135 60 60)" style={{ transition: 'stroke-dasharray .6s, stroke .6s' }} />
      <text x="60" y="63" textAnchor="middle" fill="#111827" style={{ font: '900 30px Roboto, sans-serif' }}>{score}</text>
      <text x="60" y="82" textAnchor="middle" fill={L.color} style={{ font: '700 10px Roboto, sans-serif', letterSpacing: '.08em' }}>{L.label.toUpperCase()}</text>
    </svg>
  );
}

export function Bar({ label, value, max = 100, color = '#ffc933' }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="text-gray-500">{label}</span><span className="font-bold text-ink">{value}</span></div>
      <div className="h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} /></div>
    </div>
  );
}

/** Line chart with an optional safe-range band (used for cargo temperature). Values are in display units. */
export function LineChart({ points, band, height = 120, color = '#2563eb' }) {
  const w = 320;
  const ys = points.map((p) => p.v).filter((v) => v != null);
  if (ys.length < 2) return <div className="grid h-[120px] place-items-center text-xs text-gray-400">Collecting data…</div>;
  let lo = Math.min(...ys, band ? band[0] : Infinity), hi = Math.max(...ys, band ? band[1] : -Infinity);
  const pad = (hi - lo || 1) * 0.15; lo -= pad; hi += pad;
  const x = (i) => (i / (points.length - 1)) * w;
  const y = (v) => height - 6 - ((v - lo) / (hi - lo)) * (height - 12);
  const d = points.map((p, i) => (p.v == null ? '' : `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`)).join(' ');
  const last = points[points.length - 1].v;
  const out = band && (last > band[1] || last < band[0]);
  const stroke = out ? '#dc2626' : color;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" preserveAspectRatio="none">
      {band && <rect x="0" y={y(band[1])} width={w} height={Math.max(0, y(band[0]) - y(band[1]))} fill="#16a34a" opacity=".10" />}
      {band && [band[0], band[1]].map((b) => <line key={b} x1="0" x2={w} y1={y(b)} y2={y(b)} stroke="#16a34a" strokeOpacity=".5" strokeDasharray="3 4" />)}
      <path d={`${d} L${w},${height} L0,${height} Z`} fill={stroke} opacity=".07" />
      <path d={d} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx={x(points.length - 1)} cy={y(last)} r="4" fill={stroke} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
