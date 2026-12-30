import { AppContext } from '@/context/context';
import { useContext, useEffect, useState } from 'react';
import { Modal as RNModal, Pressable, StyleSheet, Text, View } from 'react-native';

import BuddySvgSprite from '@/components/buddy-svg-sprite';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { HANGING_MODAL_ANIMATIONS, HANGING_MODAL_FPS } from '@/components/hanging-modal/modal-frames';

const WIDTH = 300;
const HEIGHT = 350;
// Close button centre and radius in the SVG viewBox (360 x 420), idle position.
const VIEW_W = 360;
const CLOSE_X = 306;
const CLOSE_Y = 152;
const CLOSE_R = 24;
const SCALE = WIDTH / VIEW_W;
const LINE_CHARS = 20;

// Split the message into lines that fit the sign's parchment.
function toLines(text = '') {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > LINE_CHARS && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

export default function Modal(props) {
  const playTap = useSoundEffect(Sounds.tap);

  const handleClose = () => {
    props.closeModal();
    playTap();
  };

  return (
    <RNModal
      visible={!!props.isModal}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        {props.isModal && <HangingSign title={props.title} text={props.text} onClose={handleClose} />}
      </View>
    </RNModal>
  );
}

// Mounted each time the modal opens, so the drop-in always starts from the top.
function HangingSign({ title, text, onClose }) {
  const { pet } = useContext(AppContext);
  const [frameIndex, setFrameIndex] = useState(0);
  const frames = HANGING_MODAL_ANIMATIONS.dropIn;
  const frameCount = frames.length;
  const lines = toLines(text);

  useEffect(() => {
    const id = setInterval(() => {
      setFrameIndex((cur) => {
        if (cur + 1 < frameCount) return cur + 1;
        clearInterval(id);
        return cur;
      });
    }, 1000 / HANGING_MODAL_FPS.dropIn);
    return () => clearInterval(id);
  }, [frameCount]);

  const Frame = frames[frameIndex] ?? HANGING_MODAL_ANIMATIONS.idle[0];
  const isSettled = frameIndex >= frameCount - 1;
  const closeLeft = (CLOSE_X - CLOSE_R) * SCALE;
  const closeTop = (CLOSE_Y - CLOSE_R) * SCALE;
  const closeSize = CLOSE_R * 2 * SCALE;

  return (
    <View style={styles.stage}>
      {!!title && <Text style={styles.titleText}>{title}</Text>}
      <View style={styles.petWrap} pointerEvents="none">
        <BuddySvgSprite pet={pet} anim="idle" size={110} />
      </View>
      <Frame width={WIDTH} height={HEIGHT} lines={lines} />
      {isSettled && (
        <Pressable
          onPress={onClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={[styles.closeHit, { left: closeLeft, top: closeTop, width: closeSize, height: closeSize }]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stage: {
    width: WIDTH,
    alignItems: 'center',
  },
  petWrap: {
    alignItems: 'center',
    marginBottom: -20,
    zIndex: 1,
  },
  titleText: {
    fontSize: 21,
    fontWeight: '700',
    color: PokemonColors.yellow,
    textAlign: 'center',
    marginBottom: 8,
  },
  closeHit: {
    position: 'absolute',
    borderRadius: 999,
  },
});
