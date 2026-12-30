import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenFooter from '@/components/screen-footer';
import ScreenHeader from '@/components/screen-header';
import { PokemonColors } from '@/constants/app-theme';
import { createContact, filterContacts, findSelfContact, groupContactsByLetter } from '@/utils/contacts';
import { getContacts, saveContacts } from '@/utils/contacts-storage';

export default function ContactsScreen() {
  const router = useRouter();
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [myName, setMyName] = useState('');

  // Reload each time the screen is shown so edits from the detail screen appear.
  useFocusEffect(
    useCallback(() => {
      getContacts().then(setContacts);
    }, [])
  );

  const groups = useMemo(
    () => groupContactsByLetter(filterContacts(contacts, search)),
    [contacts, search]
  );

  // Creates the "Myself" contact (your name) if it doesn't exist yet.
  const addMyself = async () => {
    const name = myName.trim();
    if (!name) return;
    const list = await getContacts();
    if (findSelfContact(list)) return;
    const self = { ...createContact({ id: `self-${Date.now()}`, name }), isSelf: true };
    const next = [...list, self];
    await saveContacts(next);
    setContacts(next);
    setMyName('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <ScreenHeader
          eyebrow="ROSTER"
          eyebrowMuted={`${contacts.length} TRAINER${contacts.length !== 1 ? 'S' : ''} SAVED`}
          title="Saved contacts"
        />

        <View style={styles.searchWrap}>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search trainers"
            placeholderTextColor="#9A9EA8"
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>

        {!findSelfContact(contacts) && (
          <View style={styles.myselfRow}>
            <TextInput
              style={styles.myselfInput}
              value={myName}
              onChangeText={setMyName}
              placeholder="Your name (Myself)"
              placeholderTextColor="#9A9EA8"
              autoCorrect={false}
            />
            <Pressable onPress={addMyself} style={({ pressed }) => [styles.myselfButton, pressed && styles.pressed]}>
              <Text style={styles.myselfButtonText}>Save me</Text>
            </Pressable>
          </View>
        )}

        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>
          {contacts.length === 0 && (
            <Text style={styles.emptyText}>No trainers saved yet. Add one to get started.</Text>
          )}

          {groups.map((group) => (
            <View key={group.letter} style={styles.group}>
              <Text style={styles.letter}>{group.letter}</Text>
              {group.items.map((contact) => {
                const defaultPayment = (contact.payments ?? []).find((p) => p.isDefault) ?? contact.payments?.[0];
                return (
                  <Pressable
                    key={contact.id}
                    onPress={() => router.push({ pathname: '/contact', params: { id: contact.id } })}
                    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{contact.name.slice(0, 2).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{contact.name}</Text>
                      {defaultPayment ? (
                        <Text style={styles.paymentTag}>{defaultPayment.provider}</Text>
                      ) : (
                        <Text style={styles.noPayment}>NO PAYMENT INFO YET</Text>
                      )}
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </ScrollView>

        <ScreenFooter
          showBack
          onBack={() => router.back()}
          nextLabel="+ Add trainer"
          onNext={() => router.push('/contact')}
          hintLeft="ENTER ADD"
          hintRight="BKSP BACK"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: PokemonColors.cream },
  card: { flex: 1, backgroundColor: PokemonColors.cream },
  searchWrap: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  searchInput: { fontSize: 14, color: PokemonColors.bodyText },
  myselfRow: { flexDirection: 'row', gap: 8, marginHorizontal: 20, marginBottom: 10 },
  myselfInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: '#FFFFFF',
    fontSize: 14,
    color: PokemonColors.bodyText,
  },
  myselfButton: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
  },
  myselfButtonText: { fontSize: 13, fontWeight: '800', color: PokemonColors.bodyText },
  content: { flex: 1, backgroundColor: '#FFFFFF' },
  contentInner: { paddingHorizontal: 20, paddingVertical: 12, gap: 12, paddingBottom: 40 },
  group: { gap: 10 },
  letter: { fontSize: 12, fontWeight: '700', color: PokemonColors.mutedText },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    padding: 14,
    backgroundColor: PokemonColors.contentBackground,
  },
  pressed: { opacity: 0.8 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#4C9A4C',
    backgroundColor: '#C8E6C0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '800', color: PokemonColors.bodyText },
  name: { fontSize: 16, fontWeight: '800', color: PokemonColors.bodyText },
  paymentTag: { fontSize: 12, fontWeight: '700', color: '#2F6B2F', marginTop: 4 },
  noPayment: { fontSize: 11, color: PokemonColors.mutedText, marginTop: 4, letterSpacing: 0.5 },
  chevron: { fontSize: 22, fontWeight: '700', color: PokemonColors.bodyText },
  emptyText: { textAlign: 'center', fontSize: 14, color: PokemonColors.mutedText, marginTop: 40 },
});
