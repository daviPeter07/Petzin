const FENCE_POSTS = [40, 100, 160, 220];
const FLOWERS = [
  [180, 290],
  [330, 270],
  [470, 300],
  [620, 285],
  [880, 292],
  [1010, 272],
  [1150, 296],
  [1290, 266],
  [1380, 300],
];

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx={0}
          cy={-6}
          rx={4}
          ry={6}
          fill="#ffffff"
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r={3.5} fill="#f2c232" />
    </g>
  );
}

export function AuthLandscape() {
  return (
    <svg
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-48 w-full sm:h-64"
    >
      <path
        d="M0 170 C240 110 420 150 640 140 C900 128 1140 90 1440 130 V320 H0 Z"
        fill="#c9dd3f"
        opacity={0.55}
      />
      <path
        d="M0 210 C260 160 520 200 760 190 C1020 180 1220 150 1440 175 V320 H0 Z"
        fill="#8fbf5a"
      />

      {FENCE_POSTS.map((x) => (
        <path
          key={x}
          d={`M${x} 248 V178 L${x + 9} 166 L${x + 18} 178 V248 Z`}
          fill="#b07a43"
        />
      ))}
      <rect x={30} y={190} width={220} height={8} rx={3} fill="#9a6633" />
      <rect x={30} y={218} width={220} height={8} rx={3} fill="#9a6633" />

      <circle cx={1330} cy={190} r={46} fill="#5e9b4f" />
      <circle cx={1395} cy={170} r={52} fill="#4f8c45" />
      <circle cx={70} cy={240} r={40} fill="#5e9b4f" />

      <path
        d="M0 250 C300 220 560 260 820 248 C1080 236 1260 220 1440 236 V320 H0 Z"
        fill="#5c9a4c"
      />
      <path
        d="M0 284 C320 262 700 296 1000 280 C1200 270 1340 262 1440 270 V320 H0 Z"
        fill="#2e6b4e"
      />

      <ellipse cx={40} cy={300} rx={70} ry={34} fill="#a3acb8" />
      <ellipse cx={1360} cy={308} rx={60} ry={26} fill="#a3acb8" />

      {FLOWERS.map(([x, y]) => (
        <Flower key={`${x}-${y}`} x={x} y={y} />
      ))}
    </svg>
  );
}
