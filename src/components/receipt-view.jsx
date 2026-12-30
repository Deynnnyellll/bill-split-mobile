import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { encodeReceipt } from '@/utils/share-code';
import { getShares } from '@/utils/split-ratio';
import { saveReceiptImage } from '@/utils/save-receipt-image';
import { findContactByName, getDefaultPayment } from '@/utils/contacts';
import { getContacts } from '@/utils/contacts-storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import ArrowRight from './ui/arrow-right';

import QRCode from 'react-native-qrcode-svg';

import { notify } from '@/utils/notify';

// Avatar colours cycle through these, matching the history cards
const AVATAR_TINTS = [
  { bg: '#DDF3DC', text: '#2F6B2F' },
  { bg: '#FFF1CC', text: '#8A6A12' },
  { bg: '#F5D6D4', text: '#8A2F2A' },
  { bg: '#D6E8F7', text: '#2A5A78' },
];

const initials = (name = '') => name.slice(0, 2).toUpperCase();

export default function ReceiptView({ items, members, total, assignments, itemFunders, splitRatios }) {
  const funders = useMemo(() => members.filter((m) => m.isFunder), [members]);
  const hasItemFunderMap = !!itemFunders && Object.keys(itemFunders).length > 0;

  const [isShare, setIsShare] = useState(false);
  const [busy, setBusy] = useState(null); // 'code' | 'download' | null
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [paymentIds, setPaymentIds] = useState(() => new Set());
  const [contacts, setContacts] = useState([]);
  const [hasAssignedItems, setHasAssignedItems] = useState(false);
  const receiptRef = useRef(null);
  const playTap = useSoundEffect(Sounds.tap);

  // Saved trainers are looked up live, so payment info added later still shows.
  useEffect(() => {
    getContacts().then(setContacts);
  }, []);

  // ---- Bottom sheet animation ----
  const slide = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = shown
  const [sheetMounted, setSheetMounted] = useState(false);

  useEffect(() => {
    if (isShare) {
      setSheetMounted(true);
      Animated.timing(slide, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    } else if (sheetMounted) {
      Animated.timing(slide, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => setSheetMounted(false));
    }
  }, [isShare]);

  // check if members have assignedItems
  useEffect(() => {
    const allMembersHasAssignedItems = members.every((member) => 'assignedItems' in member);

    if (allMembersHasAssignedItems) {
      setHasAssignedItems(true);
    }
  });

  const sheetTranslate = slide.interpolate({ inputRange: [0, 1], outputRange: [500, 0] });
  const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });

  // ---- Calculations (unchanged) ----
  const debts = useMemo(() => {
    const map = {};
    if (funders.length === 0) return map;

    if (hasItemFunderMap && assignments) {
      items.forEach((item) => {
        const funderId = itemFunders[item.id];
        if (!funderId) return;
        const sharers = assignments[item.id] ?? [];
        if (sharers.length === 0) return;
        const shares = getShares(item, sharers, splitRatios?.[item.id]);
        sharers.forEach((sharerId) => {
          if (sharerId === funderId) return;
          map[sharerId] = map[sharerId] || {};
          map[sharerId][funderId] = (map[sharerId][funderId] ?? 0) + (shares[sharerId] ?? 0);
        });
      });
    } else if (funders.length === 1) {
      const [only] = funders;
      members.forEach((member) => {
        if (member.id === only.id) return;
        map[member.id] = { [only.id]: member.totalOwed ?? 0 };
      });
    }

    return map;
  }, [items, assignments, itemFunders, funders, hasItemFunderMap, members, splitRatios]);

  const amountFundedBy = useMemo(() => {
    const map = {};
    funders.forEach((f) => { map[f.id] = 0; });
    if (hasItemFunderMap) {
      items.forEach((item) => {
        const funderId = itemFunders[item.id];
        if (funderId && map[funderId] != null) map[funderId] += item.price;
      });
    } else if (funders.length === 1) {
      map[funders[0].id] = total;
    }
    return map;
  }, [items, itemFunders, funders, hasItemFunderMap, total]);

  const totalOwedByFunder = useMemo(() => {
    const map = {};
    funders.forEach((f) => { map[f.id] = 0; });
    Object.values(debts).forEach((owedTo) => {
      Object.entries(owedTo).forEach(([funderId, amount]) => {
        map[funderId] = (map[funderId] ?? 0) + amount;
      });
    });
    return map;
  }, [debts, funders]);

  const summaryMembers = funders.length > 0
    ? members.filter((m) => !funders.some((f) => f.id === m.id))
    : members;

  const sharePayload = useMemo(
    () => encodeReceipt({ items, members, total, assignments, itemFunders }),
    [items, members, total, assignments, itemFunders]
  );

  const shareQr = useMemo(() => sharePayload, [sharePayload]);

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    playTap();
  };

  const copyCode = async (code) => {
    const Clipboard = await import('expo-clipboard');
    await Clipboard.setStringAsync(code);
    notify('Code copied', 'Paste it into Import in Bill Splitter.');
  };

  const handleDownload = async () => {
    if (busy) return;
    setBusy('download');
    try {
      await saveReceiptImage(receiptRef);
    } finally {
      setBusy(null);
    }
  };

  const handleShareCode = async () => {
    if (busy) return;
    setBusy('code');
    try {
      if (Platform.OS === 'web') {
        if (navigator.share) {
          await navigator.share({ text: sharePayload });
        } else {
          await copyCode(sharePayload);
        }
        return;
      }
      await Share.share({ message: sharePayload });
    } catch (err) {
      if (err?.name !== 'AbortError') await copyCode(sharePayload);
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.wrap}>
      {/* Everything inside this View is what gets saved as the PNG */}
      <View ref={receiptRef} collapsable={false} style={styles.captureArea}>
        <View style={styles.itemCard}>
          <Text style={styles.sectionLabel}>ITEMS · {items.length} LOGGED</Text>
          {items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                {!!item.category && <Text style={styles.categoryTag}>{item.category.toUpperCase()}</Text>}
                <Text style={styles.itemName}>{item.name}</Text>
              </View>
              <Text style={styles.itemPrice}>₱{item.price.toFixed(0)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>₱{Number(total).toFixed(0)}</Text>
          </View>
        </View>

        {funders.map((f) => {
          const fronted = amountFundedBy[f.id] ?? 0;
          const owedToFunder = totalOwedByFunder[f.id] ?? 0;
          const ownShare = Math.max(fronted - owedToFunder, 0);
          return (
            <View key={f.id} style={styles.funderBanner}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.funderTitle}>{f.name} fronted ₱{fronted.toFixed(0)}</Text>
                <Text style={styles.funderSubtitle}>
                  Own share ₱{ownShare.toFixed(0)} · others owe ₱{owedToFunder.toFixed(0)}
                </Text>
              </View>
            </View>
          );
        })}

        <View style={styles.summaryBox}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryLabel}>
              {funders.length === 0
                ? 'EACH PAYS'
                : funders.length === 1
                  ? `OWES ${funders[0].name.toUpperCase()}`
                  : 'WHO OWES WHOM'}
            </Text>
            {funders.length > 0 && (
              <Text style={styles.summaryHeaderRight}>
                ₱{Object.values(totalOwedByFunder).reduce((s, v) => s + v, 0).toFixed(0)} total
              </Text>
            )}
          </View>

          {hasAssignedItems && (
            <Text style={styles.instruction}>Choose a trainer's name to view the detailed split</Text>
          )}

          {summaryMembers.map((member, idx) => {
            const memberDebts = debts[member.id] ?? {};
            const owed = funders.length > 0
              ? Object.values(memberDebts).reduce((sum, amount) => sum + amount, 0)
              : (member.totalOwed ?? 0);
            const tint = AVATAR_TINTS[idx % AVATAR_TINTS.length];
            return (
              <Pressable
                onPress={() => toggleExpanded(member.id)}
                key={member.id}
                style={styles.memberRow}
              >
                <View style={[styles.avatar, { backgroundColor: tint.bg }]}>
                  <Text style={[styles.avatarText, { color: tint.text }]}>{initials(member.name)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryName}>{member.name}</Text>
                  {funders.length > 1 && Object.keys(memberDebts).length > 0 && (
                    <View style={{ gap: 2 }}>
                      {Object.entries(memberDebts).map(([funderId, amount]) => {
                        const owedFunder = members.find((m) => m.id === funderId);
                        return (
                          <Text key={funderId} style={styles.summarySubtext}>
                            ₱{amount.toFixed(0)} to {owedFunder?.name ?? 'unknown'}
                          </Text>
                        );
                      })}
                    </View>
                  )}
                </View>
                <View style={styles.priceRowContainer}>
                  <Text style={styles.summaryAmount}>₱{owed.toFixed(0)}</Text>
                  <View style={expandedIds.has(member.id) && styles.chevronOpen}>
                    <ArrowRight width={14} height={14} strokeColor={PokemonColors.cream} />
                  </View>
                </View>

                {expandedIds.has(member.id) && (
                  <View style={[styles.itemList, styles.detailedSplit]}>
                    {(member.assignedItems ?? []).map((item) => (
                      <View key={item.id} style={styles.itemRow}>
                        <Text style={styles.detailName}>{item.name}</Text>
                        <Text style={styles.detailName}>₱{item.price.toFixed(0)}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })}

          {funders.map((f) => {
            const contact = findContactByName(contacts, f.name);
            const payments = contact?.payments ?? [];
            const showPayments = paymentIds.has(f.id);
            return (
              <View key={f.id} style={styles.funderPayBlock}>
                <Pressable onPress={() => toggleExpanded(f.id)}>
                  <View style={styles.totalOwedRow}>
                    <Text style={styles.totalOwedLabel}>Total owed to {f.name.toLowerCase()}</Text>
                    <View style={styles.priceRowContainer}>
                      <Text style={styles.totalOwedAmount}>₱{(totalOwedByFunder[f.id] ?? 0).toFixed(0)}</Text>
                      <View style={expandedIds.has(f.id) && styles.chevronOpen}>
                        <ArrowRight width={14} height={14} strokeColor={PokemonColors.yellow} />
                      </View>
                    </View>
                  </View>

                  {expandedIds.has(f.id) && (
                    <View style={[styles.itemList, styles.detailedSplit]}>
                      {(f.assignedItems ?? []).map((item) => (
                        <View key={item.id} style={styles.itemRow}>
                          <Text style={styles.detailName}>{item.name}</Text>
                          <Text style={styles.detailName}>₱{item.price.toFixed(0)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </Pressable>

                {payments.length > 0 && (
                  <Pressable
                    onPress={() => {
                      setPaymentIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(f.id)) next.delete(f.id);
                        else next.add(f.id);
                        return next;
                      });
                      playTap();
                    }}
                    style={styles.payToggle}
                  >
                    <Text style={styles.payToggleText}>
                      {showPayments ? 'Hide payment options' : `Pay ${f.name} · ${payments.length} option${payments.length !== 1 ? 's' : ''}`}
                    </Text>
                  </Pressable>
                )}

                {showPayments && payments.map((p) => (
                  <View key={p.id} style={styles.payCard}>
                    <View style={styles.payTop}>
                      <Text style={styles.payProvider}>{p.provider}</Text>
                      {getDefaultPayment(contact)?.id === p.id && <Text style={styles.payDefault}>DEFAULT</Text>}
                    </View>
                    {!!p.accountName && <Text style={styles.payName}>{p.accountName}</Text>}
                    {!!p.accountNumber && <Text style={styles.payNumber}>{p.accountNumber}</Text>}
                    {!!p.qrUri && <Image source={{ uri: p.qrUri }} style={styles.payQr} resizeMode="contain" />}
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={() => setIsShare(true)}
        >
          <Text style={styles.primaryBtnText}>Share QR code</Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed, busy && styles.disabled]}
            onPress={handleDownload}
            disabled={!!busy}
          >
            <Text style={styles.secondaryBtnText}>
              {busy === 'download' ? 'Saving…' : 'Save image'}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed, busy && styles.disabled]}
            onPress={handleShareCode}
            disabled={!!busy}
          >
            <Text style={styles.secondaryBtnText}>
              {busy === 'code' ? 'Sharing…' : 'Copy code'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* QR bottom sheet */}
      <Modal
        visible={sheetMounted}
        transparent
        animationType="none"
        onRequestClose={() => setIsShare(false)}
        statusBarTranslucent
      >
        <View style={styles.modalRoot}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setIsShare(false)} />
          </Animated.View>

          <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetTranslate }] }]}>
            <View style={styles.sheetHandle} />

            <View style={styles.shareStub}>
              <View style={styles.shareNotchLeft} />
              <View style={styles.shareNotchRight} />
              <QRCode value={shareQr} size={180} backgroundColor={PokemonColors.screenBackground} />
              <Text style={styles.shareLabel}>Scan the QR Code</Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              onPress={() => setIsShare(false)}
            >
              <Text style={styles.secondaryBtnText}>Done</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  captureArea: {
    gap: 14,
    padding: 12,
    borderRadius: 16,
    // Solid background so the PNG isn't transparent
    backgroundColor: PokemonColors.contentBackground ?? '#FFFFFF',
  },
  itemCard: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    backgroundColor: PokemonColors.contentBackground,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: PokemonColors.mutedText,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6EA',
    borderStyle: 'dotted',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: PokemonColors.bodyText,
  },
  categoryTag: {
    fontSize: 9,
    fontWeight: '800',
    color: PokemonColors.mutedText,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: '#C1524C',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: PokemonColors.bodyText,
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '800',
    color: '#C1524C',
  },
  funderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PokemonColors.dialogBackground,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    padding: 14,
  },
  funderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  funderSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7A5C00',
  },
  summaryBox: {
    backgroundColor: PokemonColors.darkContainer,
    borderRadius: 16,
    padding: 18,
    gap: 14,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    color: PokemonColors.yellow,
  },
  summaryHeaderRight: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 12,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 11,
    fontWeight: '800',
  },
  summaryName: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  summaryAmount: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  summarySubtext: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
  },
  totalOwedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    paddingTop: 12,
  },
  totalOwedLabel: { fontSize: 14, fontWeight: '700', color: PokemonColors.yellow },
  totalOwedAmount: { fontSize: 14, fontWeight: '800', color: PokemonColors.yellow },
  priceRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  instruction: {
    color: '#FFF',
    opacity: 0.7,
    fontSize: 12,
  },
  detailedSplit: {
    width: '100%',
    marginTop: 4,
    paddingTop: 4,
    borderTopColor: PokemonColors.cream,
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  detailName: {
    color: PokemonColors.cream,
    fontSize: 13,
  },
  chevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  funderPayBlock: { gap: 8 },
  payToggle: {
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderColor: PokemonColors.yellow,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  payToggleText: { fontSize: 12, fontWeight: '700', color: PokemonColors.yellow },
  payCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  payTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  payProvider: { fontSize: 12, fontWeight: '800', color: '#A9D9A0' },
  payDefault: { fontSize: 10, fontWeight: '800', color: '#F5A3A0', letterSpacing: 0.5 },
  payName: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  payNumber: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  payQr: { width: 160, height: 160, alignSelf: 'center', marginTop: 6, backgroundColor: '#FFFFFF', borderRadius: 8 },
  // ---- Action buttons ----
  actions: { gap: 10 },
  primaryBtn: {
    backgroundColor: PokemonColors.yellow,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: PokemonColors.bodyText,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#D0D0D6',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: PokemonColors.bodyText,
  },
  pressed: { transform: [{ translateY: 2 }], opacity: 0.9 },
  disabled: { opacity: 0.5 },

  // ---- Bottom sheet ----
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
    gap: 16,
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
  shareStub: {
    alignItems: 'center',
    gap: 6,
    backgroundColor: PokemonColors.screenBackground,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 24,
  },
  shareNotchLeft: {
    position: 'absolute',
    left: -10,
    top: '50%',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: PokemonColors.cream,
    borderWidth: 2,
    borderColor: PokemonColors.border,
  },
  shareNotchRight: {
    position: 'absolute',
    right: -10,
    top: '50%',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: PokemonColors.cream,
    borderWidth: 2,
    borderColor: PokemonColors.border,
  },
  shareLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: PokemonColors.bodyText,
    marginTop: 8,
  },
});
