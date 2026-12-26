import { CategoryMeta, TransactionType } from './types';

export const COLORS = {
  bg: '#F4F6F9',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  primary: '#2563EB',
  primaryLight: '#DBEAFE',
  success: '#16A34A',
  successLight: '#DCFCE7',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  warning: '#D97706',
  warningLight: '#FEF3C7',
};

export const CURRENCIES = [
  { code: 'ج.م', label: 'جنيه مصري (ج.م)' },
  { code: 'ر.س', label: 'ريال سعودي (ر.س)' },
  { code: 'د.إ', label: 'درهم إماراتي (د.إ)' },
  { code: '$', label: 'دولار ($)' },
];

export const CATEGORIES: Record<TransactionType, CategoryMeta[]> = {
  income: [
    { id: 'salary', name: 'الراتب الشهري', icon: '💼', color: '#16A34A' },
    { id: 'freelance', name: 'عمل إضافي', icon: '💻', color: '#0EA5E9' },
    { id: 'investments', name: 'عوائد واستثمار', icon: '📈', color: '#8B5CF6' },
    { id: 'other_income', name: 'دخل آخر', icon: '🎁', color: '#10B981' },
  ],
  expense: [
    { id: 'groceries', name: 'طعام ومقاضي', icon: '🛒', color: '#F59E0B' },
    { id: 'housing', name: 'إيجار وسكن', icon: '🏠', color: '#2563EB' },
    { id: 'bills', name: 'فواتير وخدمات', icon: '⚡', color: '#EF4444' },
    { id: 'transport', name: 'مواصلات وبنزين', icon: '🚗', color: '#6366F1' },
    { id: 'health', name: 'صحة وأدوية', icon: '🩺', color: '#EC4899' },
    { id: 'education', name: 'تعليم ودروس', icon: '📚', color: '#14B8A6' },
    { id: 'entertainment', name: 'ترفيه وخروجات', icon: '☕', color: '#F97316' },
    { id: 'shopping', name: 'ملابس ومستلزمات', icon: '👕', color: '#A855F7' },
    { id: 'other_expense', name: 'مصاريف أخرى', icon: '📦', color: '#64748B' },
  ],
};

export function getCategoryMeta(type: TransactionType, id: string): CategoryMeta {
  return (
    CATEGORIES[type].find((c) => c.id === id) || {
      id,
      name: id,
      icon: '📌',
      color: '#64748B',
    }
  );
}
