import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, getCategoryMeta } from '../constants';
import { formatMoney, formatMonthArabic } from '../storage';
import { Transaction } from '../types';

interface Props {
  selectedMonth: string;
  onChangeMonth: (delta: number) => void;
  monthTxs: Transaction[];
  currency: string;
  onOpenAllTransactions: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const OverviewTab: React.FC<Props> = ({
  selectedMonth,
  onChangeMonth,
  monthTxs,
  currency,
  onOpenAllTransactions,
  onEditTransaction,
}) => {
  const incomes = monthTxs.filter((t) => t.type === 'income');
  const expenses = monthTxs.filter((t) => t.type === 'expense');

  const totalIncome = incomes.reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.max(0, Math.round((balance / totalIncome) * 100)) : 0;

  // Group expenses by category
  const byCategory: Record<string, number> = {};
  expenses.forEach((t) => {
    byCategory[t.category] = (byCategory[t.category] || 0) + Number(t.amount);
  });
  const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Month Switcher */}
      <View style={styles.monthBar}>
        <TouchableOpacity onPress={() => onChangeMonth(1)} style={styles.monthBtn}>
          <Text style={styles.monthBtnText}>الشهر التالي ‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{formatMonthArabic(selectedMonth)}</Text>
        <TouchableOpacity onPress={() => onChangeMonth(-1)} style={styles.monthBtn}>
          <Text style={styles.monthBtnText}>› الشهر السابق</Text>
        </TouchableOpacity>
      </View>

      {/* Main Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>المتبقي (الصافي)</Text>
        <Text style={[styles.balanceValue, balance < 0 && { color: '#FCA5A5' }]}>
          {formatMoney(balance, currency)}
        </Text>
        <View style={styles.savingsRow}>
          <Text style={styles.savingsText}>نسبة الادخار: {savingsRate}%</Text>
          <View style={styles.savingsTrack}>
            <View style={[styles.savingsFill, { width: `${Math.min(100, savingsRate)}%` }]} />
          </View>
        </View>
      </View>

      {/* Income & Expense KPI Row */}
      <View style={styles.kpiRow}>
        <View style={[styles.kpiCard, { borderColor: COLORS.successLight }]}>
          <View style={styles.kpiHeader}>
            <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
            <Text style={styles.kpiLabel}>إجمالي الدخل</Text>
          </View>
          <Text style={[styles.kpiValue, { color: COLORS.success }]}>{formatMoney(totalIncome, currency)}</Text>
          <Text style={styles.kpiCount}>{incomes.length} معاملات</Text>
        </View>

        <View style={[styles.kpiCard, { borderColor: COLORS.dangerLight }]}>
          <View style={styles.kpiHeader}>
            <View style={[styles.dot, { backgroundColor: COLORS.danger }]} />
            <Text style={styles.kpiLabel}>إجمالي المصاريف</Text>
          </View>
          <Text style={[styles.kpiValue, { color: COLORS.danger }]}>{formatMoney(totalExpense, currency)}</Text>
          <Text style={styles.kpiCount}>{expenses.length} معاملات</Text>
        </View>
      </View>

      {/* Expense Breakdown */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>توزيع المصاريف حسب الفئة</Text>
        {sortedCategories.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد مصاريف مسجلة في هذا الشهر.</Text>
        ) : (
          sortedCategories.map(([catId, amount]) => {
            const meta = getCategoryMeta('expense', catId);
            const pct = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
            return (
              <View key={catId} style={styles.catRow}>
                <View style={styles.catHeader}>
                  <Text style={styles.catAmount}>
                    {formatMoney(amount, currency)} ({pct}%)
                  </Text>
                  <Text style={styles.catName}>
                    {meta.name} {meta.icon}
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: meta.color }]} />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Recent Transactions */}
      <View style={styles.card}>
        <View style={styles.sectionHeaderRow}>
          <TouchableOpacity onPress={onOpenAllTransactions}>
            <Text style={styles.linkText}>عرض الكل</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>أحدث المعاملات</Text>
        </View>
        {monthTxs.length === 0 ? (
          <Text style={styles.emptyText}>لا توجد معاملات بعد. اضغط على + لإضافة معاملة.</Text>
        ) : (
          monthTxs.slice(0, 5).map((tx) => {
            const meta = getCategoryMeta(tx.type, tx.category);
            const isIncome = tx.type === 'income';
            return (
              <TouchableOpacity key={tx.id} style={styles.txRow} onPress={() => onEditTransaction(tx)}>
                <Text style={[styles.txAmount, { color: isIncome ? COLORS.success : COLORS.danger }]}>
                  {isIncome ? '+' : '-'}
                  {formatMoney(tx.amount, currency)}
                </Text>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle} numberOfLines={1}>
                    {tx.note || meta.name}
                  </Text>
                  <Text style={styles.txSub}>
                    {meta.name} · {tx.date}
                  </Text>
                </View>
                <View style={styles.txIconBox}>
                  <Text style={styles.txIcon}>{meta.icon}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100, gap: 14 },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  monthBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  monthBtnText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  monthTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: 'flex-end',
  },
  balanceLabel: { fontSize: 13, color: '#DBEAFE', fontWeight: '500' },
  balanceValue: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  savingsRow: { width: '100%', marginTop: 14, gap: 6 },
  savingsText: { fontSize: 12, color: '#EFF6FF', textAlign: 'right' },
  savingsTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 99, overflow: 'hidden' },
  savingsFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 99 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    alignItems: 'flex-end',
  },
  kpiHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  kpiLabel: { fontSize: 12, color: COLORS.muted },
  kpiValue: { fontSize: 17, fontWeight: '700', marginTop: 6 },
  kpiCount: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  linkText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  emptyText: { fontSize: 13, color: COLORS.muted, textAlign: 'center', paddingVertical: 14 },
  catRow: { gap: 6 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catName: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  catAmount: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  progressTrack: { height: 7, backgroundColor: COLORS.border, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  txIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIcon: { fontSize: 18 },
  txInfo: { flex: 1, alignItems: 'flex-end' },
  txTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  txSub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '700' },
});
