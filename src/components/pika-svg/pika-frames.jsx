// components/pika-svg/pika-frames.jsx
// The electric mouse buddy as an animation. Each export renders one full SVG frame.
// `great` is a celebration: crouch (wind-up) -> jump with raised thumbs-up ->
// land with a squash -> settle back into the happy pose.
import Svg from 'react-native-svg';
import { PikaHangIdleFrame, PikaHangSwingLeftFrame, PikaHangSwingRightFrame } from '../hanging-modal/pet-hang-frames';
import { PIKA_VIEWBOX, PikaBody } from './pika-body';

function Frame({ size, children }) {
  return (
    <Svg width={size} height={size} viewBox={PIKA_VIEWBOX}>
      {children}
    </Svg>
  );
}

export function IdleFrame({ size }) {
  return (
    <Frame size={size}>
      <PikaBody arm="raised" mouth="smile" />
    </Frame>
  );
}

// Crouch: body squashed down, arms lowered to wind up the jump.
export function CrouchFrame({ size }) {
  return (
    <Frame size={size}>
      <PikaBody arm="down" mouth="smile" squash={0.9} />
    </Frame>
  );
}

// Jump up: body stretched, thumbs up, happy eyes and grin.
export function JumpFrame({ size }) {
  return (
    <Frame size={size}>
      <PikaBody arm="thumbs" mouth="grin" happy lift={22} squash={1.06} />
    </Frame>
  );
}

// Peak of the jump: highest point, arm still up.
export function PeakFrame({ size }) {
  return (
    <Frame size={size}>
      <PikaBody arm="thumbs" mouth="grin" happy lift={28} />
    </Frame>
  );
}

// Land: squashed flat on impact, thumb still up.
export function LandFrame({ size }) {
  return (
    <Frame size={size}>
      <PikaBody arm="thumbs" mouth="grin" happy squash={0.84} />
    </Frame>
  );
}

// Settle: back to standing, thumbs up, grinning.
export function SettleFrame({ size }) {
  return (
    <Frame size={size}>
      <PikaBody arm="thumbs" mouth="grin" happy />
    </Frame>
  );
}

// Frame order for each animation name, matching the BuddySprite `anim` prop.
export const PIKA_ANIMATIONS = {
  idle: [IdleFrame],
  great: [CrouchFrame, JumpFrame, PeakFrame, LandFrame, SettleFrame],
  hang: [PikaHangSwingLeftFrame, PikaHangIdleFrame, PikaHangSwingRightFrame, PikaHangIdleFrame],
};

// Frames per second for each animation.
export const PIKA_FPS = {
  idle: 3,
  great: 8,
  hang: 4,
};