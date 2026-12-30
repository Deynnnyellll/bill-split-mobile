import { PokemonColors } from '@/constants/app-theme';
import { markWhatsNewSeen } from '@/utils/whats-new';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const UPDATES = [
  {
    title: 'Receipt scanning (OCR)',
    body: 'Scan a receipt photo in the browser to pick out items and prices. Review the rows before adding them. Some lines may still need fixing by hand.',
  },
  {
    title: 'Contacts',
    body: 'Save trainers once and reuse them in any party. Contacts are listed A to Z and can be renamed or removed.',
  },
  {
    title: 'Payment options per trainer',
    body: 'Add GCash, Maya, bank, or other payment details for each trainer, or upload a QR code. On the receipt, tap a funder to see their payment options.',
  },
  {
    title: 'Myself',
    body: 'Add yourself as a contact and pick yourself from the party list. Your payment options show on the receipt too.',
  },
  {
    title: 'Pending and done splits',
    body: 'Mark a split as done once the funder has been paid. When you open the app, you get a reminder for splits still pending.',
  },
  {
    title: 'Hanging pop-up messages',
    body: 'Alerts now drop in on a hanging sign with your selected pet.',
  },
  {
    title: 'Imported splits show per-trainer details',
    body: 'Splits imported from a share code now show each trainer\'s items and totals.',
  },
];

export default function WhatsNewScreen() {
  const router = useRouter();

  const handleContinue = async () => {
    await markWhatsNewSeen();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>NEW IN THIS UPDATE</Text>
        <Text style={styles.title}>What's new</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {UPDATES.map((item) => (
          <View key={item.title} style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
          </View>
        ))}
      </ScrollView>

      <Pressable
        onPress={handleContinue}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Got it</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PokemonColors.cream,
  },
  header: {
    backgroundColor: PokemonColors.navy,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: PokemonColors.yellow,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  list: {
    padding: 20,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    color: PokemonColors.mutedText,
  },
  button: {
    margin: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  pressed: {
    opacity: 0.8,
  },
});
