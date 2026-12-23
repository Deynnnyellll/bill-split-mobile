// components/capy-svg/capy-body.jsx
// Shared drawing for the SVG leaf-hat capybara buddy. Every frame uses this body,
// so the look stays consistent. Frames change the arm pose, face, and squash/stretch.
import { Circle, Ellipse, G, Path } from 'react-native-svg';

const OUTLINE = '#4B3424';
const BODY = '#D9A76E';
const BODY_SHADE = '#BC8952';
const SNOUT = '#B88450';
const BELLY = '#F3E3C1';
const PAW_DARK = '#8C623D';
const LEAF = '#82B862';
const LEAF_SHADE = '#639448';
const FLOWER_PINK = '#F29BB2';
const CHEEK = '#EE9674';
const MOUTH_INNER = '#A84A4A';
const TONGUE = '#F28B94';

export const CAPY_VIEWBOX = '0 0 300 300';

// Leaf hat sitting on top of the head with a curled vine stem and pink buds.
function LeafHat() {
  return (
    <G>
      {/* Curled vine stem */}
      <Path
        d="M152 84 Q156 56 172 52 Q184 50 182 62 Q180 70 172 68"
        fill="none"
        stroke={OUTLINE}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Path
        d="M152 84 Q156 56 172 52 Q184 50 182 62 Q180 70 172 68"
        fill="none"
        stroke={LEAF}
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* Tiny pink flower buds at the base of the stem */}
      <Path
        d="M148 82 Q134 72 138 64 Q146 66 150 80 Z"
        fill={FLOWER_PINK}
        stroke={OUTLINE}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M156 82 Q168 72 166 64 Q158 66 154 80 Z"
        fill={FLOWER_PINK}
        stroke={OUTLINE}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />

      {/* Main leaf cap */}
      <Path
        d="M96 106 Q116 78 150 78 Q182 78 202 106 L186 112 Q170 100 156 112 Q144 98 130 112 Q114 102 96 106 Z"
        fill={LEAF}
        stroke={OUTLINE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* Leaf vein */}
      <Path
        d="M150 82 Q150 96 146 106"
        fill="none"
        stroke={LEAF_SHADE}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </G>
  );
}

// Rounded brown ears peeking out from under the leaf hat.
function Ears() {
  return (
    <G>
      {/* Left ear */}
      <Circle cx={108} cy={96} r={13} fill={PAW_DARK} stroke={OUTLINE} strokeWidth={3} />
      <Circle cx={109} cy={97} r={7} fill={SNOUT} />

      {/* Right ear */}
      <Circle cx={194} cy={96} r={13} fill={PAW_DARK} stroke={OUTLINE} strokeWidth={3} />
      <Circle cx={193} cy={97} r={7} fill={SNOUT} />
    </G>
  );
}

// Two eyes. `happy` draws closed "^" arcs for the celebration pose.
function Eyes({ happy }) {
  if (happy) {
    return (
      <G>
        <Path d="M116 126 Q125 115 134 126" fill="none" stroke={OUTLINE} strokeWidth={3.2} strokeLinecap="round" />
        <Path d="M168 126 Q177 115 186 126" fill="none" stroke={OUTLINE} strokeWidth={3.2} strokeLinecap="round" />
      </G>
    );
  }
  return (
    <G>
      <Ellipse cx={124} cy={126} rx={8.5} ry={9.5} fill={OUTLINE} />
      <Circle cx={121.5} cy={122.5} r={3.2} fill="#FFFFFF" />
      <Ellipse cx={178} cy={126} rx={8.5} ry={9.5} fill={OUTLINE} />
      <Circle cx={175.5} cy={122.5} r={3.2} fill="#FFFFFF" />
    </G>
  );
}

function Face({ mouth, happy }) {
  return (
    <G>
      <Eyes happy={happy} />

      {/* Rosy cheeks */}
      <Ellipse cx={108} cy={146} rx={9} ry={5.5} fill={CHEEK} opacity={0.85} />
      <Ellipse cx={194} cy={146} rx={9} ry={5.5} fill={CHEEK} opacity={0.85} />

      {/* Broad capybara snout */}
      <Ellipse cx={151} cy={148} rx={25} ry={17} fill={SNOUT} stroke={OUTLINE} strokeWidth={2.2} />
      {/* Nostrils */}
      <Ellipse cx={142} cy={141} rx={2.8} ry={2} fill={OUTLINE} transform="rotate(-15 142 141)" />
      <Ellipse cx={160} cy={141} rx={2.8} ry={2} fill={OUTLINE} transform="rotate(15 160 141)" />

      {/* Center snout line */}
      <Path d="M151 144 L151 154" fill="none" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" />

      {mouth === 'smile' && (
        <Path
          d="M137 154 Q144 162 151 154 Q158 162 165 154"
          fill="none"
          stroke={OUTLINE}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {mouth === 'grin' && (
        <G>
          <Path
            d="M138 153 Q151 172 164 153 Q157 157 151 154 Q145 157 138 153 Z"
            fill={MOUTH_INNER}
            stroke={OUTLINE}
            strokeWidth={2.3}
            strokeLinejoin="round"
          />
          <Path d="M143 162 Q151 157 159 162 Q151 167 143 162 Z" fill={TONGUE} />
        </G>
      )}
    </G>
  );
}

/**
 * Arms matching the pose enum from BuddyBody.
 * - 'down':   both arms relaxed at the sides
 * - 'raised': left arm waving up, right arm resting (like the reference illustration)
 * - 'thumbs': left arm raised up in cheer/thumbs-up, right arm slightly lifted
 */
function Arms({ pose }) {
  if (pose === 'down') {
    return (
      <G>
        <Path
          d="M108 184 Q88 206 96 228 Q104 232 114 214"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Ellipse cx={98} cy={224} rx={7} ry={6} fill={PAW_DARK} />

        <Path
          d="M192 184 Q212 206 204 228 Q196 232 186 214"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Ellipse cx={202} cy={224} rx={7} ry={6} fill={PAW_DARK} />
      </G>
    );
  }

  if (pose === 'raised') {
    return (
      <G>
        {/* Left arm waving */}
        <Path
          d="M110 184 Q80 176 70 156 Q74 146 84 150 Q98 162 116 172"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Ellipse cx={76} cy={154} rx={8} ry={6.5} fill={PAW_DARK} stroke={OUTLINE} strokeWidth={2.5} />

        {/* Right arm resting near belly */}
        <Path
          d="M190 184 Q202 206 184 222 Q174 220 178 208"
          fill={BODY}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Ellipse cx={181} cy={216} rx={7} ry={5.5} fill={PAW_DARK} />
      </G>
    );
  }

  // thumbs / cheer pose
  return (
    <G>
      {/* Left arm raised high with thumb */}
      <Path
        d="M110 184 Q78 176 72 150 Q74 138 84 138 L86 126 Q92 122 96 130 L94 142 Q104 154 118 170"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Ellipse cx={82} cy={146} rx={7.5} ry={6} fill={PAW_DARK} />

      {/* Right arm lifted in cheer */}
      <Path
        d="M190 184 Q218 174 226 152 Q222 142 212 146 Q200 160 184 172"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Ellipse cx={220} cy={152} rx={7.5} ry={6} fill={PAW_DARK} />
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
export function CapyBody({ arm = 'raised', mouth = 'smile', happy = false, lift = 0, squash = 1 }) {
  // Scale around the feet (y=260) so squash and stretch read as pressing into the ground.
  const transform = `translate(0 ${-lift}) translate(150 260) scale(1 ${squash}) translate(-150 -260)`;

  return (
    <G transform={transform}>
      <Ears />

      {/* Feet */}
      <Ellipse cx={120} cy={262} rx={19} ry={9.5} fill={PAW_DARK} stroke={OUTLINE} strokeWidth={3} />
      <Ellipse cx={182} cy={262} rx={19} ry={9.5} fill={PAW_DARK} stroke={OUTLINE} strokeWidth={3} />

      {/* Main chunky body + head */}
      <Path
        d="M100 144 Q98 92 150 92 Q202 92 200 144 L210 218 Q212 258 150 258 Q88 258 90 218 Z"
        fill={BODY}
        stroke={OUTLINE}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />

      {/* Soft cream belly patch */}
      <Ellipse cx={150} cy={218} rx={42} ry={34} fill={BELLY} />

      {/* Green leaf/moss spots on the right side */}
      <Path
        d="M202 184 Q186 188 188 202 Q192 212 206 206 Z"
        fill={LEAF}
        stroke={OUTLINE}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M208 220 Q190 222 192 238 Q196 248 208 242 Z"
        fill={LEAF}
        stroke={OUTLINE}
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* Subtle bottom shading */}
      <Path d="M100 242 Q150 258 200 242 L198 250 Q150 264 102 250 Z" fill={BODY_SHADE} opacity={0.6} />

      <LeafHat />
      <Face mouth={mouth} happy={happy} />
      <Arms pose={arm} />
    </G>
  );
}