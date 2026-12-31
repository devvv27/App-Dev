// Pure logic with no React or Firebase, so it can be unit tested on its own.

export const CATEGORIES = ['FOOD', 'TRANSPORT', 'SHOPPING', 'BILLS', 'HEALTH', 'OTHER'] as const;
export type Category = (typeof CATEGORIES)[number];

export type ExpenseInput = {
  description: string;
  /** Money is stored as whole paise, so adding up never has rounding errors. */
  amountPaise: number;
  category: Category;
  /** The day it was spent, as YYYY-MM-DD in the user's own time zone. */
  date: string;
};
export type Expense = ExpenseInput & { id: string; createdAt: number };

export type AlertLevel = 80 | 100;
/** The highest budget alert already sent, and the month it was for. */
export type AlertRecord = { month: string; level: AlertLevel };

// These limits must match firestore.rules.
export const MAX_DESCRIPTION = 200;
export const MAX_PAISE = 1_000_000_000; // ₹1 crore

export function toDateKey(day: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export const monthOf = (dateKey: string) => dateKey.slice(0, 7);

/** "1,250.5" -> 125050. Returns null when the text is not a valid amount. */
export function parseAmount(text: string): number | null {
  const clean = text.replace(/[,\s₹]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const paise = Math.round(Number(clean) * 100);
  return paise > 0 && paise <= MAX_PAISE ? paise : null;
}

export function formatAmount(paise: number): string {
  const digits = paise % 100 === 0 ? 0 : 2;
  return `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

export const sum = (expenses: Expense[]) => expenses.reduce((t, e) => t + e.amountPaise, 0);

/** Newest day first, and within a day the latest added first. */
export const newestFirst = (a: Expense, b: Expense) =>
  b.date.localeCompare(a.date) || b.createdAt - a.createdAt;

/** Totals for the last `count` months, oldest first. Empty months are included as 0. */
export function monthlyTotals(expenses: Expense[], today: Date, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(today.getFullYear(), today.getMonth() - (count - 1 - i), 1);
    const month = monthOf(toDateKey(start));
    return { month, start, total: sum(expenses.filter((e) => monthOf(e.date) === month)) };
  });
}

/** Totals per category, largest first. Categories with nothing spent are left out. */
export function categoryTotals(expenses: Expense[]) {
  return CATEGORIES.map((category) => ({
    category,
    total: sum(expenses.filter((e) => e.category === category)),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function budgetLevel(spent: number, budget: number | null): 0 | AlertLevel {
  if (!budget || spent * 100 < budget * 80) return 0;
  return spent >= budget ? 100 : 80;
}

/** The alert to send now, or null. Each level is sent once a month. */
export function alertDue(
  spent: number,
  budget: number | null,
  month: string,
  sent: AlertRecord | null,
): AlertRecord | null {
  const level = budgetLevel(spent, budget);
  const alreadySent = sent?.month === month ? sent.level : 0;
  return level > alreadySent ? { month, level: level as AlertLevel } : null;
}
