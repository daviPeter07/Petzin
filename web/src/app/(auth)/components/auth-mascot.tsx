import type { MascotMood } from '@/app/(auth)/utils/types';

const FUR = '#e9a23b';
const FUR_DARK = '#b8741f';
const CREAM = '#fff7ec';
const INK = '#1d2b25';
const BLUSH = '#f4a08f';
const PAD = '#f2898a';

const PAW_RAISED = 'translate(0px, -60px)';
const MOTION =
  'transition-transform duration-300 ease-out motion-reduce:transition-none';

const EDGE = 150;

function pawStyle(raised: boolean) {
  return { transform: raised ? PAW_RAISED : undefined };
}

function Arm({ x, raised }: { x: number; raised: boolean }) {
  return (
    <g className={MOTION} style={pawStyle(raised)}>
      <rect x={x - 16} y={140} width={32} height={100} rx={16} fill={FUR} />
    </g>
  );
}

function Paw({ x, raised }: { x: number; raised: boolean }) {
  return (
    <g className={MOTION} style={pawStyle(raised)}>
      <ellipse cx={x} cy={EDGE + 2} rx={19} ry={13} fill={CREAM} />
      {raised ? (
        <>
          <ellipse cx={x} cy={EDGE + 5} rx={7} ry={5.5} fill={PAD} />
          <circle cx={x - 9} cy={EDGE - 4} r={3} fill={PAD} />
          <circle cx={x} cy={EDGE - 7} r={3} fill={PAD} />
          <circle cx={x + 9} cy={EDGE - 4} r={3} fill={PAD} />
        </>
      ) : (
        <path
          d={`M${x - 7} ${EDGE - 6} v7 M${x} ${EDGE - 8} v8 M${x + 7} ${EDGE - 6} v7`}
          stroke={FUR_DARK}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

export function AuthMascot({ mood }: { mood: MascotMood }) {
  const sad = mood === 'sad';
  const hidingLeft = mood === 'hiding';
  const hidingRight = mood === 'hiding' || mood === 'peeking';
  const lookDown = mood === 'watching' ? 'translate(0px, 3px)' : undefined;

  return (
    <svg
      viewBox="0 0 220 176"
      aria-hidden
      className="pointer-events-none relative z-20 -mb-[31px] h-auto w-[264px]"
    >
      <defs>
        <clipPath id="auth-mascot-above-card">
          <rect width={220} height={EDGE} />
        </clipPath>
      </defs>
      <g clipPath="url(#auth-mascot-above-card)">
        <g
          className={MOTION}
          style={{
            transformOrigin: '110px 110px',
            transform: sad ? 'rotate(-7deg)' : undefined,
          }}
        >
          <ellipse cx={110} cy={182} rx={56} ry={32} fill={FUR} />
          <ellipse cx={110} cy={182} rx={30} ry={24} fill={CREAM} />

          <ellipse
            cx={58}
            cy={78}
            rx={20}
            ry={40}
            fill={FUR_DARK}
            transform={`rotate(${sad ? 38 : 24} 58 78)`}
          />
          <ellipse
            cx={162}
            cy={78}
            rx={20}
            ry={40}
            fill={FUR_DARK}
            transform={`rotate(${sad ? -38 : -24} 162 78)`}
          />

          <ellipse cx={110} cy={100} rx={62} ry={56} fill={FUR} />
          <path d="M101 46 Q110 40 119 46 L124 108 L96 108 Z" fill={CREAM} />
          <ellipse cx={110} cy={128} rx={36} ry={26} fill={CREAM} />

          <ellipse cx={72} cy={118} rx={9} ry={5} fill={BLUSH} opacity={0.7} />
          <ellipse cx={148} cy={118} rx={9} ry={5} fill={BLUSH} opacity={0.7} />

          <g className={MOTION} style={{ transform: lookDown }}>
            <circle cx={86} cy={94} r={9} fill={INK} />
            <circle cx={134} cy={94} r={9} fill={INK} />
            <circle cx={89} cy={90} r={3} fill="#fff" />
            <circle cx={137} cy={90} r={3} fill="#fff" />
          </g>

          <ellipse cx={110} cy={115} rx={9} ry={6.5} fill={INK} />
          {sad ? (
            <path
              d="M101 131 Q110 124 119 131"
              stroke={INK}
              strokeWidth={2.4}
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            <>
              <path
                d="M104 126 Q104 138 110 138 Q116 138 116 126 Z"
                fill={PAD}
              />
              <path
                d="M100 123 Q105 130 110 124 Q115 130 120 123"
                stroke={INK}
                strokeWidth={2.4}
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        <Arm x={86} raised={hidingLeft} />
        <Arm x={134} raised={hidingRight} />
      </g>

      <Paw x={86} raised={hidingLeft} />
      <Paw x={134} raised={hidingRight} />
    </svg>
  );
}
