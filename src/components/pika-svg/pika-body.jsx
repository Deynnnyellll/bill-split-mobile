// components/pika-svg/pika-body.jsx
// Shared drawing for the SVG electric mouse buddy. Every frame uses this body,
// so the look stays consistent. Frames change the arm pose, face, and squash/stretch.
import { Circle, Ellipse, G, Path } from 'react-native-svg';

const OUTLINE = '#4A311E';
const BODY = '#FFE46B';
const BODY_SHADE = '#F2C94C';
const EAR_TIP = '#4A311E';
const TAIL_BASE = '#8A5A36';
const CHEEK = '#EE6B55';
const CHEEK_SPARK = '#FFF6B8';
const MOUTH_INNER = '#A84A4A';
const TONGUE = '#F28B94';

export const PIKA_VIEWBOX = '0 0 300 300';

// Zig-zag lightning bolt tail attached to the lower right back.
function Tail() {
  return (
    <G>
      <Path
        d="M174 224 L208 214 L196 190 L238 176 L216 122 L274 114 L256 172 L222 184 L232 204 L182 232 Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* Darker brown base section of the tail */}
      <Path
        d="M174 224 L208 214 L196 190 L214 184 L218 198 L206 206 L220 218 L182 232 Z"
        fill={TAIL_BASE}
        stroke={OUTLINE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </G>
  );
}

// Pointed ears with dark brown tips.
function Ears() {
  return (
    <G>
      {/* Left ear */}
      <Path
        d="M114 112 Q94 64 106 32 Q126 58 134 102 Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <Path
        d="M100 62 Q101 44 106 32 Q118 46 122 64 Q112 60 100 62 Z"
        fill={EAR_TIP}
        stroke={OUTLINE}
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* Right ear */}
      <Path
        d="M168 106 Q204 68 232 52 Q216 90 184 124 Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <Path
        d="M204 72 Q220 60 232 52 Q224 72 212 88 Q210 78 204 72 Z"
        fill={EAR_TIP}
        stroke={OUTLINE}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </G>
  );
}

// Two eyes. `happy` draws closed "^" arcs for the celebration pose.
function Eyes({ happy }) {
  if (happy) {
    return (
      <G>
        <Path d="M120 132 Q129 121 138 132" fill="none" stroke={OUTLINE} strokeWidth={3.2} strokeLinecap="round" />
        <Path d="M162 132 Q171 121 180 132" fill="none" stroke={OUTLINE} strokeWidth={3.2} strokeLinecap="round" />
      </G>
    );
  }
  return (
    <G>
      <Circle cx={129} cy={132} r={9.5} fill={OUTLINE} />
      <Circle cx={126} cy={128.5} r={3.5} fill="#FFFFFF" />
      <Circle cx={171} cy={132} r={9.5} fill={OUTLINE} />
      <Circle cx={168} cy={128.5} r={3.5} fill="#FFFFFF" />
    </G>
  );
}

function Face({ mouth, happy }) {
  return (
    <G>
      <Eyes happy={happy} />

      {/* Small triangular nose */}
      <Path d="M147 141 L153 141 L150 144.5 Z" fill={OUTLINE} />

      {/* Glowing red cheeks with tiny spark highlights */}
      <Circle cx={112} cy={150} r={11.5} fill={CHEEK} stroke={OUTLINE} strokeWidth={2} />
      <Circle cx={188} cy={150} r={11.5} fill={CHEEK} stroke={OUTLINE} strokeWidth={2} />
      <Path d="M106 146 L112 150 L108 153" fill="none" stroke={CHEEK_SPARK} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M194 146 L188 150 L192 153" fill="none" stroke={CHEEK_SPARK} strokeWidth={1.6} strokeLinecap="round" />

      {mouth === 'smile' && (
        <Path
          d="M138 152 Q144 159 150 153 Q156 159 162 152"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {mouth === 'grin' && (
        <G>
          <Path
            d="M136 151 Q150 174 164 151 Q157 156 150 152 Q143 156 136 151 Z"
            fill={MOUTH_INNER}
            stroke={OUTLINE}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Path d="M142 162 Q150 156 158 162 Q150 168 142 162 Z" fill={TONGUE} />
        </G>
      )}
    </G>
  );
}

/**
 * Arms matching the pose enum from BuddyBody.
 * - 'down':   both arms relaxed at the sides
 * - 'raised': both arms raised cheerfully (like the reference illustration)
 * - 'thumbs': right arm down, left arm raised up in a thumbs-up/cheer pose
 */
function Arms({ pose }) {
  if (pose === 'down') {
    return (
      <G>
        {/* Left arm */}
        <Path
          d="M108 178 Q88 202 96 226 Q104 228 112 208"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right arm */}
        <Path
          d="M192 178 Q212 202 204 226 Q196 228 188 208"
          fill={BODY}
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
        {/* Left arm raised */}
        <Path
          d="M110 184 Q80 172 68 148 Q72 138 82 142 Q96 156 118 166"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right arm raised */}
        <Path
          d="M190 184 Q220 172 232 148 Q228 138 218 142 Q204 156 182 166"
          fill={BODY}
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
      {/* Left arm raised with thumb */}
      <Path
        d="M110 184 Q78 174 72 146 Q74 134 84 134 L86 122 Q92 118 96 126 L94 138 Q104 150 118 166"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right arm raised in cheer */}
      <Path
        d="M190 184 Q220 172 232 148 Q228 138 218 142 Q204 156 182 166"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
  );
}

/**
 * @param {object} props
 * @param {'down'|'raised'|'thumbs'} [props.arm='raised']
 * @param {'smile'|'grin'} [props.mouth='smile']
 * @param {boolean} [props.happy=false] closed happy eyes
 * @param {number} [props.lift=0] move the body up by this many units (jump)
 * @param {number} [props.squash=1] vertical scale around the feet: <1 squash, >1 stretch
 */
export function PikaBody({ arm = 'raised', mouth = 'smile', happy = false, lift = 0, squash = 1 }) {
  // Scale around the feet (y=260) so squash and stretch read as pressing into the ground.
  const transform = `translate(0 ${-lift}) translate(150 260) scale(1 ${squash}) translate(-150 -260)`;

  return (
    <G transform={transform}>
      <Tail />
      <Ears />

      {/* Feet */}
      <Ellipse cx={120} cy={262} rx={18} ry={9} fill={BODY_SHADE} stroke={OUTLINE} strokeWidth={3} />
      <Ellipse cx={180} cy={262} rx={18} ry={9} fill={BODY_SHADE} stroke={OUTLINE} strokeWidth={3} />

      {/* Main body + head silhouette */}
      <Path
        d="M104 148 Q102 98 150 98 Q198 98 196 148 L202 222 Q202 258 150 258 Q98 258 98 222 Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* Soft belly/bottom shading */}
      <Path d="M104 226 Q150 246 196 226 L195 236 Q150 258 105 236 Z" fill={BODY_SHADE} />

      {/* Back stripe hints on the right side */}
      <Path d="M196 192 L182 198 L197 204 Z" fill={TAIL_BASE} stroke={OUTLINE} strokeWidth={1.5} strokeLinejoin="round" />
      <Path d="M199 212 L184 218 L200 224 Z" fill={TAIL_BASE} stroke={OUTLINE} strokeWidth={1.5} strokeLinejoin="round" />

      <Face mouth={mouth} happy={happy} />
      <Arms pose={arm} />
    </G>
  );
}