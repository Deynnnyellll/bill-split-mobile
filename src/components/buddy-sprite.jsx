import { getFrames } from '@/constants/sprites';
import { useEffect, useState } from 'react';
import { Image } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';

export default function BuddySprite({
  pet,
  anim = 'idle',
  size = 150,
  fps = 3,
  loop = true,
  onFinish,
  style
}) {
  const frames = getFrames(pet, anim);
  const [i, setI] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setI(0);
    if (frames.length <= 1) return;

    const id = setInterval(() => {
      setI((cur) => {
        const next = cur + 1;
        if (next < frames.length) return next;
        if (loop) return 0;
        clearInterval(id);
        onFinish?.();
        return cur; // hold last frame
      });
    }, 1000 / fps);

    return () => clearInterval(id);
  }, [pet, anim, loop, fps]);

  useEffect(() => {
    setTimeout(() => {
        setVisible(false)
    }, 2000);
  }, [])

  return (
    <Animated.View entering={SlideInRight.duration(100)} exiting={SlideOutRight.duration(300)} style={style} pointerEvents="none">
      <Image
        source={frames[i]}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}