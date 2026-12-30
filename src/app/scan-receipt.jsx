// app/scan-receipt.jsx
import { AppContext } from '@/context/context';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { parseReceiptLines } from '@/utils/parse-receipt-lines';
import { recognizeReceiptText } from '@/utils/receipt-ocr';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useContext, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenFooter from '@/components/screen-footer';
import ScreenHeader from '@/components/screen-header';

export default function ScanReceiptScreen() {
  const router = useRouter();
  const playTap = useSoundEffect(Sounds.tap);
  const { setItems } = useContext(AppContext);

  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState([]); // [{ key, name, price: string }]
  const [errorText, setErrorText] = useState(null);

  const runOcr = async (uri) => {
    setBusy(true);
    setErrorText(null);
    try {
      const lines = await recognizeReceiptText(uri);
      const parsed = parseReceiptLines(lines);
      console.log('OCR raw lines:', lines);
      console.log('Parser output:', parsed);
      setRows(
        parsed.map((item, idx) => ({
          key: `${Date.now()}-${idx}`,
          name: item.name,
          price: String(item.price),
        }))
      );
      if (parsed.length === 0) {
        setErrorText("Couldn't find any items on that photo. Try a clearer shot, or add them manually.");
      }
    } catch (err) {
      console.warn('OCR failed:', err);
      setErrorText('Scanning failed. Try again, or add the items manually.');
    } finally {
      setBusy(false);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setErrorText('Camera permission is needed to scan. You can also pick a photo instead.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
    if (result.canceled) return;
    playTap();
    runOcr(result.assets[0].uri);
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (result.canceled) return;
    playTap();
    runOcr(result.assets[0].uri);
  };

  const updateRow = (key, field, value) => {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  };

  const removeRow = (key) => {
    setRows((prev) => prev.filter((row) => row.key !== key));
    playTap();
  };

  const validRows = rows.filter((row) => row.name.trim() && parseFloat(row.price) > 0);

  const addToBill = () => {
    if (validRows.length === 0) return;
    setItems((prev) => [
      ...prev,
      ...validRows.map((row, idx) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        name: row.name.trim(),
        price: parseFloat(row.price),
        category: '',
      })),
    ]);
    playTap();
    router.push('/item');
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <ScreenHeader
          eyebrow="STEP 2 / 5"
          eyebrowMuted="SCAN RECEIPT"
          title="Scan the bill"
          currentStep={2}
        />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.captureRow}>
            <Pressable
              onPress={takePhoto}
              disabled={busy}
              style={({ pressed }) => [styles.captureBtn, pressed && styles.pressed]}
            >
              <Text style={styles.captureBtnText}>Take photo</Text>
            </Pressable>
            <Pressable
              onPress={pickPhoto}
              disabled={busy}
              style={({ pressed }) => [styles.captureBtnAlt, pressed && styles.pressed]}
            >
              <Text style={styles.captureBtnAltText}>Pick from gallery</Text>
            </Pressable>
          </View>

          {busy && (
            <View style={styles.busyBox}>
              <ActivityIndicator size="large" color={PokemonColors.border} />
              <Text style={styles.busyText}>Reading the bill…</Text>
            </View>
          )}

          {!!errorText && <Text style={styles.errorText}>{errorText}</Text>}

          {!busy && rows.length > 0 && (
            <>
              <Text style={styles.metaText}>CHECK THE ITEMS · {validRows.length} READY</Text>
              {rows.map((row) => (
                <View key={row.key} style={styles.rowCard}>
                  <TextInput
                    style={[styles.input, styles.nameInput]}
                    value={row.name}
                    onChangeText={(v) => updateRow(row.key, 'name', v)}
                    placeholder="Item name"
                    placeholderTextColor="#9A9EA8"
                  />
                  <TextInput
                    style={[styles.input, styles.priceInput]}
                    value={row.price}
                    onChangeText={(v) => updateRow(row.key, 'price', v)}
                    placeholder="₱0"
                    placeholderTextColor="#9A9EA8"
                    keyboardType="decimal-pad"
                  />
                  <Pressable
                    onPress={() => removeRow(row.key)}
                    style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
                  >
                    <Text style={styles.removeBtnText}>×</Text>
                  </Pressable>
                </View>
              ))}
            </>
          )}
        </ScrollView>

        <ScreenFooter
          nextLabel={validRows.length > 0 ? `Add ${validRows.length} to bill` : 'Add to bill'}
          onNext={addToBill}
          onBack={() => router.push('/item')}
        />
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: PokemonColors.cream },
  card: { flex: 1, backgroundColor: PokemonColors.cream },
  content: { paddingHorizontal: 20, paddingVertical: 24, gap: 12, backgroundColor: '#FFFFFF', flexGrow: 1 },
  captureRow: { flexDirection: 'row', gap: 10 },
  captureBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
    alignItems: 'center',
  },
  captureBtnText: { fontSize: 15, fontWeight: '800', color: PokemonColors.bodyText },
  captureBtnAlt: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  captureBtnAltText: { fontSize: 15, fontWeight: '800', color: PokemonColors.bodyText },
  busyBox: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  busyText: { fontSize: 14, fontWeight: '600', color: PokemonColors.mutedText },
  errorText: { fontSize: 14, fontWeight: '600', color: '#C1524C' },
  metaText: { color: '#7A7E88', fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    padding: 10,
    backgroundColor: '#FFFFFF',
  },
  input: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    color: '#2A2A2A',
    backgroundColor: '#FFFFFF',
  },
  nameInput: { flex: 1, minWidth: 0 },
  priceInput: { width: 90 },
  removeBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: { fontSize: 15, fontWeight: '800', color: PokemonColors.border, lineHeight: 16 },
  pressed: { opacity: 0.8 },
});


