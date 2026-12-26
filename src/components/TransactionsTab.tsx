import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, getCategoryMeta } from '../constants';
import { formatMoney, formatMonthArabic } from '../storage';
import { Transaction, TransactionType } from '../types';

interface Props {
  selectedMonth: string;
  monthTxs: Transaction[];
  currency: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionsTab: React.FC<Props> = ({
  selectedMonth,
  monthTxs,
  currency,
  onEdit,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');

  const filtered = monthTxs.filter((tx) => {
    if (filterType !== 'all' && tx.type !== filterType) return false;
    if (search.trim()) {
      const meta = getCategoryMeta(tx.type, tx.category);
      const q = search.trim().toLowerCase();
      if (!`${tx.note} ${meta.name}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const confirmDelete = (tx: Transaction) => {
    Alert.alert('حذف المعاملة', 'هل تريد بالتأكيد حذف هذه المعاملة؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: () => onDelete(tx.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <Text style={styles.monthLabel}>معاملات شهر {formatMonthArabic(selectedMonth)}</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث بالوصف أو الفئة..."
          placeholderTextColor={COLORS.muted}
          style={styles.searchInput}
          textAlign="right"
        />
        <View style={styles.filterRow}>
          {[
            { key: 'all', label: 'الكل' },
            { key: 'expense', label: 'المصاريف' },
            { key: 'income', label: 'الدخل' },
          ].map((item) => {
            const active = filterType === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => setFilterType(item.key as 'all' | TransactionType)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>لا توجد معاملات مطابقة للبحث.</Text>}
        renderItem={({ item }) => {
          const meta = getCategoryMeta(item.type, item.category);
          const isIncome = item.type === 'income';
          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Text style={[styles.amount, { color: isIncome ? COLORS.success : COLORS.danger }]}>
                  {isIncome ? '+' : '-'}
                  {formatMoney(item.amount, currency)}
                </Text>
                <View style={styles.infoBox}>
                  <Text style={styles.title}>{item.note || meta.name}</Text>
                  <Text style={styles.sub}>
                    {meta.name} · {item.date}
                  </Text>
                </View>
                <View style={styles.iconBox}>
                  <Text style={styles.icon}>{meta.icon}</Text>
                </View>
              </View>
              <View style={styles.actionsRow}>
                <TouchableOpacity onPress={() => confirmDelete(item)} style={styles.actionBtn}>
                  <Text style={[styles.actionText, { color: COLORS.danger }]}>حذف</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onEdit(item)} style={styles.actionBtn}>
                  <Text style={[styles.actionText, { color: COLORS.primary }]}>تعديل</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBox: {
    backgroundColor: COLORS.card,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  monthLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  searchInput: {
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterRow: { flexDirection: 'row-reverse', gap: 8 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  filterTextActive: { color: '#FFFFFF' },
  listContent: { padding: 14, paddingBottom: 100, gap: 10 },
  emptyText: { textAlign: 'center', color: COLORS.muted, marginTop: 40, fontSize: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 19 },
  infoBox: { flex: 1, alignItems: 'flex-end' },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  actionBtn: { paddingVertical: 2, paddingHorizontal: 6 },
  actionText: { fontSize: 12, fontWeight: '600' },
});
