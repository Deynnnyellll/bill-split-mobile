import { EditIcon } from '@/components/ui/edit';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { AppContext } from '@/context/context';
import { deleteSplitFromHistory, getSplitHistory } from '@/utils/split-history';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ReceiptView from '@/components/receipt-view';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { notify } from '@/utils/notify';


export default function HistoryRecordScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const playTap = useSoundEffect(Sounds.tap);
  const { setMembers, setItems, setAssignments } = useContext(AppContext);
  const [confirmEdit, setConfirmEdit] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSplitHistory().then((all) => {
      if (cancelled) return;
      const found = all.find((split) => split.id === id);
      setRecord(found ?? null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleClearItem = async () => {
    if(!id) return;
    await deleteSplitFromHistory(id)
    setConfirmEdit(false);
  }

  const handleEdit = () => {
    if(!record) return;

    setMembers(record.members);
    setItems(record.items);

    handleClearItem();
    router.push("party");
    playTap();
  }

  const handleDownload = async () => {
    if (busy) return;
    setBusy('download');
    const fileName = `receipt-${Date.now()}.png`;

    try {
      if (Platform.OS === 'web') {
        const html2canvas = (await import('html2canvas')).default;
        const node = document.getElementById('receipt-capture');
        const canvas = await html2canvas(node, { backgroundColor: null, scale: 2 });
        const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
        const file = new File([blob], fileName, { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Bill receipt' });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        return;
      }

      const MediaLibrary = await import('expo-media-library');
      const { captureRef } = await import('react-native-view-shot');

      const { status } = await MediaLibrary.requestPermissionsAsync(true);
      if (status !== 'granted') {
        notify('Permission needed', 'Allow photo access to save the receipt.');
        return;
      }
      const uri = await captureRef(receiptRef, { format: 'png', quality: 1, result: 'tmpfile' });
      await MediaLibrary.saveToLibraryAsync(uri);
      notify('Receipt saved', 'You can find it in your Photos.');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error(err);
        notify('Could not save receipt', 'Try again in a moment.');
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        {/* Web-only — native builds don't need to advertise themselves */}
        {Platform.OS === 'web' && (
          <Link href="/download" asChild>
            <View style={styles.downloadBanner}>
              <Text style={styles.bannerText}>Get the native app →</Text>
            </View>
          </Link>
        )}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>PAST ENCOUNTER</Text>
          <Text style={styles.title}>
            {record ? formatDate(record.date) : 'Loading receipt…'}
          </Text>
        </View>

        {loading && (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={PokemonColors.border} />
          </View>
        )}

        {!loading && !record && (
          <View style={styles.centerState}>
            <Text style={styles.notFoundText}>This split couldn't be found.</Text>
            <Pressable
              onPress={() => {
                router.back();
                playTap();
              }}>
              <Text style={styles.notFoundSubtext}>Back to history</Text>
            </Pressable>
          </View>
        )}

        {!loading && record && (
          <>
            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentInner}
              showsVerticalScrollIndicator={false}
            >
              <ReceiptView
                items={record.items}
                members={record.members}
                total={record.total}
                assignments={record.assignments}
                itemFunders={record.itemFunders}
                handleDownload={handleDownload}
              />

              <Pressable style={styles.editContainer} onPress={() => setConfirmEdit(true)}>
                <EditIcon width={20} height={20} />
              </Pressable>
            </ScrollView>

            <Pressable
              onPress={() => {
                router.push("/history");
                playTap();
              }}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <Text style={styles.backButtonText}>Back to history</Text>
            </Pressable>
          </>
        )}
      </View>

      {confirmEdit && (
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Edit this record?</Text>
            <Text style={styles.confirmBody}>
              This removes the split and can't be undone.
            </Text>
            <View style={styles.confirmButtons}>
              <Pressable
                onPress={() => {
                  setConfirmEdit(false);
                  playTap();
                }}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleEdit}
                style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}
              >
                <Text style={styles.confirmButtonText}>Edit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PokemonColors.cream,
  },
  card: {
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
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentInner: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 30,
  },
  notFoundText: {
    fontSize: 15,
    fontWeight: '700',
    color: PokemonColors.bodyText,
    textAlign: 'center',
  },
  notFoundSubtext: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3E82AE',
    textDecorationLine: 'underline',
  },
  backButton: {
    margin: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  downloadBanner: {
    backgroundColor: PokemonColors.navy,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: PokemonColors.border,
    cursor: Platform.OS === 'web' ? 'pointer' : undefined,
  },
  bannerText: {
    color: PokemonColors.yellow,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
  editContainer: {
    width: 25,
    height: 25,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: "5%",
    right: "9%",
  },
  confirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    zIndex: 10000,
  },
  confirmCard: {
    width: '100%',
    backgroundColor: PokemonColors.cream,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    borderRadius: 18,
    padding: 20,
    gap: 14,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: PokemonColors.bodyText,
    textAlign: 'center',
  },
  confirmBody: {
    fontSize: 14,
    color: PokemonColors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: '#C1524C',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
  },
});