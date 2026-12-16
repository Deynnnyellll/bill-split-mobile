import { PokemonColors } from '@/constants/app-theme';
import { subscribe } from '@/utils/notify';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const AUTO_HIDE_MS = 3200;
const SLIDE_MS = 260;

// Floating banner that slides in from the top of the screen. Mounted once
// in the root layout so every screen can trigger it through notify().
export default function ToastHost() {
  const [toast, setToast] = useState(null);
  const slide = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef(null);

  useEffect(() => {
    return subscribe((next) => setToast(next));
  }, []);

  useEffect(() => {
    if (!toast) return;

    clearTimeout(hideTimer.current);
    slide.setValue(0);
    Animated.timing(slide, {
      toValue: 1,
      duration: SLIDE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    hideTimer.current = setTimeout(() => dismiss(), AUTO_HIDE_MS);
    return () => clearTimeout(hideTimer.current);
  }, [toast]);

  const dismiss = () => {
    Animated.timing(slide, {
      toValue: 0,
      duration: SLIDE_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => setToast(null));
  };

  if (!toast) return null;

  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] });

  return (
    <SafeAreaView pointerEvents="box-none" style={styles.host} edges={['top']}>
      <Animated.View style={[styles.toast, { transform: [{ translateY }], opacity: slide }]}>
        <Pressable onPress={dismiss} style={styles.pressable} accessibilityRole="alert">
          <Text style={styles.title}>{toast.title}</Text>
          {!!toast.message && <Text style={styles.message}>{toast.message}</Text>}
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20000,
    elevation: 20,
  },
  toast: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: PokemonColors.navy,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 8,
  },
  pressable: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: PokemonColors.yellow,
  },
  message: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
