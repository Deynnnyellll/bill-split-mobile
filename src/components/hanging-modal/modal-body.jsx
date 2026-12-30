// components/hanging-modal-svg/modal-body.jsx
// Cute wooden hanging sign card (no Pokéball).
// Pair with <ModalRope /> so the rope stretches as this card falls into place.
import { Circle, G, Path, Rect, Text } from 'react-native-svg';
import { ModalRope } from './modal-rope';

const OUTLINE = '#4B3424';
const WOOD = '#F0B64D';
const WOOD_SHADE = '#D48F2E';
const CREAM = '#FFF8E7';
const STITCH = '#DCC59A';
const GOLD_CORNER = '#F7C957';
const GOLD_SHADOW = '#CE922A';
const CLOSE_BG = '#FFC93C';
const CLOSE_X = '#E64B4B';
const SPARKLE = '#F5C443';
const SHADOW = 'rgba(75, 52, 36, 0.16)';

export const HANGING_MODAL_VIEWBOX = '0 0 360 420';

function Sparkle({ cx, cy, size = 7 }) {
  return (
    <Path
      d={`M${cx} ${cy - size} Q${cx} ${cy} ${cx + size} ${cy} Q${cx} ${cy} ${cx} ${cy + size} Q${cx} ${cy} ${cx - size} ${cy} Q${cx} ${cy} ${cx} ${cy - size} Z`}
      fill={SPARKLE}
    />
  );
}

/**
 * @param {object} props
 * @param {number} [props.dropY=140] vertical top of the wooden frame (middle of screen ~140)
 * @param {number} [props.tilt=0] rotation angle in degrees around the hanging ring
 * @param {number} [props.squash=1] vertical scale around the top edge for bounce feel
 * @param {string[]} [props.lines=['Please register two or', 'more Trainers to', 'continue!']]
 */
export function HangingModalBody({
  dropY = 140,
  tilt = 0,
  squash = 1,
  lines = ['Please register two or', 'more Trainers to', 'continue!'],
}) {
  const ropeLength = Math.max(0, dropY - 22);
  const pivotX = 180;
  const pivotY = dropY - 2;

  return (
    <G>
      {/* Separate rope anchored at top edge (y=0) */}
      <ModalRope length={ropeLength} x={pivotX} />

      {/* Swinging + bouncing wooden sign */}
      <G transform={`rotate(${tilt} ${pivotX} ${pivotY}) translate(${pivotX} ${dropY}) scale(1 ${squash}) translate(${-pivotX} ${-dropY})`}>
        {/* Soft drop shadow */}
        <Rect x={38} y={dropY + 10} width={288} height={192} rx={22} fill={SHADOW} />

        {/* Cute rounded wooden tabs on top behind the frame */}
        <Path
          d={`M84 ${dropY + 6} Q84 ${dropY - 22} 108 ${dropY - 22} Q132 ${dropY - 22} 132 ${dropY + 6} Z`}
          fill={WOOD}
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <Path
          d={`M94 ${dropY + 6} Q94 ${dropY - 12} 108 ${dropY - 12} Q122 ${dropY - 12} 122 ${dropY + 6} Z`}
          fill={WOOD_SHADE}
        />

        <Path
          d={`M228 ${dropY + 6} Q228 ${dropY - 22} 252 ${dropY - 22} Q276 ${dropY - 22} 276 ${dropY + 6} Z`}
          fill={WOOD}
          stroke={OUTLINE}
          strokeWidth={3.5}
        />
        <Path
          d={`M238 ${dropY + 6} Q238 ${dropY - 12} 252 ${dropY - 12} Q266 ${dropY - 12} 266 ${dropY + 6} Z`}
          fill={WOOD_SHADE}
        />

        {/* Outer wooden border */}
        <Rect
          x={32}
          y={dropY}
          width={296}
          height={196}
          rx={22}
          fill={WOOD}
          stroke={OUTLINE}
          strokeWidth={4}
        />
        {/* Bottom wood grain bevel */}
        <Path
          d={`M36 ${dropY + 174} L324 ${dropY + 174} Q324 ${dropY + 194} 306 ${dropY + 194} L54 ${dropY + 194} Q36 ${dropY + 194} 36 ${dropY + 174} Z`}
          fill={WOOD_SHADE}
        />

        {/* Cream parchment center */}
        <Rect
          x={48}
          y={dropY + 16}
          width={264}
          height={164}
          rx={14}
          fill={CREAM}
          stroke={OUTLINE}
          strokeWidth={2.5}
        />
        {/* Dashed inner stitch border */}
        <Rect
          x={58}
          y={dropY + 26}
          width={244}
          height={144}
          rx={10}
          fill="none"
          stroke={STITCH}
          strokeWidth={2.5}
          strokeDasharray="9 6"
        />

        {/* Corner gold brackets */}
        {/* Top-left (plain cute bracket, no Pokéball) */}
        <G transform={`translate(28, ${dropY - 2})`}>
          <Path
            d="M0 16 Q0 0 18 0 L42 0 Q42 18 26 26 Q18 42 0 42 Z"
            fill={GOLD_CORNER}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <Circle cx={12} cy={32} r={2.4} fill={GOLD_SHADOW} stroke={OUTLINE} strokeWidth={1.2} />
          <Circle cx={32} cy={12} r={2.4} fill={GOLD_SHADOW} stroke={OUTLINE} strokeWidth={1.2} />
        </G>

        {/* Bottom-left with tiny paw print */}
        <G transform={`translate(28, ${dropY + 156})`}>
          <Path
            d="M0 0 Q18 0 26 16 Q42 24 42 42 L18 42 Q0 42 0 24 Z"
            fill={GOLD_CORNER}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <Circle cx={16} cy={27} r={4.5} fill={GOLD_SHADOW} />
          <Circle cx={11} cy={19} r={2.3} fill={GOLD_SHADOW} />
          <Circle cx={17} cy={17} r={2.3} fill={GOLD_SHADOW} />
          <Circle cx={23} cy={21} r={2.3} fill={GOLD_SHADOW} />
        </G>

        {/* Bottom-right with cute swirl shell */}
        <G transform={`translate(290, ${dropY + 156})`}>
          <Path
            d="M42 0 Q24 0 16 16 Q0 24 0 42 L24 42 Q42 42 42 24 Z"
            fill={GOLD_CORNER}
            stroke={OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <Path
            d="M28 28 Q22 33 16 27 Q14 21 20 18 Q25 16 26 22 Q26 25 22 25"
            fill="none"
            stroke={GOLD_SHADOW}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </G>

        {/* Cute sparkles */}
        <Sparkle cx={72} cy={dropY + 60} size={7} />
        <Sparkle cx={82} cy={dropY + 48} size={4.5} />
        <Sparkle cx={280} cy={dropY + 132} size={8} />
        <Sparkle cx={292} cy={dropY + 118} size={5} />

        {/* Close button in top-right corner */}
        <G transform={`translate(306, ${dropY + 12})`}>
          <Circle cx={0} cy={0} r={24} fill={CLOSE_BG} stroke={OUTLINE} strokeWidth={3.5} />
          <Circle cx={-7} cy={-8} r={5} fill="#FFE99A" opacity={0.85} />
          <Path
            d="M-8 -8 L8 8 M8 -8 L-8 8"
            fill="none"
            stroke={OUTLINE}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          <Path
            d="M-8 -8 L8 8 M8 -8 L-8 8"
            fill="none"
            stroke={CLOSE_X}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </G>

        {/* Modal message text */}
        {lines.map((line, i) => (
          <Text
            key={i}
            x={180}
            y={dropY + 84 + i * 28}
            fill={OUTLINE}
            fontSize={19}
            fontWeight="800"
            textAnchor="middle"
          >
            {line}
          </Text>
        ))}
      </G>
    </G>
  );
}