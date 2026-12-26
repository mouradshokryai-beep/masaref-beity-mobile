import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CATEGORIES, COLORS } from '../constants';
import { getTodayISO } from '../storage';
import { Transaction, TransactionType } from '../types';

interface Props {
  visible: boolean;
  editingTx: Transaction | null;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>, existingId?: string) => void;
}

export const TransactionModal: React.FC<Props> = ({ visible, editingTx, onClose, onSave }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('groceries');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');

  useEffect(() => {
    if (editingTx) {
      setType(editingTx.type);
      setAmount(String(editingTx.amount));
      setCategory(editingTx.category);
      setDate(editingTx.date);
      setNote(editingTx.note);
    } else {
      setType('expense');
      setAmount('');
      setCategory('groceries');
      setDate(getTodayISO());
      setNote('');
    }
  }, [editingTx, visible]);

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    setCategory(CATEGORIES[nextType][0].id);
  };

  const handleSave = () => {
    const num = Number(amount);
    if (!num || num <= 0) return;
    onSave(
      {
        type,
        amount: num,
        category,
        date: date.trim() || getTodayISO(),
        note: note.trim(),
      },
      editingTx?.id
    );
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeText}>إغلاق ✕</Text>
            </TouchableOpacity>
            <Text style={styles.title}>{editingTx ? 'تعديل المعاملة' : 'إضافة معاملة جديدة'}</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Type Switch */}
            <View style={styles.typeSwitch}>
              <TouchableOpacity
                onPress={() => handleTypeSwitch('expense')}
                style={[styles.typeBtn, type === 'expense' && { backgroundColor: COLORS.danger }]}
              >
                <Text style={[styles.typeText, type === 'expense' && { color: '#FFFFFF' }]}>مصروف</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleTypeSwitch('income')}
                style={[styles.typeBtn, type === 'income' && { backgroundColor: COLORS.success }]}
              >
                <Text style={[styles.typeText, type === 'income' && { color: '#FFFFFF' }]}>دخل</Text>
              </TouchableOpacity>
            </View>

            {/* Amount & Date */}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>التاريخ (YYYY-MM-DD)</Text>
                <TextInput
                  value={date}
                  onChangeText={setDate}
                  placeholder="2026-12-26"
                  style={styles.input}
                  textAlign="center"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>المبلغ</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="0.00"
                  style={styles.input}
                  textAlign="center"
                />
              </View>
            </View>

            {/* Category Picker */}
            <Text style={styles.label}>الفئة</Text>
            <View style={styles.catGrid}>
              {CATEGORIES[type].map((cat) => {
                const active = cat.id === category;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    style={[styles.catChip, active && styles.catChipActive]}
                  >
                    <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                      {cat.icon} {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Note */}
            <Text style={styles.label}>الوصف / ملاحظة</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="مثال: مشتريات السوبرماركت"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
              textAlign="right"
            />

            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>حفظ المعاملة</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '88%',
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  closeText: { fontSize: 13, color: COLORS.muted, fontWeight: '600' },
  body: { paddingTop: 14, paddingBottom: 24, gap: 12 },
  typeSwitch: {
    flexDirection: 'row-reverse',
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 4,
    gap: 6,
  },
  typeBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  typeText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  row: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.muted, textAlign: 'right', marginBottom: 4 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  catGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  catChipText: { fontSize: 12, color: COLORS.text },
  catChipTextActive: { color: COLORS.primary, fontWeight: '700' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
