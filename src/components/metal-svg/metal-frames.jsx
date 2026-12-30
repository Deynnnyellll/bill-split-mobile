// components/meltan-svg/meltan-frames.jsx
// The liquid-metal hex-nut buddy as an animation. Each export renders one full SVG frame.
// `great` is a celebration: crouch (wind-up) -> jump -> peak -> land squash -> settle.
import Svg from 'react-native-svg';
import { MetalHangIdleFrame, MetalHangSwingLeftFrame, MetalHangSwingRightFrame } from '../hanging-modal/pet-hang-frames';
import { MELTAN_VIEWBOX, MeltanBody } from './metal-body';

function Frame({ size, children }) {
  return (
    <Svg width={size} height={size} viewBox={MELTAN_VIEWBOX}>
      {children}
    </Svg>
  );
}

export function IdleFrame({ size }) {
  return (
    <Frame size={size}>
      <MeltanBody arm="down" mouth="smile" />
    </Frame>
  );
}

// Crouch: body squashed down, ready to bounce.
export function CrouchFrame({ size }) {
  return (
    <Frame size={size}>
      <MeltanBody arm="down" mouth="smile" squash={0.88} />
    </Frame>
  );
}

// Jump up: stretched, arms raised, happy eye.
export function JumpFrame({ size }) {
  return (
    <Frame size={size}>
      <MeltanBody arm="thumbs" mouth="grin" happy lift={22} squash={1.06} />
    </Frame>
  );
}

// Peak of the jump: highest point, happy eye.
export function PeakFrame({ size }) {
  return (
    <Frame size={size}>
      <MeltanBody arm="raised" mouth="grin" happy lift={28} />
    </Frame>
  );
}

// Land: squashed flat on impact (extra squishy since it's liquid metal).
export function LandFrame({ size }) {
  return (
    <Frame size={size}>
      <MeltanBody arm="thumbs" mouth="grin" happy squash={0.8} />
    </Frame>
  );
}

// Settle: back to standing, happy eye.
export function SettleFrame({ size }) {
  return (
    <Frame size={size}>
      <MeltanBody arm="thumbs" mouth="grin" happy />
    </Frame>
  );
}

// Frame order for each animation name, matching the BuddySprite `anim` prop.
export const METAL_ANIMATIONS = {
  idle: [IdleFrame],
  great: [CrouchFrame, JumpFrame, PeakFrame, LandFrame, SettleFrame],
  hang: [MetalHangSwingLeftFrame, MetalHangIdleFrame, MetalHangSwingRightFrame, MetalHangIdleFrame],
};

// Frames per second for each animation.
export const METAL_FPS = {
  idle: 3,
  great: 8,
  hang: 4,
};