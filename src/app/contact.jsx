import ScreenFooter from '@/components/screen-footer';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import {
  createContact,
  isNameTaken,
  isValidContactName,
  removePayment,
  renameContact,
  setDefaultPayment,
} from '@/utils/contacts';
import { getContacts, saveContacts } from '@/utils/contacts-storage';
import { notify } from '@/utils/notify';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Used for both adding a new trainer (no id param) and editing an existing one, including Myself.
export default function ContactDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const playTap = useSoundEffect(Sounds.tap);
  const isNew = !id;

  const [contact, setContact] = useState(null);
  const [name, setName] = useState('');
  const [loaded, setLoaded] = useState(false);

  // Reload when the screen is shown, so payments added on the payment screen appear.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getContacts().then((list) => {
        if (cancelled) return;
        const found = list.find((c) => c.id === id) ?? null;
        setContact(found);
        setName(found?.name ?? '');
        setLoaded(true);
      });
      return () => {
        cancelled = true;
      };
    }, [id])
  );

  // Creates the trainer (new) or renames it (existing).
  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (!isValidContactName(trimmed)) {
      notify('Name needed', 'Enter a name with at least one letter.');
      return;
    }
    const list = await getContacts();
    if (isNameTaken(list, trimmed, isNew ? null : id)) {
      notify('Name already saved', 'Another trainer already uses that name.');
      return;
    }

    const next = isNew
      ? [...list, { ...createContact({ id: `${Date.now()}`, name: trimmed }), createdAt: Date.now() }]
      : list.map((c) => (c.id === id ? renameContact(c, trimmed) : c));
    await saveContacts(next);
    playTap();
    router.back();
  };

  const updateContact = async (updater) => {
    const list = await getContacts();
    const next = list.map((c) => (c.id === id ? updater(c) : c));
    await saveContacts(next);
    setContact(next.find((c) => c.id === id) ?? null);
  };

  const handleSetDefault = (paymentId) => {
    updateContact((c) => setDefaultPayment(c, paymentId));
    playTap();
  };

  const handleRemovePayment = (paymentId) => {
    updateContact((c) => removePayment(c, paymentId));
    playTap();
  };

  if (!isNew && loaded && !contact) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.card}>
          <Text style={styles.notFound}>Trainer not found.</Text>
          <ScreenFooter showBack onBack={() => router.back()} nextLabel="Back" onNext={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>{isNew ? 'NEW TRAINER' : contact?.isSelf ? 'MYSELF' : 'TRAINER'}</Text>
          <Text style={styles.title}>{isNew ? 'Add trainer' : contact?.name}</Text>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>{isNew ? 'TRAINER NAME' : 'RENAME'}</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter name..."
            placeholderTextColor="#9A9EA8"
            autoCorrect={false}
          />
          <Pressable onPress={handleSaveName} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}>
            <Text style={styles.saveButtonText}>{isNew ? 'Save trainer' : 'Save name'}</Text>
          </Pressable>

          {!isNew && contact && (
            <>
              <Text style={styles.label}>PAYMENT METHODS</Text>
              {(contact.payments ?? []).length === 0 && <Text style={styles.emptyText}>No payment methods yet.</Text>}
              {(contact.payments ?? []).map((p) => (
                <View key={p.id} style={styles.paymentCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.paymentProvider}>
                      {p.provider}
                      {p.isDefault ? '  · DEFAULT' : ''}
                    </Text>
                    {!!p.accountName && <Text style={styles.paymentDetail}>{p.accountName}</Text>}
                    {!!p.accountNumber && <Text style={styles.paymentDetail}>{p.accountNumber}</Text>}
                    {!!p.qrUri && <Text style={styles.paymentDetail}>QR code saved</Text>}
                  </View>
                  {!p.isDefault && (
                    <Pressable onPress={() => handleSetDefault(p.id)} style={styles.smallButton}>
                      <Text style={styles.smallButtonText}>Make default</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={() => handleRemovePayment(p.id)} style={styles.smallButton}>
                    <Text style={styles.smallButtonText}>Delete</Text>
                  </Pressable>
                </View>
              ))}
              <Pressable
                onPress={() => router.push({ pathname: '/payment', params: { contactId: contact.id } })}
                style={({ pressed }) => [styles.addPaymentButton, pressed && styles.pressed]}
              >
                <Text style={styles.addPaymentText}>+ Add payment method</Text>
              </Pressable>
            </>
          )}
        </ScrollView>

        <ScreenFooter showBack onBack={() => router.back()} nextLabel="Done" onNext={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: PokemonColors.cream },
  card: { flex: 1, backgroundColor: PokemonColors.cream },
  header: { backgroundColor: PokemonColors.navy, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 },
  eyebrow: { fontSize: 11, fontWeight: '700', color: PokemonColors.yellow, letterSpacing: 1.5, marginBottom: 6 },
  title: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  content: { flex: 1, backgroundColor: '#FFFFFF' },
  contentInner: { paddingHorizontal: 20, paddingVertical: 20, gap: 10, paddingBottom: 40 },
  label: { fontSize: 12, fontWeight: '700', color: PokemonColors.mutedText, letterSpacing: 1, marginTop: 8 },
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
  saveButton: {
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
    alignItems: 'center',
  },
  saveButtonText: { fontSize: 15, fontWeight: '800', color: PokemonColors.bodyText },
  emptyText: { fontSize: 14, color: PokemonColors.mutedText },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    padding: 12,
    backgroundColor: PokemonColors.contentBackground,
  },
  paymentProvider: { fontSize: 15, fontWeight: '800', color: PokemonColors.bodyText },
  paymentDetail: { fontSize: 13, color: PokemonColors.mutedText, marginTop: 2 },
  smallButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: '#FFFFFF',
  },
  smallButtonText: { fontSize: 12, fontWeight: '700', color: PokemonColors.bodyText },
  addPaymentButton: {
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: PokemonColors.border,
    alignItems: 'center',
  },
  addPaymentText: { fontSize: 14, fontWeight: '700', color: PokemonColors.bodyText },
  notFound: { textAlign: 'center', fontSize: 15, fontWeight: '700', color: PokemonColors.bodyText, margin: 30 },
  pressed: { opacity: 0.8 },
});
