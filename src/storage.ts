import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from './types';

const STORAGE_KEY = 'home_budget_mobile_v1';

export function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function getMonthOffsetISO(monthsAgo: number, day = 15): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.min(day, 28));
  return d.toISOString().slice(0, 10);
}

export function buildDefaultState(): AppState {
  return {
    currency: 'ج.م',
    transactions: [
      { id: 't1', type: 'income', amount: 18500, category: 'salary', note: 'راتب الشهر', date: getMonthOffsetISO(0, 1) },
      { id: 't2', type: 'income', amount: 3500, category: 'freelance', note: 'عمل إضافي', date: getMonthOffsetISO(0, 10) },
      { id: 't3', type: 'expense', amount: 5500, category: 'housing', note: 'إيجار الشقة', date: getMonthOffsetISO(0, 2) },
      { id: 't4', type: 'expense', amount: 3200, category: 'groceries', note: 'مقاضي السوبرماركت', date: getMonthOffsetISO(0, 5) },
      { id: 't5', type: 'expense', amount: 1150, category: 'bills', note: 'كهرباء وغاز وإنترنت', date: getMonthOffsetISO(0, 7) },
      { id: 't6', type: 'expense', amount: 950, category: 'transport', note: 'بنزين ومواصلات', date: getMonthOffsetISO(0, 12) },
      { id: 't7', type: 'expense', amount: 800, category: 'entertainment', note: 'خروجة عائلية', date: getMonthOffsetISO(0, 14) },
      { id: 't8', type: 'expense', amount: 650, category: 'health', note: 'صيدلية وأدوية', date: getMonthOffsetISO(0, 16) },
    ],
    budgets: {
      groceries: 4500,
      housing: 6000,
      bills: 1500,
      transport: 1500,
      health: 1000,
      education: 1500,
      entertainment: 1200,
      shopping: 1500,
      other_expense: 1000,
    },
  };
}

export async function loadAppState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) {
        return parsed;
      }
    }
  } catch (e) {
    // fallback to default
  }
  const def = buildDefaultState();
  await saveAppState(def);
  return def;
}

export async function saveAppState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignore storage errors
  }
}

export function formatMoney(amount: number, currency: string): string {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
}

export function shiftMonth(monthStr: string, delta: number): string {
  const [y, m] = monthStr.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export function formatMonthArabic(monthStr: string): string {
  const [y, m] = monthStr.split('-').map(Number);
  return `${ARABIC_MONTHS[(m - 1) % 12]} ${y}`;
}
