import { DEFAULT_ACCOUNTS, DEFAULT_SETTINGS } from './data';
import { vancouverYearMonth } from './time';
import type { Account, AccountId, Accounts, Debt, Settings, Transaction } from './types';

const TRANSACTIONS_KEY = 'cavari-finance-transactions';
const ACCOUNTS_KEY = 'cavari-finance-accounts';
const SETTINGS_KEY = 'cavari-finance-settings';
const DEBTS_KEY = 'cavari-finance-debts';
const BALANCE_SNAPSHOTS_KEY = 'cavari-finance-balance-snapshots';
const WEEKLY_BALANCE_SNAPSHOTS_KEY = 'cavari-finance-weekly-balance-snapshots';
const WEEKLY_INVESTMENT_SNAPSHOTS_KEY = 'cavari-finance-weekly-investment-snapshots';

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Transaction[];
    return parsed.map((t) => ({ ...t, createdAt: t.createdAt ?? 0 }));
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}

// A stored 0 predates the null-means-unset convention and is numerically
// identical to unset everywhere it's used (always read via `?? 0`), so
// treating it as unset here is a purely cosmetic, safe reinterpretation.
function normalizeZero(value: number | null | undefined): number | null | undefined {
  return value === 0 ? null : value;
}

function normalizeAccount(account: Account): Account {
  return {
    ...account,
    balance: normalizeZero(account.balance) ?? null,
    limit: normalizeZero(account.limit),
    goal: normalizeZero(account.goal),
  };
}

export function loadAccounts(): Accounts {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return DEFAULT_ACCOUNTS;
    const parsed = JSON.parse(raw) as Partial<Record<AccountId, Account>>;
    // Only known account ids are kept - this also drops a stale `cash` entry
    // left over from before that slot became `wealthsimple`.
    return Object.fromEntries(
      (Object.keys(DEFAULT_ACCOUNTS) as AccountId[]).map((id) => [
        id,
        normalizeAccount({ ...DEFAULT_ACCOUNTS[id], ...parsed[id] }),
      ]),
    ) as Accounts;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

export function saveAccounts(accounts: Accounts): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings> & { incomePlan?: number };
    const incomePlanByMonth = Object.fromEntries(
      Object.entries({
        ...DEFAULT_SETTINGS.incomePlanByMonth,
        ...(parsed.incomePlanByMonth ?? {}),
      }).filter(([, value]) => value !== 0),
    );
    // One-time carry-over from the old single global plan (pre per-month plans).
    if (parsed.incomePlan && Object.keys(incomePlanByMonth).length === 0) {
      incomePlanByMonth[vancouverYearMonth()] = parsed.incomePlan;
    }
    return { incomePlanByMonth };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadDebts(): Debt[] {
  try {
    const raw = localStorage.getItem(DEBTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Debt[];
  } catch {
    return [];
  }
}

export function saveDebts(debts: Debt[]): void {
  localStorage.setItem(DEBTS_KEY, JSON.stringify(debts));
}

/** Total balance recorded on the last day of each month, keyed by "YYYY-MM". */
export function loadBalanceSnapshots(): Record<string, number> {
  try {
    const raw = localStorage.getItem(BALANCE_SNAPSHOTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

export function saveBalanceSnapshots(snapshots: Record<string, number>): void {
  localStorage.setItem(BALANCE_SNAPSHOTS_KEY, JSON.stringify(snapshots));
}

/** Total balance recorded on the last day of each week, keyed by the week's Monday ("YYYY-MM-DD"). */
export function loadWeeklyBalanceSnapshots(): Record<string, number> {
  try {
    const raw = localStorage.getItem(WEEKLY_BALANCE_SNAPSHOTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

export function saveWeeklyBalanceSnapshots(snapshots: Record<string, number>): void {
  localStorage.setItem(WEEKLY_BALANCE_SNAPSHOTS_KEY, JSON.stringify(snapshots));
}

/** Wealthsimple (investments) balance recorded on the last day of each week. */
export function loadWeeklyInvestmentSnapshots(): Record<string, number> {
  try {
    const raw = localStorage.getItem(WEEKLY_INVESTMENT_SNAPSHOTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

export function saveWeeklyInvestmentSnapshots(snapshots: Record<string, number>): void {
  localStorage.setItem(WEEKLY_INVESTMENT_SNAPSHOTS_KEY, JSON.stringify(snapshots));
}
