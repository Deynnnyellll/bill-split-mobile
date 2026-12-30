// components/hanging-modal/pet-hang-frames.jsx
// Hanging pose for each pet buddy: the pet hangs from a rope ring and sways.
// Frame order for `hang`: swing left -> idle -> swing right -> idle.
import Svg, { G } from 'react-native-svg';
import { CAPY_VIEWBOX, CapyBody } from '../capybara-svg/capybara-body';
import { PIKA_VIEWBOX, PikaBody } from '../pika-svg/pika-body';
import { MELTAN_VIEWBOX, MeltanBody } from '../metal-svg/metal-body';
import { ModalRope } from './modal-rope';

function HangFrame({ size, viewBox, ropeLength, tilt, children }) {
  return (
    <Svg width={size} height={size} viewBox={viewBox}>
      <ModalRope length={ropeLength} x={150} />
      <G transform={`rotate(${tilt} 150 ${ropeLength + 20})`}>{children}</G>
    </Svg>
  );
}

// ---- Capybara ----
export function CapyHangIdleFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={CAPY_VIEWBOX} ropeLength={46} tilt={0}>
      <CapyBody arm="thumbs" mouth="smile" lift={10} squash={1.03} />
    </HangFrame>
  );
}

export function CapyHangSwingLeftFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={CAPY_VIEWBOX} ropeLength={46} tilt={-6}>
      <CapyBody arm="thumbs" mouth="grin" happy lift={12} squash={1.03} />
    </HangFrame>
  );
}

export function CapyHangSwingRightFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={CAPY_VIEWBOX} ropeLength={46} tilt={6}>
      <CapyBody arm="thumbs" mouth="grin" happy lift={12} squash={1.03} />
    </HangFrame>
  );
}

// ---- Pika ----
export function PikaHangIdleFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={PIKA_VIEWBOX} ropeLength={52} tilt={0}>
      <PikaBody arm="raised" mouth="smile" lift={10} squash={1.03} />
    </HangFrame>
  );
}

export function PikaHangSwingLeftFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={PIKA_VIEWBOX} ropeLength={52} tilt={-8}>
      <PikaBody arm="raised" mouth="grin" happy lift={12} squash={1.03} />
    </HangFrame>
  );
}

export function PikaHangSwingRightFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={PIKA_VIEWBOX} ropeLength={52} tilt={8}>
      <PikaBody arm="raised" mouth="grin" happy lift={12} squash={1.03} />
    </HangFrame>
  );
}

// ---- Metal ----
export function MetalHangIdleFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={MELTAN_VIEWBOX} ropeLength={42} tilt={0}>
      <MeltanBody arm="raised" mouth="smile" lift={12} squash={1.04} />
    </HangFrame>
  );
}

export function MetalHangSwingLeftFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={MELTAN_VIEWBOX} ropeLength={42} tilt={-7}>
      <MeltanBody arm="raised" mouth="grin" happy lift={14} squash={1.04} />
    </HangFrame>
  );
}

export function MetalHangSwingRightFrame({ size }) {
  return (
    <HangFrame size={size} viewBox={MELTAN_VIEWBOX} ropeLength={42} tilt={7}>
      <MeltanBody arm="raised" mouth="grin" happy lift={14} squash={1.04} />
    </HangFrame>
  );
}
