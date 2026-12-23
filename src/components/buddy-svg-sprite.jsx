// components/buddy-svg-sprite.jsx
// SVG version of BuddySprite. Same props and slide-in behavior, but frames are
// rendered as vector components instead of PNG images. PNG pets are unchanged.
import { useEffect, useRef, useState } from 'react';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { CAPY_ANIMATIONS, CAPY_FPS } from './capybara-svg/capybara-frames';
import { METAL_ANIMATIONS, METAL_FPS } from './metal-svg/metal-frames';
import { PIKA_ANIMATIONS, PIKA_FPS } from './pika-svg/pika-frames';

// Pets with their own SVG set. Anything else uses the default buddy.
const PET_SETS = {
  capybara: { animations: CAPY_ANIMATIONS, fps: CAPY_FPS },
  pika: { animations: PIKA_ANIMATIONS, fps: PIKA_FPS },
  metal: { animations: METAL_ANIMATIONS, fps: METAL_FPS }
};

// Static idle frame for a pet, used by the picker. Returns null for unknown pets.
export function PetPreview({ pet, size = 90 }) {
  const set = PET_SETS[pet];
  const Idle = set?.animations?.idle?.[0];
  if (!Idle) return null;
  return <Idle size={size} />;
}


// Named one-off reactions, built from each pet's existing frames.
// Each entry is a list of frame indexes into that pet's `great` sequence:
// 0 Crouch, 1 Jump, 2 Peak, 3 Land, 4 Settle.
export const REACTION_FRAMES = {
  peak: [2],          // hold the jump peak briefly (e.g. item added)
  land: [3, 4],       // squash then settle (e.g. person tagged)
  jump: [0, 1, 2, 3, 4], // full celebration
};

export default function BuddySvgSprite({
  pet,
  anim = 'idle',
  size = 150,
  fps,
  loop = true,
  onFinish,
  style,
  // Optional one-off reaction: change `reactionKey` to replay it; `reaction` picks a name from REACTION_FRAMES.
  reaction,
  reactionKey = 0,
}) {
  const set = PET_SETS[pet] ?? { animations: CAPY_ANIMATIONS, fps: CAPY_FPS };
  const baseFrames = set.animations[anim] ?? set.animations.idle;
  const greatFrames = set.animations.great ?? baseFrames;
  // An explicit fps prop wins; otherwise use the animation's own rate.
  const frameRate = fps ?? set.fps[anim] ?? 3;
  const [i, setI] = useState(0);
  const [reactionIndexes, setReactionIndexes] = useState(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  // Replay a reaction whenever the parent bumps reactionKey (skip the first mount).
  const lastReactionKey = useRef(reactionKey);
  useEffect(() => {
    if (!reaction || reactionKey === lastReactionKey.current) return;
    lastReactionKey.current = reactionKey;
    setReactionIndexes(REACTION_FRAMES[reaction] ?? null);
    setI(0);
  }, [reaction, reactionKey]);

  // Reaction frames map into the `great` sequence; otherwise use the base animation.
  const frames = reactionIndexes
    ? reactionIndexes.map((idx) => greatFrames[idx]).filter(Boolean)
    : baseFrames;

  useEffect(() => {
    if (frames.length <= 1) return;

    const id = setInterval(() => {
      setI((cur) => {
        const next = cur + 1;
        if (next < frames.length) return next;
        if (reactionIndexes) {
          // Reaction finished: drop back to the base animation.
          clearInterval(id);
          setReactionIndexes(null);
          return 0;
        }
        if (loop) return 0;
        clearInterval(id);
        onFinishRef.current?.();
        return cur; // hold the last frame
      });
    }, 1000 / frameRate);

    return () => clearInterval(id);
  }, [anim, loop, frameRate, frames.length, reactionIndexes]);

  // Changing animation remounts the frame at index 0 without a state update in an effect.
  const Current = frames[i] ?? frames[0];

  return (
    <Animated.View
      key={`${anim}-${reactionIndexes ? 'r' : 'b'}`}
      entering={SlideInRight.duration(100)}
      exiting={SlideOutRight.duration(300)}
      style={style}
      pointerEvents="none"
    >
      <Current size={size} />
    </Animated.View>
  );
}
