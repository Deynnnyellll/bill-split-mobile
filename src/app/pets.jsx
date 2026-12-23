import useTyper from '@/hooks/useTyper';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BuddySvgSprite, { PetPreview } from '@/components/buddy-svg-sprite';
import ScreenFooter from '@/components/screen-footer';
import ScreenHeader from '@/components/screen-header';
import { PokemonColors } from '@/constants/app-theme';
import { PETS } from '@/constants/pets';
import { Sounds } from '@/constants/sounds';
import { AppContext } from '@/context/context';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { useContext, useState } from 'react';

import { savePet } from '@/utils/save-pet';

export default function PetScreen() {
  const DIALOG_TEXT = 'Who will keep an eye on the loot?';
  const TYPE_SPEED_MS = 30;

  const { pet, setPet } = useContext(AppContext);
  const [previewKey, setPreviewKey] = useState(0);
  const playTap = useSoundEffect(Sounds.confirm);
  const router = useRouter();

  const typedDialogText = useTyper(DIALOG_TEXT, TYPE_SPEED_MS);

  const selectedLabel = PETS.find((p) => p.id === pet)?.label ?? '';

  // Save immediately and replay the celebration so the choice feels confirmed.
  const handleChoosePet = (selectedPet) => {
    setPet(selectedPet);
    savePet(selectedPet);
    setPreviewKey((k) => k + 1);
    playTap();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <View style={styles.headerWrap}>
          <ScreenHeader
            eyebrow="CHOOSE YOUR PARTNER"
            eyebrowMuted="BILL NOT LOGGED YET"
            title="Pick your buddy"
          />
        </View>

        <View style={styles.dialogBox}>
          <Text style={styles.dialogText}>{typedDialogText}</Text>
          <Text style={styles.dialogArrow}>▼</Text>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
          {/* Live preview of the currently selected buddy */}
          <View style={styles.previewCard}>
            <Text style={styles.previewEyebrow}>YOUR BILL BUDDY</Text>
            <View style={styles.previewStage}>
              {pet ? (
                <BuddySvgSprite key={previewKey} pet={pet} anim="great" size={150} loop={false} />
              ) : (
                <Text style={styles.previewEmpty}>Tap a buddy below</Text>
              )}
            </View>
            <Text style={styles.previewName}>{selectedLabel || '—'}</Text>
          </View>

          <Text style={styles.sectionLabel}>CHOOSE ONE</Text>

          <View style={styles.grid}>
            {PETS.map((option) => {
              const selected = pet === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Choose ${option.label}`}
                  onPress={() => handleChoosePet(option.id)}
                  style={({ pressed }) => [
                    styles.tile,
                    selected && styles.tileSelected,
                    pressed && styles.tilePressed,
                  ]}
                >
                  {selected && (
                    <View style={styles.checkBadge}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>
                  )}
                  <PetPreview pet={option.id} size={80} />
                  <Text style={[styles.tileName, selected && styles.tileNameSelected]}>
                    {option.label.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.hint}>Your pick is saved automatically.</Text>
        </ScrollView>

        <ScreenFooter
          showBack={false}
          nextLabel="Home Screen"
          onNext={() => router.push('./')}
        />
      </View>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: PokemonColors.cream },
  card: { flex: 1, backgroundColor: PokemonColors.cream },
  headerWrap: { position: 'relative' },
  dialogBox: {
    backgroundColor: PokemonColors.cream,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomWidth: 3,
    borderBottomColor: PokemonColors.border,
  },
  dialogText: {
    color: PokemonColors.bodyText,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  dialogArrow: {
    position: 'absolute',
    right: 20,
    bottom: 8,
    color: '#C1524C',
    fontSize: 12,
  },
  content: { flex: 1, backgroundColor: '#FFFFFF' },
  contentInner: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 18,
  },
  previewCard: {
    alignItems: 'center',
    gap: 8,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    borderRadius: 16,
    backgroundColor: PokemonColors.darkContainer,
    paddingVertical: 18,
    paddingHorizontal: 14,
  },
  previewEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    color: PokemonColors.yellow,
  },
  previewStage: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewEmpty: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  previewName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'capitalize',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#7A7E88',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    width: '31%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  tileSelected: {
    borderColor: PokemonColors.border,
    borderBottomWidth: 5,
    backgroundColor: 'rgba(245, 196, 69, 0.35)',
  },
  tilePressed: { opacity: 0.85 },
  checkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PokemonColors.border,
    zIndex: 1,
  },
  checkText: {
    fontSize: 11,
    fontWeight: '800',
    color: PokemonColors.yellow,
  },
  tileName: {
    fontSize: 13,
    fontWeight: '700',
    color: PokemonColors.bodyText,
  },
  tileNameSelected: { fontWeight: '800' },
  hint: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7A7E88',
    textAlign: 'center',
  },
});
