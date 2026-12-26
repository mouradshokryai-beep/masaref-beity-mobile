import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BudgetsTab } from './src/components/BudgetsTab';
import { OverviewTab } from './src/components/OverviewTab';
import { SettingsTab } from './src/components/SettingsTab';
import { TransactionModal } from './src/components/TransactionModal';
import { TransactionsTab } from './src/components/TransactionsTab';
import { COLORS } from './src/constants';
import {
  buildDefaultState,
  getTodayISO,
  loadAppState,
  saveAppState,
  shiftMonth,
} from './src/storage';
import { AppState, TabKey, Transaction } from './src/types';

export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>(getTodayISO().slice(0, 7));
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  useEffect(() => {
    loadAppState().then(setState);
  }, []);

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveAppState(next);
      return next;
    });
  };

  const monthTxs = useMemo(() => {
    if (!state) return [];
    return state.transactions
      .filter((t) => t.date && t.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state, selectedMonth]);

  if (!state) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const handleSaveTx = (data: Omit<Transaction, 'id'>, existingId?: string) => {
    updateState((prev) => {
      if (existingId) {
        return {
          ...prev,
          transactions: prev.transactions.map((t) => (t.id === existingId ? { ...data, id: existingId } : t)),
        };
      }
      return {
        ...prev,
        transactions: [...prev.transactions, { ...data, id: `tx_${Date.now()}` }],
      };
    });
    setSelectedMonth(data.date.slice(0, 7));
  };

  const handleDeleteTx = (id: string) => {
    updateState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  };

  const handleEditTx = (tx: Transaction) => {
    setEditingTx(tx);
    setModalVisible(true);
  };

  const handleAddPress = () => {
    setEditingTx(null);
    setModalVisible(true);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        {/* App Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity onPress={handleAddPress} style={styles.headerAddBtn}>
            <Text style={styles.headerAddText}>+ إضافة</Text>
          </TouchableOpacity>
          <View style={styles.headerTitles}>
            <Text style={styles.appTitle}>مصاريف بيتي</Text>
            <Text style={styles.appSub}>إدارة الدخل وميزانية الأسرة</Text>
          </View>
        </View>

        {/* Active Screen */}
        <View style={styles.contentArea}>
          {activeTab === 'overview' && (
            <OverviewTab
              selectedMonth={selectedMonth}
              onChangeMonth={(delta) => setSelectedMonth((m) => shiftMonth(m, delta))}
              monthTxs={monthTxs}
              currency={state.currency}
              onOpenAllTransactions={() => setActiveTab('transactions')}
              onEditTransaction={handleEditTx}
            />
          )}
          {activeTab === 'transactions' && (
            <TransactionsTab
              selectedMonth={selectedMonth}
              monthTxs={monthTxs}
              currency={state.currency}
              onEdit={handleEditTx}
              onDelete={handleDeleteTx}
            />
          )}
          {activeTab === 'budgets' && (
            <BudgetsTab
              monthTxs={monthTxs}
              budgets={state.budgets}
              currency={state.currency}
              onUpdateBudget={(catId, limit) =>
                updateState((prev) => ({ ...prev, budgets: { ...prev.budgets, [catId]: limit } }))
              }
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              currency={state.currency}
              transactions={state.transactions}
              onChangeCurrency={(code) => updateState((prev) => ({ ...prev, currency: code }))}
              onClearAll={() => updateState((prev) => ({ ...prev, transactions: [] }))}
              onResetDemo={() => {
                const def = buildDefaultState();
                saveAppState(def);
                setState(def);
                setSelectedMonth(getTodayISO().slice(0, 7));
              }}
            />
          )}
        </View>

        {/* Bottom Tab Bar */}
        <View style={styles.tabBar}>
          {[
            { key: 'settings', label: 'الإعدادات', icon: 'settings-outline' },
            { key: 'budgets', label: 'الميزانية', icon: 'pie-chart-outline' },
            { key: 'transactions', label: 'السجل', icon: 'list-outline' },
            { key: 'overview', label: 'الرئيسية', icon: 'home-outline' },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key as TabKey)}
                style={styles.tabItem}
              >
                <Ionicons
                  name={tab.icon as keyof typeof Ionicons.glyphMap}
                  size={21}
                  color={active ? COLORS.primary : COLORS.muted}
                />
                <Text style={[styles.tabLabel, active && { color: COLORS.primary, fontWeight: '700' }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TransactionModal
          visible={modalVisible}
          editingTx={editingTx}
          onClose={() => setModalVisible(false)}
          onSave={handleSaveTx}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitles: { alignItems: 'flex-end' },
  appTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  appSub: { fontSize: 11, color: COLORS.muted },
  headerAddBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  headerAddText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  contentArea: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabLabel: { fontSize: 11, color: COLORS.muted },
});
