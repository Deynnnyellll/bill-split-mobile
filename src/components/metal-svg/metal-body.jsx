// components/meltan-svg/meltan-body.jsx
// Shared drawing for the SVG liquid-metal hex-nut buddy. Every frame uses this body,
// so the look stays consistent. Frames change the arm/wire pose, eye, and squash/stretch.
import { Circle, Ellipse, G, Path } from 'react-native-svg';

const OUTLINE = '#383A40';
const METAL = '#C5CBD3';
const METAL_SHADE = '#9BA3AE';
const METAL_HIGHLIGHT = '#E6E9EE';
const NUT_GOLD = '#E8C44D';
const NUT_GOLD_SHADE = '#C9A22C';
const NUT_INNER = '#3E3A32';
const WIRE_RED = '#DF5B57';
const WIRE_BLUE = '#4F89D4';

export const MELTAN_VIEWBOX = '0 0 300 300';

// Red wire tail sticking out from the back/right side.
function Tail({ lift = 0 }) {
  const sway = lift > 0 ? -8 : 0;
  return (
    <G>
      <Path
        d={`M184 218 Q216 ${214 + sway} 224 ${194 + sway} Q230 ${178 + sway} 214 ${174 + sway}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <Path
        d={`M184 218 Q216 ${214 + sway} 224 ${194 + sway} Q230 ${178 + sway} 214 ${174 + sway}`}
        fill="none"
        stroke={WIRE_RED}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* Tiny metallic tip on the wire */}
      <Circle cx={214} cy={174 + sway} r={5} fill={METAL_SHADE} stroke={OUTLINE} strokeWidth={2.5} />
    </G>
  );
}

// The golden hex-nut head with a hollow center.
function HexNutHead() {
  return (
    <G>
      {/* Outer hexagon */}
      <Path
        d="M118 82 L182 82 L214 134 L182 186 L118 186 L86 134 Z"
        fill={NUT_GOLD}
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Bottom bevel / shading */}
      <Path
        d="M86 134 L118 186 L182 186 L214 134 L200 134 L176 172 L124 172 L100 134 Z"
        fill={NUT_GOLD_SHADE}
      />
      {/* Inner hole */}
      <Circle cx={150} cy={134} r={30} fill={NUT_INNER} stroke={OUTLINE} strokeWidth={3.5} />
    </G>
  );
}

// Floating dark eye orb inside the hex nut. `happy` turns it into a "^" arc.
function Eye({ happy }) {
  if (happy) {
    return (
      <Path
        d="M136 138 Q150 120 164 138"
        fill="none"
        stroke={METAL_HIGHLIGHT}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
    );
  }
  return (
    <G>
      <Circle cx={150} cy={134} r={10} fill="#1E1F24" />
      <Circle cx={146.5} cy={130.5} r={3} fill="#FFFFFF" />
    </G>
  );
}

/**
 * Liquid-metal little arms on the sides.
 * - 'down':   relaxed droplets resting on the sides
 * - 'raised': both stubby arms raised up
 * - 'thumbs': left arm raised high in celebration
 */
function Arms({ pose }) {
  if (pose === 'down') {
    return (
      <G>
        <Path
          d="M112 198 Q88 208 92 228 Q96 236 108 228"
          fill={METAL}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M188 198 Q212 208 208 228 Q204 236 192 228"
          fill={METAL}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    );
  }

  if (pose === 'raised') {
    return (
      <G>
        <Path
          d="M112 198 Q84 188 82 166 Q84 156 96 164 L112 182"
          fill={METAL}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M188 198 Q216 188 218 166 Q216 156 204 164 L188 182"
          fill={METAL}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    );
  }

  // thumbs / cheer pose
  return (
    <G>
      <Path
        d="M112 198 Q82 184 78 158 Q80 148 92 156 L112 180"
        fill={METAL}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M188 198 Q214 190 218 172 Q220 162 208 166 L188 184"
        fill={METAL}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tiny blue spark on cheer */}
      <Circle cx={74} cy={146} r={3.5} fill={WIRE_BLUE} />
    </G>
  );
}

/**
 * @param {object} props
 * @param {'down'|'raised'|'thumbs'} [props.arm='down']
 * @param {'smile'|'grin'} [props.mouth='smile'] kept for interface consistency with BuddyBody
 * @param {boolean} [props.happy=false] closed happy eye arc
 * @param {number} [props.lift=0] move the body up by this many units (jump)
 * @param {number} [props.squash=1] vertical scale around the base: <1 squash, >1 stretch
 */
export function MeltanBody({ arm = 'down', mouth = 'smile', happy = false, lift = 0, squash = 1 }) {
  // Scale around the base (y=260) so squash and stretch read as liquid metal pressing into the ground.
  const transform = `translate(0 ${-lift}) translate(150 260) scale(1 ${squash}) translate(-150 -260)`;

  return (
    <G transform={transform}>
      <Tail lift={lift} />

      {/* Liquid-metal blob body */}
      <Path
        d="M110 182 Q100 210 100 236 Q100 260 150 260 Q200 260 200 236 Q200 210 190 182 Z"
        fill={METAL}
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Bottom liquid shade */}
      <Path
        d="M104 230 Q150 248 196 230 Q198 258 150 258 Q102 258 104 230 Z"
        fill={METAL_SHADE}
      />
      {/* Specular highlight on the metal body */}
      <Ellipse cx={126} cy={208} rx={7} ry={12} fill={METAL_HIGHLIGHT} opacity={0.8} transform="rotate(-12 126 208)" />

      {/* Little blue wire peeking at the lower front */}
      <Path
        d="M148 258 Q144 268 156 268"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <Path
        d="M148 258 Q144 268 156 268"
        fill="none"
        stroke={WIRE_BLUE}
        strokeWidth={3}
        strokeLinecap="round"
      />

      <HexNutHead />
      <Eye happy={happy || mouth === 'grin'} />
      <Arms pose={arm} />
    </G>
  );
}