import { AppContext } from '@/context/context';
import useTyper from '@/hooks/useTyper';
import { useRouter } from 'expo-router';
import { useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenFooter from '@/components/screen-footer';
import BuddySvgSprite from '@/components/buddy-svg-sprite';
import ScreenHeader from '@/components/screen-header';
import { PokemonColors } from '@/constants/app-theme';
import { Sounds } from '@/constants/sounds';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { saveDraft } from '@/utils/split-draft';
import { SPLIT_MODES, defaultPercents, getShares } from '@/utils/split-ratio';

import Modal from '@/components/modal';

const SHARE_COLORS = ['#F5C445', '#4CAF6A', '#3E82AE', '#C1524C', '#9B6FD0', '#E08A3C'];

const MODE_OPTIONS = [
  { mode: SPLIT_MODES.EQUAL, label: 'Equal', hint: 'Everyone tagged pays the same.' },
  { mode: SPLIT_MODES.PERCENT, label: 'Percentage', hint: 'Set how much each person pays.' },
];

export default function AssignScreen() {
  const router = useRouter();
  const [isModal, setIsModal] = useState(false);
  const playTap = useSoundEffect(Sounds.tap);
  const [reaction, setReaction] = useState(null);
  const [reactionKey, setReactionKey] = useState(0);

  // assignments: { [itemId]: string[] of memberIds sharing that item }
  const { members, setMembers, items, assignments, setAssignments, itemFunders, splitRatios, setSplitRatios, pet } = useContext(AppContext);

  const DIALOG_TEXT = 'Tag everyone who shared each item.';
  const TYPE_SPEED_MS = 30;

  const typeDialogText = useTyper(DIALOG_TEXT, TYPE_SPEED_MS);

  const billTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items]
  );

  const toggleAssignment = (itemId, memberId) => {
    // Tag/untag reaction: the buddy lands with a squash each time someone is toggled.
    setReactionKey((k) => k + 1);
    setReaction('land');
    setAssignments((prev) => {
      const current = prev[itemId] ?? [];
      const next = current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId];
      return { ...prev, [itemId]: next };
    });
    // Sharers changed, so any custom percents for this item no longer apply.
    setSplitRatios((prev) => {
      if (!prev[itemId]) return prev;
      const { [itemId]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const setItemMode = (itemId, mode) => {
    const sharers = assignments[itemId] ?? [];
    setSplitRatios((prev) => ({
      ...prev,
      [itemId]: mode === SPLIT_MODES.PERCENT
        ? { mode, percents: prev[itemId]?.percents ?? defaultPercents(sharers) }
        : { mode: SPLIT_MODES.EQUAL },
    }));
    playTap();
  };

  // Shift one sharer's percent by `delta`, taking/giving the difference from
  // the sharer with the largest share so the total stays at 100.
  const adjustPercent = (itemId, memberId, delta) => {
    const sharers = assignments[itemId] ?? [];
    setSplitRatios((prev) => {
      const current = prev[itemId]?.percents ?? defaultPercents(sharers);
      const others = sharers.filter((id) => id !== memberId);
      if (others.length === 0) return prev;
      const next = { ...current };
      const newValue = Math.min(100, Math.max(0, (current[memberId] ?? 0) + delta));
      const diff = newValue - (current[memberId] ?? 0);
      next[memberId] = newValue;
      const donor = others.reduce((a, b) => ((next[a] ?? 0) >= (next[b] ?? 0) ? a : b));
      next[donor] = Math.max(0, (next[donor] ?? 0) - diff);
      return { ...prev, [itemId]: { mode: SPLIT_MODES.PERCENT, percents: next } };
    });
    playTap();
  };

  // Whenever items, assignments, or split rules change, recompute each member's
  // share and write it onto their object as `totalOwed` for the "EACH PAYS" panel.
  useEffect(() => {
    setMembers((prev) =>
      prev.map((member) => {
        let total = 0;
        const assignedItems = [];
        items.forEach((item) => {
          const sharers = assignments[item.id] ?? [];
          if (sharers.includes(member.id)) {
            const share = getShares(item, sharers, splitRatios[item.id])[member.id] ?? 0;
            total += share;
            assignedItems.push({ id: item.id, name: item.name, price: share });
          }
        });
        return { ...member, totalOwed: total, assignedItems: assignedItems };
      })
    );
  }, [items, assignments, splitRatios]);

  const allItemsAssigned = items.every((item) => (assignments[item.id]?.length ?? 0) > 0);

  const assignedTotal = members.reduce((sum, member) => sum + (member.totalOwed ?? 0), 0);

  // The bar and percent column only add information when 2+ people pay.
  const payerCount = members.filter((member) => (member.totalOwed ?? 0) > 0).length;
  const showSplitBreakdown = payerCount > 1;

  const handleNext = () => {
    if (!allItemsAssigned) {
      setIsModal(true);
      return;
    }
    saveDraft({ members, items, total: billTotal, assignments, itemFunders, splitRatios, step: 4, route: '/receipt' });
    router.push('/receipt');
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.card}>
        <ScreenHeader
          eyebrow="STEP 4 / 5"
          eyebrowMuted={`₱${billTotal.toFixed(0)} BILL`}
          title="Assign the loot"
          currentStep={4}
        />

        <View style={styles.dialogBox}>
          <Text style={styles.dialogText}>{typeDialogText}</Text>
          <Text style={styles.dialogArrow}>▼</Text>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          showsVerticalScrollIndicator={false}
        >
          {items.map((item, index) => {
            const sharers = assignments[item.id] ?? [];
            const ratio = splitRatios[item.id];
            const currentMode = ratio?.mode === SPLIT_MODES.PERCENT ? SPLIT_MODES.PERCENT : SPLIT_MODES.EQUAL;
            const percents = ratio?.percents ?? {};
            const hint = MODE_OPTIONS.find((opt) => opt.mode === currentMode)?.hint;

            return (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemHeaderRow}>
                  <View style={styles.itemTitleCol}>
                    <Text style={styles.categoryTag} numberOfLines={1}>
                      {`${item.category ? item.category.toUpperCase() + ' · ' : ''}ITEM ${index + 1} OF ${items.length}`}
                    </Text>
                    <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                  </View>
                  <Text style={styles.itemPrice}>₱{item.price.toFixed(0)}</Text>
                </View>

                <Text style={styles.sectionLabel}>Who shared it?</Text>
                <View style={styles.pillRow}>
                  {members.map((member) => {
                    const active = sharers.includes(member.id);
                    return (
                      <Pressable
                        key={member.id}
                        onPress={() => toggleAssignment(item.id, member.id)}
                        style={({ pressed }) => [
                          styles.memberPill,
                          { backgroundColor: active ? PokemonColors.yellow : '#FFFFFF' },
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.memberPillText}>
                          {active ? '✓ ' : ''}{member.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {sharers.length >= 2 && (
                  <View style={styles.modeSection}>
                    <Text style={styles.sectionLabel}>How to split it</Text>
                    <View style={styles.modeToggle}>
                      {MODE_OPTIONS.map((opt) => {
                        const selected = currentMode === opt.mode;
                        return (
                          <Pressable
                            key={opt.mode}
                            onPress={() => setItemMode(item.id, opt.mode)}
                            style={[styles.modeBtn, selected && styles.modeBtnActive]}
                          >
                            <Text style={[styles.modeBtnText, selected && styles.modeBtnTextActive]}>
                              {opt.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    <Text style={styles.hintText}>{hint}</Text>

                    {currentMode === SPLIT_MODES.PERCENT && (
                      <View style={styles.percentList}>
                        {sharers.map((memberId) => {
                          const member = members.find((m) => m.id === memberId);
                          const pct = percents[memberId] ?? 0;
                          return (
                            <View key={memberId} style={styles.percentRow}>
                              <Text style={styles.percentName} numberOfLines={1}>{member?.name}</Text>
                              <View style={styles.stepper}>
                                <Pressable
                                  onPress={() => adjustPercent(item.id, memberId, -5)}
                                  style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                                >
                                  <Text style={styles.stepBtnText}>−</Text>
                                </Pressable>
                                <Text style={styles.percentValue}>{pct}%</Text>
                                <Pressable
                                  onPress={() => adjustPercent(item.id, memberId, 5)}
                                  style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                                >
                                  <Text style={styles.stepBtnText}>+</Text>
                                </Pressable>
                              </View>
                              <Text style={styles.percentPeso}>₱{((item.price * pct) / 100).toFixed(0)}</Text>
                            </View>
                          );
                        })}
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })}

          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>EACH PAYS</Text>

            {showSplitBreakdown && billTotal > 0 && (
              <View style={styles.stackedBar}>
                {members.map((member, idx) => {
                  const total = member.totalOwed ?? 0;
                  if (total <= 0) return null;
                  return (
                    <View
                      key={member.id}
                      style={{ flex: total, backgroundColor: SHARE_COLORS[idx % SHARE_COLORS.length] }}
                    />
                  );
                })}
              </View>
            )}

            {members.map((member, idx) => {
              const total = member.totalOwed ?? 0;
              const percent = billTotal > 0 ? Math.round((total / billTotal) * 100) : 0;
              return (
                <View key={member.id} style={styles.summaryRow}>
                  <View style={[styles.legendDot, { backgroundColor: SHARE_COLORS[idx % SHARE_COLORS.length] }]} />
                  <Text style={styles.summaryName} numberOfLines={1}>{member.name}</Text>
                  {showSplitBreakdown && (
                    <Text style={styles.summaryPercent}>{percent}%</Text>
                  )}
                  <Text style={styles.summaryAmount}>₱{total.toFixed(0)}</Text>
                </View>
              );
            })}

            <View style={styles.summaryDivider} />

            <View style={styles.summaryTotalRow}>
              <Text style={styles.summaryTotalLabel} numberOfLines={1}>Total assigned</Text>
              <Text style={styles.summaryTotalValue}>
                ₱{assignedTotal.toFixed(0)} of ₱{billTotal.toFixed(0)}
              </Text>
            </View>
          </View>
        </ScrollView>

        {Object.values(assignments).some((s) => s?.length > 0) && (
          <BuddySvgSprite
            pet={pet}
            anim="idle"
            size={96}
            reaction={reaction}
            reactionKey={reactionKey}
            style={{ position: 'absolute', right: 16, bottom: 110 }}
          />
        )}


        <ScreenFooter
          nextLabel="See the receipt"
          onNext={handleNext}
          onBack={() => router.push("/assign")}
        />
      </View>

      <Modal
        text="Every item needs at least one person tagged before you can see the receipt."
        isModal={isModal}
        metal={false}
        closeModal={() => setIsModal(false)}
      />
    </SafeAreaView>
  );
}



const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: PokemonColors.cream },
  card: { flex: 1, backgroundColor: PokemonColors.cream },
  dialogBox: {
    backgroundColor: '#FCF3D6',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomWidth: 3,
    borderBottomColor: PokemonColors.border,
  },
  dialogText: { color: '#2A2A2A', fontSize: 15, fontWeight: '600', lineHeight: 21 },
  dialogArrow: { position: 'absolute', right: 20, bottom: 8, color: '#C1524C', fontSize: 12 },
  content: { flex: 1, backgroundColor: '#FFFFFF' },
  contentInner: { paddingHorizontal: 20, paddingVertical: 24, gap: 16 },
  itemCard: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  itemHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  itemTitleCol: { flex: 1, gap: 4 },
  categoryTag: { fontSize: 11, fontWeight: '700', color: PokemonColors.mutedText, letterSpacing: 1 },
  itemName: { fontSize: 18, fontWeight: '800', color: PokemonColors.bodyText },
  itemPrice: { fontSize: 18, fontWeight: '800', color: '#C1524C' },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: PokemonColors.mutedText },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  memberPill: {
    borderWidth: 2,
    borderColor: PokemonColors.border,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  memberPillText: { fontSize: 14, fontWeight: '700', color: PokemonColors.bodyText },
  modeSection: { gap: 10 },
  modeToggle: { flexDirection: 'row', borderRadius: 999, padding: 4, backgroundColor: '#F2F3F7' },
  modeBtn: { flex: 1, borderRadius: 999, paddingVertical: 8, alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#C8CAD2' },
  modeBtnText: { fontSize: 14, fontWeight: '700', color: PokemonColors.mutedText },
  modeBtnTextActive: { color: PokemonColors.bodyText },
  hintText: { fontSize: 13, color: PokemonColors.mutedText },
  percentList: { gap: 8 },
  percentRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  percentName: { flex: 1, fontSize: 14, fontWeight: '700', color: PokemonColors.bodyText },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: PokemonColors.border,
    backgroundColor: PokemonColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 16, fontWeight: '800', color: PokemonColors.bodyText },
  percentValue: { minWidth: 48, textAlign: 'center', fontSize: 14, fontWeight: '800', color: PokemonColors.bodyText },
  percentPeso: { minWidth: 52, textAlign: 'right', fontSize: 13, fontWeight: '700', color: '#C1524C' },
  summaryBox: { backgroundColor: PokemonColors.darkContainer, borderRadius: 16, padding: 18, gap: 14, marginTop: 4 },
  summaryLabel: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: PokemonColors.yellow },
  stackedBar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  summaryName: { flex: 1, fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  summaryPercent: { fontSize: 13, fontWeight: '600', color: PokemonColors.hintText, minWidth: 40, textAlign: 'right' },
  summaryAmount: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', minWidth: 64, textAlign: 'right' },
  summaryDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
  summaryTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  summaryTotalLabel: { fontSize: 14, fontWeight: '700', color: PokemonColors.yellow },
  summaryTotalValue: { fontSize: 14, fontWeight: '700', color: PokemonColors.yellow },
  pressed: { opacity: 0.8 },
});
