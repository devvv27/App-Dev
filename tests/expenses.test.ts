import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  alertDue, budgetLevel, categoryTotals, formatAmount, fromDateKey, monthlyTotals, newestFirst,
  parseAmount, toDateKey, type Expense,
} from '../src/lib/expenses.ts';

const expense = (date: string, amountPaise: number, extra: Partial<Expense> = {}): Expense => ({
  id: date + amountPaise, description: 'x', category: 'FOOD', createdAt: 0, date, amountPaise, ...extra,
});

test('parseAmount accepts normal amounts and rejects everything else', () => {
  assert.equal(parseAmount('250'), 25000);
  assert.equal(parseAmount(' ₹1,250.5 '), 125050);
  assert.equal(parseAmount('0.29'), 29);
  assert.equal(parseAmount('10000000'), 1_000_000_000);
  for (const bad of ['', '0', '-5', 'abc', '1.234', '1e5', 'NaN', '10000000.01'])
    assert.equal(parseAmount(bad), null, bad);
});

test('formatAmount uses Indian grouping and hides empty paise', () => {
  assert.equal(formatAmount(12345600), '₹1,23,456');
  assert.equal(formatAmount(1050), '₹10.50');
});

test('dates keep the local day', () => {
  assert.equal(toDateKey(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
  assert.equal(toDateKey(fromDateKey('2026-12-31')), '2026-12-31');
});

test('monthlyTotals fills empty months and crosses the year', () => {
  const list = [expense('2026-11-30', 100), expense('2027-01-01', 50), expense('2027-01-31', 25)];
  assert.deepEqual(
    monthlyTotals(list, new Date(2027, 0, 31), 3).map((m) => [m.month, m.total]),
    [['2026-11', 100], ['2026-12', 0], ['2027-01', 75]],
  );
});

test('categoryTotals sorts by size and skips empty categories', () => {
  const list = [expense('2026-12-01', 10), expense('2026-12-01', 90, { category: 'BILLS' })];
  assert.deepEqual(categoryTotals(list), [{ category: 'BILLS', total: 90 }, { category: 'FOOD', total: 10 }]);
});

test('newestFirst orders by day, then by time added', () => {
  const a = expense('2026-12-01', 1, { createdAt: 1 });
  const b = expense('2026-12-01', 2, { createdAt: 2 });
  const c = expense('2026-12-02', 3);
  assert.deepEqual([a, b, c].sort(newestFirst), [c, b, a]);
});

test('budget alerts fire once per level per month', () => {
  const month = '2026-12';
  assert.equal(budgetLevel(100, null), 0);
  assert.equal(alertDue(79, 100, month, null), null);
  assert.deepEqual(alertDue(80, 100, month, null), { month, level: 80 });
  assert.equal(alertDue(99, 100, month, { month, level: 80 }), null);
  assert.deepEqual(alertDue(100, 100, month, { month, level: 80 }), { month, level: 100 });
  assert.equal(alertDue(500, 100, month, { month, level: 100 }), null);
  assert.deepEqual(alertDue(80, 100, '2027-01', { month, level: 100 }), { month: '2027-01', level: 80 });
});
