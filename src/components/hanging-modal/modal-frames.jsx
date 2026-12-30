// components/hanging-modal-svg/modal-frames.jsx
// Frame-by-frame drop-in animation mimicking a hanging sign falling from the top:
// start high -> fast drop -> slight overshoot + stretch -> rebound -> gentle sway -> settle.
import Svg from 'react-native-svg';
import { HANGING_MODAL_VIEWBOX, HangingModalBody } from './modal-body';

function Frame({ width = 320, height = 373, children }) {
  return (
    <Svg width={width} height={height} viewBox={HANGING_MODAL_VIEWBOX}>
      {children}
    </Svg>
  );
}

// Resting state in the middle of the screen.
export function ModalIdleFrame({ width, height, lines }) {
  return (
    <Frame width={width} height={height}>
      <HangingModalBody dropY={140} tilt={0} squash={1} lines={lines} />
    </Frame>
  );
}

// 1. Just released from the top edge
export function ModalDrop1Frame({ width, height, lines }) {
  return (
    <Frame width={width} height={height}>
      <HangingModalBody dropY={20} tilt={-2} squash={1.04} lines={lines} />
    </Frame>
  );
}

// 2. Falling fast downward
export function ModalDrop2Frame({ width, height, lines }) {
  return (
    <Frame width={width} height={height}>
      <HangingModalBody dropY={82} tilt={1.5} squash={1.08} lines={lines} />
    </Frame>
  );
}

// 3. Overshoot past center (rope pulls taut)
export function ModalOvershootFrame({ width, height, lines }) {
  return (
    <Frame width={width} height={height}>
      <HangingModalBody dropY={158} tilt={-2.5} squash={0.94} lines={lines} />
    </Frame>
  );
}

// 4. Bounce back up slightly
export function ModalReboundFrame({ width, height, lines }) {
  return (
    <Frame width={width} height={height}>
      <HangingModalBody dropY={132} tilt={1.8} squash={1.02} lines={lines} />
    </Frame>
  );
}

// 5. Gentle settle sway
export function ModalSwayFrame({ width, height, lines }) {
  return (
    <Frame width={width} height={height}>
      <HangingModalBody dropY={142} tilt={-0.8} squash={0.99} lines={lines} />
    </Frame>
  );
}

// Frame order matching your sprite/animation helper.
export const HANGING_MODAL_ANIMATIONS = {
  idle: [ModalIdleFrame],
  dropIn: [
    ModalDrop1Frame,
    ModalDrop2Frame,
    ModalOvershootFrame,
    ModalReboundFrame,
    ModalSwayFrame,
    ModalIdleFrame,
  ],
};

// Frames per second so the drop feels snappy with a soft bounce.
export const HANGING_MODAL_FPS = {
  idle: 1,
  dropIn: 10,
};