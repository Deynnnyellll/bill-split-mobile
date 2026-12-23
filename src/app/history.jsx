import PokemonModal from '@/components/modal';
import BackPet from '@/components/ui/back-pet';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { notify } from '@/utils/notify';
import { decodeReceipt } from '@/utils/share-code';
import { clearSplitHistory, deleteSplitFromHistory, getSplitHistory, saveSplitToHistory } from '@/utils/split-history';
import { CameraView, scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function HistoryDetailScreen() {
  const router = useRouter();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isImportItemSuccess, setIsImportItemSuccess] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [itemToClear, setItemToClear] = useState();
  const [search, setSearch] = useState('');
  const playTap = useSoundEffect(Sounds.tap);

  // ---- Import bottom sheet ----
  const [showImport, setShowImport] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const [importValue, setImportValue] = useState('');
  const [importError, setImportError] = useState(false);
  const [importBusy, setImportBusy] = useState(false);

  // ---- QR scanner ----
  const [showScanner, setShowScanner] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const scanHandled = useRef(false);

  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showImport) {
      setSheetMounted(true);
      Animated.timing(slide, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (sheetMounted) {
      Animated.timing(slide, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => setSheetMounted(false));
    }
  }, [showImport]);

  const sheetTranslate = slide.interpolate({ inputRange: [0, 1], outputRange: [500, 0] });
  const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });

  const closeImport = () => {
    setShowImport(false);
    setImportValue('');
    setImportError(false);
  };

  const importCode = async (code) => {
    if (importBusy) return;

    const decoded = decodeReceipt(code);
    console.log('Decoded receipt:', decoded);

    // this will handle if there is no decoded receipt
    if (!decoded) {
      setImportError(true);
      return false;
    }

    setImportBusy(true);
    setImportError(false);

    try {
      await saveSplitToHistory(decoded);
      const all = await getSplitHistory();
      console.log('history after decoding', all);
      setRecords(all);
      closeImport();
      playTap();
      return true;
    } catch {
      return false;
    } finally {
      setImportBusy(false);
    }
  };

  const handleImportCode = () => importCode(importValue);

  const uploadQrCode = async () => {
    if (importBusy) return;

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (picked.canceled) return;

    setImportBusy(false);
    try {
      const results = await scanFromURLAsync(picked.assets[0].uri, ['qr']);
      const code = results?.[0]?.data;
      if (!code) {
        notify('No QR code found', 'Pick a clearer screenshot of the receipt QR code.');
        return;
      }
      setImportValue(code);
      await importCode(code);

      setShowScanner(false);
    } catch (err) {
      console.error(err);
      notify('Could not read the image', 'Try a different photo.');
    }
  };

  const openScanner = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        notify('Camera needed', 'Allow camera access to scan a receipt QR code.');
        return;
      }
    }
    scanHandled.current = false;
    setShowScanner(true);
    playTap();
  };

  const handleBarcodeScanned = async ({ data }) => {
    // The camera fires repeatedly while the code is in view; only handle the first read.
    if (scanHandled.current) return;
    scanHandled.current = true;

    setShowScanner(false);
    const ok = await importCode(data);
    if (!ok) {
      setImportValue(data);
      setShowImport(true);
      setImportError(true);
    }
  };

  // Reload every time this screen is focused, so a newly saved split
  // shows up without needing a manual refresh.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      getSplitHistory().then((all) => {
        if (!cancelled) {
          setRecords(all);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const handleClear = async () => {
    await clearSplitHistory();
    setConfirmClear(false);
    setRecords([]);
    playTap();
  };

  const handleClearHistory = async () => {
    if (!itemToClear) return;
    await deleteSplitFromHistory(itemToClear);
    setConfirmClear(false);

    getSplitHistory().then((all) => {
      setRecords(all);
    });

    setItemToClear();
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatMonth = (iso) => {
    const d = new Date(iso);
    return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`.toUpperCase();
  };

  // Filter by search text (trainer names or date), then group by month.
  const groupedRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? records.filter((item) => {
          const names = item.members.map((m) => m.name.toLowerCase()).join(' ');
          return names.includes(query) || formatDate(item.date).toLowerCase().includes(query);
        })
      : records;

    const groups = [];
    filtered.forEach((item) => {
      const label = formatMonth(item.date);
      const last = groups[groups.length - 1];
      if (last && last.label === label) {
        last.items.push(item);
      } else {
        groups.push({ label, items: [item] });
      }
    });
    return groups;
  }, [records, search]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.eyebrow}>PAST ENCOUNTERS</Text>
              <Text style={styles.title}>History</Text>
            </View>

            <View style={styles.headerRight}>
              {records.length > 0 && (
                <Pressable
                  onPress={() => {
                    setItemToClear();
                    setConfirmClear(true);
                    playTap();
                  }}
                  style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
                >
                  <Text style={styles.clearButtonText}>Clear all</Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => {
                  router.push('./');
                  playTap();
                }}
                hitSlop={10}
                accessibilityLabel="Go back"
                accessibilityRole="button"
                style={({ pressed }) => [styles.backButtonWrap, pressed && styles.pressed]}
              >
                <View style={styles.backButton}>
                  <BackPet width={30} />
                </View>
              </Pressable>
            </View>
          </View>
        </View>

        {!loading && records.length > 0 && (
          <View style={styles.searchWrap}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search bills or trainers"
              placeholderTextColor="#9A9EA8"
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>
        )}

        {loading && (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={PokemonColors.border} />
          </View>
        )}

        {!loading && records.length === 0 && (
          <View style={styles.centerState}>
            <Text style={styles.emptyText}>No splits logged yet.</Text>
            <Text style={styles.emptySubtext}>Finish a bill and it'll show up here.</Text>
          </View>
        )}

        {!loading && records.length > 0 && groupedRecords.length === 0 && (
          <View style={styles.centerState}>
            <Text style={styles.emptyText}>No matches found.</Text>
            <Text style={styles.emptySubtext}>Try a different trainer name or date.</Text>
          </View>
        )}

        {!loading && groupedRecords.length > 0 && (
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentInner}
            showsVerticalScrollIndicator={false}
          >
            {groupedRecords.map((group) => (
              <View key={group.label} style={styles.group}>
                <Text style={styles.monthLabel}>{group.label}</Text>
                {group.items.map((item) => {
                  const funderIds = item.funderIds ?? (item.funderId ? [item.funderId] : []);
                  const funderNames = item.members
                    .filter((m) => funderIds.includes(m.id))
                    .map((m) => m.name);
                  const perHead = item.members.length > 0 ? Number(item.total) / item.members.length : 0;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        router.push({ pathname: '/history-record', params: { id: item.id } });
                        playTap();
                      }}
                      style={({ pressed }) => [styles.recordCard, pressed && styles.pressed]}
                    >
                      <View style={styles.recordAccent} />
                      <View style={styles.recordTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.recordTitle}>{formatDate(item.date)}</Text>
                          <Text style={styles.recordMeta}>
                            {item.items.  length} item{item.items.length !== 1 ? 's' : ''} · {item.members.length} trainer{item.members.length !== 1 ? 's' : ''}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', marginRight: 30 }}>
                          <Text style={styles.recordTotal}>₱{Number(item.total).toFixed(2)}</Text>
                          <Text style={styles.recordEach}>₱{perHead.toFixed(2)} each</Text>
                        </View>
                      </View>

                      <View style={styles.trainerRow}>
                        {item.members.slice(0, 4).map((m, idx) => (
                          <View
                            key={m.id}
                            style={[styles.avatar, { backgroundColor: idx % 2 === 0 ? '#DDF3DC' : '#FFF1CC' }]}
                          >
                            <Text style={styles.avatarText}>{m.name.slice(0, 2).toUpperCase()}</Text>
                          </View>
                        ))}
                        {funderNames.length > 0 && (
                          <Text style={styles.fronted}>Fronted by {funderNames.join(' & ')}</Text>
                        )}
                      </View>

                      <View style={styles.recordFooter}>
                        <Text style={styles.recordChevron}>View receipt ›</Text>
                      </View>

                      <Pressable
                        style={styles.closeButton}
                        hitSlop={8}
                        onPress={() => {
                          setItemToClear(item.id);
                          setConfirmClear(true);
                          playTap();
                        }}
                      >
                        <Text style={styles.closeText}>✕</Text>
                      </Pressable>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        )}

        {/* Floating import button */}
        <Pressable
          onPress={() => {
            setShowImport(true);
            playTap();
          }}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          accessibilityLabel="Import a receipt"
          accessibilityRole="button"
        >
          <Text style={styles.fabIcon}>⬇</Text>
        </Pressable>
      </View>

      {/* Confirmation overlay: single-bill delete or clear-all */}
      {confirmClear && (
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>{itemToClear ? 'Delete this bill?' : 'Clear all history?'}</Text>
            <Text style={styles.confirmBody}>
              {itemToClear
                ? 'This bill will be removed from your history.'
                : "Every saved split will be removed and can't be undone."}
            </Text>
            <View style={styles.confirmButtons}>
              <Pressable
                onPress={() => {
                  setConfirmClear(false);
                  setItemToClear();
                  playTap();
                }}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelButtonText}>{itemToClear ? 'Keep it' : 'Cancel'}</Text>
              </Pressable>
              <Pressable
                onPress={!itemToClear ? handleClear : handleClearHistory}
                style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}
              >
                <Text style={styles.confirmButtonText}>{itemToClear ? 'Delete bill' : 'Clear all'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Import bottom sheet */}
      <Modal
        visible={sheetMounted}
        transparent
        animationType="none"
        onRequestClose={closeImport}
        statusBarTranslucent
      >
        <View style={styles.modalRoot}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeImport} />
          </Animated.View>

          <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetTranslate }] }]}>
            <View style={styles.sheetHandle} />

            <Text style={styles.sheetTitle}>Import a receipt</Text>
            <Text style={styles.sheetSubtitle}>
              Paste the code someone shared with you from Bill Splitter.
            </Text>

            {importError && (
              <Text style={styles.importErrorText}>
                That code didn't look right. Check it and try again.
              </Text>
            )}

            <TextInput
              style={styles.importInput}
              value={importValue}
              onChangeText={(text) => {
                setImportValue(text);
                if (importError) setImportError(false);
              }}
              placeholder="Paste code here…"
              placeholderTextColor="#9A9EA8"
              multiline
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.sheetButtons}>
              <Pressable
                onPress={closeImport}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={openScanner}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelButtonText}>Scan QR</Text>
              </Pressable>
              <Pressable
                onPress={handleImportCode}
                disabled={importBusy || !importValue.trim()}
                style={({ pressed }) => [
                  styles.importButton,
                  pressed && styles.pressed,
                  (importBusy || !importValue.trim()) && styles.disabled,
                ]}
              >
                <Text style={styles.importButtonText}>
                  {importBusy ? 'Importing…' : 'Import'}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Full-screen QR scanner: reads the same code that Import accepts */}
      <Modal visible={showScanner} animationType="slide" onRequestClose={() => setShowScanner(false)}>
        <View style={styles.scannerRoot}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={handleBarcodeScanned}
          />
          <View style={styles.scannerOverlay}>
            <Text style={styles.scannerTitle}>Scan a receipt QR code</Text>
            <View style={styles.scannerFrame} />
          </View>
          <View style={styles.scannerContainer}>
              <Pressable
                onPress={uploadQrCode}
                disabled={importBusy}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed, importBusy && styles.disabled]}
              >
                <Text style={styles.cancelButtonText}>Upload QR</Text>
              </Pressable>
              
              <Pressable
                onPress={() => setShowScanner(false)}
                style={({ pressed }) => [styles.scannerClose, pressed && styles.pressed]}
              >
                <Text style={styles.scannerCloseText}>Close</Text>
              </Pressable>
          </View>
        </View>
      </Modal>

      <PokemonModal text={"Item successfully imported into the dex."} isModal={isImportItemSuccess} metal={false} closeModal={() => setIsImportItemSuccess(prev => !prev)} />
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backButtonWrap: {
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: PokemonColors.cream,
    borderWidth: 2,
    borderColor: PokemonColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: PokemonColors.yellow,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  clearButton: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F2F2F4',
    marginBottom: 10
  },
  searchIcon: {
    fontSize: 18,
    color: PokemonColors.hintText,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: PokemonColors.bodyText,
    padding: 10
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentInner: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100, // keeps the last card clear of the floating button
    gap: 16,
  },
  group: {
    gap: 12,
  },
  monthLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: PokemonColors.mutedText,
    letterSpacing: 1,
  },
  recordCard: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 16,
    padding: 16,
    paddingLeft: 20,
    backgroundColor: PokemonColors.contentBackground,
    gap: 12,
    overflow: 'hidden',
  },
  recordAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: '#4C9A4C',
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  recordMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: PokemonColors.mutedText,
    marginTop: 4,
  },
  recordTotal: {
    fontSize: 17,
    fontWeight: '800',
    color: '#C1524C',
  },
  recordEach: {
    fontSize: 12,
    fontWeight: '600',
    color: PokemonColors.mutedText,
    marginTop: 2,
  },
  trainerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 10,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  fronted: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: PokemonColors.mutedText,
  },
  recordFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#E6E6EA',
    paddingTop: 10,
  },
  recordChevron: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3E82AE',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 30,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: PokemonColors.bodyText,
  },
  emptySubtext: {
    fontSize: 13,
    color: PokemonColors.mutedText,
  },

  // ---- Floating import button ----
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PokemonColors.yellow,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  fabPressed: {
    transform: [{ translateY: 2 }],
    opacity: 0.9,
  },
  fabIcon: {
    fontSize: 24,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: PokemonColors.bodyText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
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
    backgroundColor: '#FFFFFF',
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    borderRadius: 18,
    padding: 20,
    gap: 12,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  confirmBody: {
    fontSize: 14,
    color: PokemonColors.mutedText,
    lineHeight: 20,
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D0D0D6',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: PokemonColors.bodyText,
  },
  confirmButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F0B8B5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B42318',
  },
  pressed: {
    opacity: 0.8,
  },
  // ---- Import bottom sheet ----
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  sheet: {
    backgroundColor: PokemonColors.cream,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: PokemonColors.border,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 12,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: PokemonColors.border,
    opacity: 0.4,
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  sheetSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: PokemonColors.mutedText,
  },
  importErrorText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C1524C',
  },
  importInput: {
    minHeight: 90,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: '#2A2A2A',
    backgroundColor: '#FFFFFF',
    textAlignVertical: 'top',
  },
  sheetButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  importButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
    alignItems: 'center',
  },
  importButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  disabled: {
    opacity: 0.5,
  },
  // ---- QR scanner ----
  scannerRoot: {
    flex: 1,
    backgroundColor: '#000',
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  scannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 4,
  },
  scannerFrame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: PokemonColors.yellow,
    borderRadius: 16,
  },
  scannerContainer: {
    position: 'absolute',
    bottom: 100,
    left: "50%",
    gap: 20,
    transform: "translateX(-50%)",
    flexDirection: "row",
    alignItems:"center"
  },
  scannerClose: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
  },
  scannerCloseText: {
    fontSize: 15,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
});
