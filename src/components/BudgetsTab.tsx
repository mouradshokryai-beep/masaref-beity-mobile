import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, COLORS } from '../constants';
import { formatMoney } from '../storage';
import { BudgetMap, Transaction } from '../types';

interface Props {
  monthTxs: Transaction[];
  budgets: BudgetMap;
  currency: string;
  onUpdateBudget: (categoryId: string, limit: number) => void;
}

export const BudgetsTab: React.FC<Props> = ({ monthTxs, budgets, currency, onUpdateBudget }) => {
  const spentByCat: Record<string, number> = {};
  monthTxs
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      spentByCat[t.category] = (spentByCat[t.category] || 0) + Number(t.amount);
    });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.infoBanner}>
        <Text style={styles.infoTitle}>ميزانية الفئات الشهرية</Text>
        <Text style={styles.infoSub}>عدّل الحد الأقصى لكل فئة لمتابعة التزامك بميزانية البيت.</Text>
      </View>

      {CATEGORIES.expense.map((cat) => {
        const limit = Number(budgets[cat.id] || 0);
        const spent = spentByCat[cat.id] || 0;
        const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
        const isOver = limit > 0 && spent > limit;
        const barColor = isOver ? COLORS.danger : pct >= 80 ? COLORS.warning : COLORS.success;

        return (
          <View key={cat.id} style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.inputGroup}>
                <TextInput
                  keyboardType="numeric"
                  defaultValue={String(limit)}
                  onEndEditing={(e) => onUpdateBudget(cat.id, Math.max(0, Number(e.nativeEvent.text) || 0))}
                  style={styles.limitInput}
                />
                <Text style={styles.limitLabel}>الحد:</Text>
              </View>
              <Text style={styles.catName}>
                {cat.name} {cat.icon}
              </Text>
            </View>

            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
            </View>

            <View style={styles.bottomRow}>
              <Text style={styles.remainingText}>
                {limit > 0 ? `المتبقي: ${formatMoney(limit - spent, currency)}` : 'بدون حد'}
              </Text>
              <Text style={[styles.spentText, isOver && { color: COLORS.danger, fontWeight: '700' }]}>
                المصروف: {formatMoney(spent, currency)}
              </Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100, gap: 12 },
  infoBanner: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    padding: 14,
    alignItems: 'flex-end',
  },
  infoTitle: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  infoSub: { fontSize: 12, color: COLORS.text, marginTop: 4, textAlign: 'right' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  inputGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  limitLabel: { fontSize: 12, color: COLORS.muted },
  limitInput: {
    width: 82,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 13,
    textAlign: 'center',
    color: COLORS.text,
  },
  track: { height: 8, backgroundColor: COLORS.border, borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
  spentText: { fontSize: 12, color: COLORS.muted },
  remainingText: { fontSize: 12, color: COLORS.muted },
});
