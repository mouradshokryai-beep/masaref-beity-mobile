import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, CURRENCIES, getCategoryMeta } from '../constants';
import { getTodayISO } from '../storage';
import { Transaction } from '../types';

interface Props {
  currency: string;
  transactions: Transaction[];
  onChangeCurrency: (code: string) => void;
  onClearAll: () => void;
  onResetDemo: () => void;
}

export const SettingsTab: React.FC<Props> = ({
  currency,
  transactions,
  onChangeCurrency,
  onClearAll,
  onResetDemo,
}) => {
  const handleExportCsv = async () => {
    try {
      const headers = ['التاريخ', 'النوع', 'الفئة', 'الوصف', 'المبلغ', 'العملة'];
      const rows = transactions.map((t) => {
        const meta = getCategoryMeta(t.type, t.category);
        const noteSafe = `"${(t.note || '').replace(/"/g, '""')}"`;
        return [t.date, t.type === 'income' ? 'دخل' : 'مصروف', meta.name, noteSafe, t.amount, currency].join(',');
      });
      const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
      const fileUri = `${FileSystem.documentDirectory}home-budget-${getTodayISO()}.csv`;
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'تصدير بيانات مصاريف البيت' });
      } else {
        Alert.alert('تم الحفظ', `تم حفظ الملف في: ${fileUri}`);
      }
    } catch (e) {
      Alert.alert('خطأ', 'تعذر تصدير الملف على هذا الجهاز.');
    }
  };

  const confirmClear = () => {
    Alert.alert('مسح جميع البيانات', 'سيتم حذف جميع المعاملات المسجلة. هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'مسح الكل', style: 'destructive', onPress: onClearAll },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Currency Picker */}
      <View style={styles.card}>
        <Text style={styles.title}>العملة الافتراضية</Text>
        <View style={styles.currencyGrid}>
          {CURRENCIES.map((c) => {
            const active = c.code === currency;
            return (
              <TouchableOpacity
                key={c.code}
                onPress={() => onChangeCurrency(c.code)}
                style={[styles.currencyBtn, active && styles.currencyBtnActive]}
              >
                <Text style={[styles.currencyText, active && styles.currencyTextActive]}>{c.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Export */}
      <View style={styles.card}>
        <Text style={styles.title}>التصدير والنسخ الاحتياطي</Text>
        <Text style={styles.sub}>تُحفظ بياناتك محلياً على هاتفك. يمكنك تصديرها لفتحها في Excel أو مشاركتها.</Text>
        <TouchableOpacity onPress={handleExportCsv} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>تصدير ومشاركة ملف CSV (Excel)</Text>
        </TouchableOpacity>
      </View>

      {/* Reset / Clear */}
      <View style={styles.card}>
        <Text style={styles.title}>إدارة البيانات</Text>
        <TouchableOpacity onPress={onResetDemo} style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>استعادة بيانات تجريبية</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={confirmClear} style={styles.dangerBtn}>
          <Text style={styles.dangerBtnText}>مسح جميع المعاملات والبدء من الصفر</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100, gap: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  sub: { fontSize: 12, color: COLORS.muted, textAlign: 'right', lineHeight: 18 },
  currencyGrid: { gap: 8 },
  currencyBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'flex-end',
  },
  currencyBtnActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  currencyText: { fontSize: 13, color: COLORS.text, fontWeight: '500' },
  currencyTextActive: { color: COLORS.primary, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryBtnText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  dangerBtn: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  dangerBtnText: { color: COLORS.danger, fontWeight: '700', fontSize: 13 },
});
