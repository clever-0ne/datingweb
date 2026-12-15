/**
 * The "AI thinking" orb: rings turning at different speeds, red and blue
 * bodies orbiting, signal lines firing from the core, and a pulsing core with
 * three thinking dots. `beat` changes on every slide, restarting the burst.
 * Pure SVG + CSS, so it costs no JavaScript per frame.
 */
const NODES = [
  [200, 40], [338, 120], [338, 280], [200, 360], [62, 280], [62, 120],
];

export default function AiOrb({ beat = 0 }) {
  return (
    <div className="ax-orb" aria-hidden="true">
      <span className="ax-orb__haze ax-orb__haze--blue" />
      <span className="ax-orb__haze ax-orb__haze--red" />

      <svg className="ax-orb__svg" viewBox="0 0 400 400" role="presentation">
        <defs>
          <radialGradient id="axCore" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#7aa2ff" />
            <stop offset="55%" stopColor="#1640ff" />
            <stop offset="100%" stopColor="#0a1f8f" />
          </radialGradient>
          <linearGradient id="axRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1640ff" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#1640ff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#e82127" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* signal lines from the core to the outer nodes */}
        <g className="ax-orb__signals">
          {NODES.map(([x, y], i) => (
            <line key={i} x1="200" y1="200" x2={x} y2={y} style={{ animationDelay: `${i * 0.45}s` }} />
          ))}
        </g>

        <circle className="ax-orb__ring ax-orb__ring--outer" cx="200" cy="200" r="178" />
        <circle className="ax-orb__ring ax-orb__ring--mid" cx="200" cy="200" r="138" stroke="url(#axRing)" />
        <circle className="ax-orb__ring ax-orb__ring--inner" cx="200" cy="200" r="98" />

        {NODES.map(([x, y], i) => (
          <circle key={i} className="ax-orb__node" cx={x} cy={y} r="4" style={{ animationDelay: `${i * 0.45}s` }} />
        ))}

        {/* orbiting bodies */}
        <g className="ax-orb__orbit ax-orb__orbit--a"><circle cx="338" cy="200" r="11" className="is-red" /></g>
        <g className="ax-orb__orbit ax-orb__orbit--b"><circle cx="298" cy="200" r="14" className="is-blue" /></g>
        <g className="ax-orb__orbit ax-orb__orbit--c"><circle cx="378" cy="200" r="6" className="is-blue" /><circle cx="22" cy="200" r="5" className="is-red" /></g>
        <g className="ax-orb__orbit ax-orb__orbit--d"><circle cx="200" cy="62" r="7" className="is-red" /></g>

        <g key={beat} className="ax-orb__core">
          <circle className="ax-orb__burst" cx="200" cy="200" r="60" />
          <circle cx="200" cy="200" r="60" fill="url(#axCore)" />
          <circle className="ax-orb__dot" cx="180" cy="200" r="6" />
          <circle className="ax-orb__dot" cx="200" cy="200" r="6" />
          <circle className="ax-orb__dot" cx="220" cy="200" r="6" />
        </g>
      </svg>
    </div>
  );
}
