// components/capy-svg/capy-frames.jsx
// The leaf-hat capybara buddy as an animation. Each export renders one full SVG frame.
// `great` is a celebration: crouch (wind-up) -> jump with raised arm ->
// land with a squash -> settle back into the happy pose.
import Svg from 'react-native-svg';
import { CapyHangIdleFrame, CapyHangSwingLeftFrame, CapyHangSwingRightFrame } from '../hanging-modal/pet-hang-frames';
import { CAPY_VIEWBOX, CapyBody } from './capybara-body';

function Frame({ size, children }) {
  return (
    <Svg width={size} height={size} viewBox={CAPY_VIEWBOX}>
      {children}
    </Svg>
  );
}

export function IdleFrame({ size }) {
  return (
    <Frame size={size}>
      <CapyBody arm="raised" mouth="smile" />
    </Frame>
  );
}

// Crouch: body squashed down, arms lowered to wind up the jump.
export function CrouchFrame({ size }) {
  return (
    <Frame size={size}>
      <CapyBody arm="down" mouth="smile" squash={0.9} />
    </Frame>
  );
}

// Jump up: body stretched, arms cheering, happy eyes and grin.
export function JumpFrame({ size }) {
  return (
    <Frame size={size}>
      <CapyBody arm="thumbs" mouth="grin" happy lift={22} squash={1.06} />
    </Frame>
  );
}

// Peak of the jump: highest point, arms still up.
export function PeakFrame({ size }) {
  return (
    <Frame size={size}>
      <CapyBody arm="thumbs" mouth="grin" happy lift={28} />
    </Frame>
  );
}

// Land: squashed flat on impact, arms still up.
export function LandFrame({ size }) {
  return (
    <Frame size={size}>
      <CapyBody arm="thumbs" mouth="grin" happy squash={0.84} />
    </Frame>
  );
}

// Settle: back to standing, happy eyes and grin.
export function SettleFrame({ size }) {
  return (
    <Frame size={size}>
      <CapyBody arm="thumbs" mouth="grin" happy />
    </Frame>
  );
}

// Frame order for each animation name, matching the BuddySprite `anim` prop.
export const CAPY_ANIMATIONS = {
  idle: [IdleFrame],
  great: [CrouchFrame, JumpFrame, PeakFrame, LandFrame, SettleFrame],
  hang: [CapyHangSwingLeftFrame, CapyHangIdleFrame, CapyHangSwingRightFrame, CapyHangIdleFrame],
};

// Frames per second for each animation.
export const CAPY_FPS = {
  idle: 3,
  great: 8,
  hang: 4,
};