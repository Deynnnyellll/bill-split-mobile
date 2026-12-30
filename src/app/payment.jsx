import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import ScreenFooter from '@/components/screen-footer';
import ScreenHeader from '@/components/screen-header';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { addPayment, createPayment, isPaymentComplete, PAYMENT_PROVIDERS } from '@/utils/contacts';
import { getContacts, saveContacts } from '@/utils/contacts-storage';
import { notify } from '@/utils/notify';

export default function AddPaymentScreen() {
  const router = useRouter();
  const { contactId } = useLocalSearchParams();
  const playTap = useSoundEffect(Sounds.tap);
  const [provider, setProvider] = useState(PAYMENT_PROVIDERS[0]);
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [qrUri, setQrUri] = useState(null);
  const [saving, setSaving] = useState(false);

  // Picks a QR image from the library and keeps its URI.
  const pickQr = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (picked.canceled) return;
    setQrUri(picked.assets[0].uri);
    playTap();
  };

  const handleSave = async () => {
    if (saving) return;
    const payment = createPayment({
      id: `${Date.now()}`,
      provider,
      accountName,
      accountNumber,
      qrUri,
    });
    if (!isPaymentComplete(payment)) {
      notify('Add a number or QR', 'A payment needs an account number or a QR code.');
      return;
    }

    setSaving(true);
    const list = await getContacts();
    const target = list.find((c) => c.id === contactId);
    if (!target) {
      setSaving(false);
      notify('Trainer not found', 'Go back and pick the trainer again.');
      return;
    }

    const updated = list.map((c) => (c.id === contactId ? addPayment(target, payment) : c));
    await saveContacts(updated);
    setSaving(false);
    playTap();
    router.back();
  };

  return (
    <SafeAreaView style={styles.card}>
      <ScreenHeader eyebrow="PAYMENT" eyebrowMuted="MANUAL OR QR" title="Add payment method" />

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>PROVIDER</Text>
        <View style={styles.providerRow}>
          {PAYMENT_PROVIDERS.map((p) => (
            <Pressable
              key={p}
              onPress={() => setProvider(p)}
              style={[styles.providerChip, provider === p && styles.providerChipActive]}
            >
              <Text style={[styles.providerChipText, provider === p && styles.providerChipTextActive]}>{p}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>ACCOUNT NAME</Text>
        <TextInput
          style={styles.input}
          value={accountName}
          onChangeText={setAccountName}
          placeholder="e.g. Didin Santos"
          placeholderTextColor="#9A9EA8"
        />

        <Text style={styles.label}>ACCOUNT NUMBER</Text>
        <TextInput
          style={styles.input}
          value={accountNumber}
          onChangeText={setAccountNumber}
          placeholder="e.g. 09171234567"
          placeholderTextColor="#9A9EA8"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>OR UPLOAD QR CODE</Text>
        <Pressable onPress={pickQr} style={({ pressed }) => [styles.qrBox, pressed && styles.pressed]}>
          <Text style={styles.qrText}>{qrUri ? 'QR code selected · tap to change' : 'Tap to upload a QR image'}</Text>
        </Pressable>
      </ScrollView>

      <ScreenFooter
        showBack
        onBack={() => router.back()}
        nextLabel={saving ? 'Saving…' : 'Save payment'}
        onNext={handleSave}
        hintLeft="ENTER SAVE"
        hintRight="BKSP BACK"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: PokemonColors.cream },
  content: { flex: 1, backgroundColor: '#FFFFFF' },
  contentInner: { paddingHorizontal: 20, paddingVertical: 20, gap: 10, paddingBottom: 40 },
  label: { fontSize: 12, fontWeight: '700', color: PokemonColors.mutedText, letterSpacing: 1, marginTop: 8 },
  providerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  providerChip: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
  },
  providerChipActive: { backgroundColor: PokemonColors.yellow },
  providerChipText: { fontSize: 13, fontWeight: '700', color: PokemonColors.bodyText },
  providerChipTextActive: { color: PokemonColors.bodyText },
  input: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: PokemonColors.bodyText,
    backgroundColor: '#FFFFFF',
  },
  qrBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: PokemonColors.border,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  qrText: { fontSize: 14, fontWeight: '600', color: PokemonColors.mutedText },
  pressed: { opacity: 0.8 },
});
