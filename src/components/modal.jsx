import { AppContext } from '@/context/context';
import { useContext, useEffect, useState } from 'react';
import { Pressable, Modal as RNModal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import Svg from 'react-native-svg';

import BuddySvgSprite from '@/components/buddy-svg-sprite';
import { HANGING_MODAL_ANIMATIONS, HANGING_MODAL_FPS } from '@/components/hanging-modal/modal-frames';
import { ModalRopeTop } from '@/components/hanging-modal/modal-rope';
import { PokemonTypography } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';

// Sign size on screen. The SVG viewBox is 360 x 420; the sign body spans y 140 to 336.
const WIDTH = 300;
const HEIGHT = 350;
const VIEW_W = 360;
const SCALE = WIDTH / VIEW_W;
// Close button centre and radius in viewBox units, at the settled position (dropY 140).
const CLOSE_X = 306;
const CLOSE_Y = 152;
const CLOSE_R = 24;
// The pet stands on top of the rope, which starts at the top of the SVG.
const PET_SIZE = 96;
const PET_TOP = -PET_SIZE + 6;
const LINE_CHARS = 20;

// Split the message into lines that fit the sign's parchment (max 4).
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
  const { height: screenHeight } = useWindowDimensions();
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
  // The overlay centres the sign, so the sign's top edge sits this far below the screen top.
  const signTop = Math.max(0, (screenHeight - HEIGHT) / 2);
  const isSettled = frameIndex >= frameCount - 1;

  // The close button is positioned from the same SVG coordinates, so it always lines up with the drawn ✕.
  const closeLeft = (CLOSE_X - CLOSE_R) * SCALE;
  const closeTop = (CLOSE_Y - CLOSE_R) * SCALE;
  const closeSize = CLOSE_R * 2 * SCALE;

  return (
    <View style={styles.stage}>
      <View style={styles.signBox}>
        {/* Rope from the top of the screen down to the sign's top edge. The SVG rope
            takes over from there and stretches as the sign drops in. */}
        <Svg
          pointerEvents="none"
          width={WIDTH}
          height={signTop}
          viewBox={`0 0 ${VIEW_W} ${signTop / SCALE}`}
          style={{ position: 'absolute', top: -signTop, left: 0 }}
        >
          <ModalRopeTop length={signTop / SCALE} x={180} />
        </Svg>

        <View style={styles.petWrap} pointerEvents="none">
          <BuddySvgSprite pet={pet} anim="hang" size={PET_SIZE} />
        </View>

        {!!title && <Text style={styles.titleText}>{title}</Text>}

        <Frame width={WIDTH} height={HEIGHT} lines={lines} />

        {isSettled && (
          <Pressable
            onPress={onClose}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={[styles.closeHit, { left: closeLeft, top: closeTop, width: closeSize, height: closeSize }]}
          />
        )}
      </View>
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
  // Everything (pet, title, sign, close button) is positioned relative to this box.
  signBox: {
    width: WIDTH,
    height: HEIGHT,
    alignItems: 'center',
  },
  petWrap: {
    position: 'absolute',
    top: PET_TOP,
    alignSelf: 'center',
    zIndex: 2,
  },
  titleText: {
    position: 'absolute',
    top: -36,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: PokemonTypography.eyebrow.fontFamily,
    color: '#FFFFFF',
    textAlign: 'center',
    width: WIDTH,
  },
  closeHit: {
    position: 'absolute',
    borderRadius: 999,
    zIndex: 3,
  },
});
