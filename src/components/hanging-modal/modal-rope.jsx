// components/hanging-modal-svg/modal-rope.jsx
// Separate twisted rope, knot, little pink flower/leaves, and brass ring.
// Stretches dynamically from y=0 down to the ring position so the sign can drop in.
import { Circle, G, Path } from 'react-native-svg';

const OUTLINE = '#4B3424';
const ROPE = '#C79258';
const ROPE_SHADE = '#9F6D39';
const ROPE_LIGHT = '#E0B078';
const GOLD = '#F5C443';
const GOLD_SHADE = '#D49A1F';
const LEAF = '#82C062';
const LEAF_SHADE = '#5D9441';
const FLOWER_PINK = '#F58DA8';
const FLOWER_CENTER = '#FFE074';

function RopeShaft({ length, x }) {
  const segCount = Math.max(2, Math.ceil(length / 18));
  const segH = length / segCount;

  return (
    <G>
      {/* Main braided rope shaft */}
      <Path
        d={`M${x - 6} 0 L${x + 6} 0 L${x + 6} ${length} L${x - 6} ${length} Z`}
        fill={ROPE}
        stroke={OUTLINE}
        strokeWidth={2.5}
      />

      {/* Twisted rope diagonal ridges */}
      {Array.from({ length: segCount }).map((_, i) => {
        const y0 = i * segH;
        return (
          <G key={i}>
            <Path
              d={`M${x - 6} ${y0 + segH * 0.25} Q${x} ${y0 + segH * 0.65} ${x + 6} ${y0 + segH * 0.9}`}
              fill="none"
              stroke={ROPE_SHADE}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <Path
              d={`M${x - 3} ${y0 + segH * 0.12} Q${x + 1} ${y0 + segH * 0.38} ${x + 4} ${y0 + segH * 0.55}`}
              fill="none"
              stroke={ROPE_LIGHT}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          </G>
        );
      })}
    </G>
  );
}

/**
 * @param {object} props
 * @param {number} [props.length=120] vertical distance from top edge (y=0) to the knot
 * @param {number} [props.x=180] horizontal center
 */
export function ModalRope({ length = 120, x = 180 }) {
  return (
    <G>
      <RopeShaft length={length} x={x} />

      {/* Brass hanging ring */}
      <Circle cx={x} cy={length + 20} r={19} fill="none" stroke={OUTLINE} strokeWidth={11} />
      <Circle cx={x} cy={length + 20} r={19} fill="none" stroke={GOLD} strokeWidth={6} />
      <Circle cx={x} cy={length + 20} r={19} fill="none" stroke={GOLD_SHADE} strokeWidth={1.5} opacity={0.6} />

      {/* Rope knot wrapped over the top of the ring */}
      <G transform={`translate(${x}, ${length})`}>
        {/* Little frayed tail on the left */}
        <Path
          d="M-8 -4 L-22 -14 L-16 -6 L-24 -2 L-10 4 Z"
          fill={ROPE_LIGHT}
          stroke={OUTLINE}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {/* Knot coils */}
        <Path
          d="M-12 2 Q-14 -10 0 -10 Q14 -10 12 2 Q14 14 0 14 Q-14 14 -12 2 Z"
          fill={ROPE}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        <Path d="M-9 -2 Q0 4 9 -2" fill="none" stroke={ROPE_SHADE} strokeWidth={2.4} strokeLinecap="round" />
        <Path d="M-8 5 Q0 10 8 5" fill="none" stroke={ROPE_SHADE} strokeWidth={2.4} strokeLinecap="round" />

        {/* Cute green leaves + pink flower on the knot */}
        <G transform="translate(8, -10)">
          <Path
            d="M0 0 Q4 -16 14 -18 Q18 -4 2 2 Z"
            fill={LEAF}
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path
            d="M2 2 Q18 -2 22 6 Q10 14 2 4 Z"
            fill={LEAF}
            stroke={OUTLINE}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M4 0 L12 -12" fill="none" stroke={LEAF_SHADE} strokeWidth={1.2} />
          {/* 5-petal pink blossom */}
          <Circle cx={0} cy={-2} r={3.5} fill={FLOWER_PINK} stroke={OUTLINE} strokeWidth={1.2} />
          <Circle cx={-4} cy={1} r={3.5} fill={FLOWER_PINK} stroke={OUTLINE} strokeWidth={1.2} />
          <Circle cx={4} cy={1} r={3.5} fill={FLOWER_PINK} stroke={OUTLINE} strokeWidth={1.2} />
          <Circle cx={-2.5} cy={5.5} r={3.5} fill={FLOWER_PINK} stroke={OUTLINE} strokeWidth={1.2} />
          <Circle cx={2.5} cy={5.5} r={3.5} fill={FLOWER_PINK} stroke={OUTLINE} strokeWidth={1.2} />
          <Circle cx={0} cy={2} r={2.4} fill={FLOWER_CENTER} />
        </G>
      </G>
    </G>
  );
}

// Rope from the top of the screen down to the sign's knot, drawn with the same
// SVG code. Use this for the part above the sign so the two rope pieces match.
export function ModalRopeTop({ length = 120, x = 180 }) {
  return <RopeShaft length={length} x={x} />;
}