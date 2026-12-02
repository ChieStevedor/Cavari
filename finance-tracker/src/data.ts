import type { Accounts, AccountId, ExpenseCategory, Settings } from './types';

export const DEFAULT_ACCOUNTS: Accounts = {
  uber: {
    id: 'uber',
    label: 'Uber (daily)',
    subtitle: 'Primary spending',
    color: '#000000',
    balance: null,
  },
  uberVault: {
    id: 'uberVault',
    label: 'Uber Vault',
    subtitle: '25% set-aside, pending transfer to Koho',
    color: '#262626',
    balance: null,
  },
  creditCard: {
    id: 'creditCard',
    label: 'Credit card',
    subtitle: '',
    color: '#3A3A3A',
    balance: null,
    limit: null,
  },
  koho: {
    id: 'koho',
    label: 'Koho reserve',
    subtitle: 'Goal: 6 months of expenses',
    color: '#36186B',
    balance: null,
    goal: null,
  },
  wise: {
    id: 'wise',
    label: 'Wise',
    subtitle: '',
    color: '#163300',
    balance: null,
  },
  cibc: {
    id: 'cibc',
    label: 'CIBC',
    subtitle: '',
    color: '#C41F3E',
    balance: null,
  },
  wealthsimple: {
    id: 'wealthsimple',
    label: 'Wealthsimple',
    subtitle: 'FHSA',
    color: '#000000',
    balance: null,
  },
};

export const EXPENSE_CATEGORIES: { name: ExpenseCategory; color: string }[] = [
  { name: 'Gas', color: '#C97B4A' },
  { name: 'Цигарки', color: '#8A6E5A' },
  { name: 'Автокредит', color: '#6E8AA3' },
  { name: 'Наомі', color: '#A35D6E' },
  { name: 'Їжа', color: '#8A9B6E' },
  { name: 'Підписки', color: '#9B7BA3' },
  { name: 'Хобі', color: '#B8923D' },
  { name: 'Машина', color: '#5E7A8C' },
  { name: 'Treats', color: '#C97060' },
  { name: 'Житло', color: '#9C7A5C' },
  { name: "Здоров'я", color: '#A35D8C' },
  { name: 'Банк', color: '#3E5C78' },
  { name: 'Догляд й одяг', color: '#BD7FA0' },
  { name: 'Інше', color: '#8A8478' },
];

// Colors for categories no longer in EXPENSE_CATEGORIES, kept so existing
// stored transactions still render with their original category color.
const LEGACY_CATEGORY_COLORS: Record<string, string> = {
  Fuel: '#C97B4A',
  Food: '#8A9B6E',
  'Van & Camp': '#6E8AA3',
  BJJ: '#A35D6E',
  Cavari: '#9B7BA3',
  Other: '#8A8478',
  'Uber income': '#7FBF8F',
  Експедиція: '#4A9B94',
  Parking: '#B8923D',
};

export const CATEGORY_COLORS: Record<string, string> = {
  ...LEGACY_CATEGORY_COLORS,
  ...Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.name, c.color])),
  'Uber Eats income': '#4F8F6B',
};

// Wealthsimple (FHSA) is intentionally excluded: it holds investments, not
// money meant to be spent day-to-day.
export const PAY_FROM_ACCOUNTS: AccountId[] = [
  'uber',
  'uberVault',
  'koho',
  'cibc',
  'creditCard',
  'wise',
];

// Transfers can also move money into/out of Wealthsimple (e.g. funding the
// FHSA), unlike everyday expense payments.
export const TRANSFER_ACCOUNTS: AccountId[] = [...PAY_FROM_ACCOUNTS, 'wealthsimple'];

export const TRANSFER_COLOR = '#8A8478';
export const DEBT_COLOR = '#C9694A';

// Uber payout-split workflow: reported earnings are grossed up 5%, then
// 25% of that goes to Uber Vault and the rest to Uber daily.
export const UBER_GROSS_UP = 1.05;
export const UBER_VAULT_SHARE = 0.25;

export const DEFAULT_SETTINGS: Settings = {
  incomePlanByMonth: {},
};
