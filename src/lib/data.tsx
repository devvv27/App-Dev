import { createContext, use, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { collection, db, doc, onSnapshot, setDoc, writeBatch } from '../firebase';
import {
  alertDue, monthOf, newestFirst, sum, toDateKey,
  type AlertRecord, type Expense, type ExpenseInput,
} from './expenses';
import { notifyBudget } from './notify';

type Profile = { budgetPaise: number | null; alert: AlertRecord | null };
const NO_PROFILE: Profile = { budgetPaise: null, alert: null };

type Data = {
  loading: boolean;
  /** True while some changes are saved only on this device. */
  pending: boolean;
  /** Set when the server refused a read or a write. */
  error: string | null;
  expenses: Expense[];
  budgetPaise: number | null;
  spentThisMonth: number;
  saveExpense: (input: ExpenseInput, existing?: Expense) => void;
  deleteExpenses: (ids: string[]) => void;
  saveBudget: (paise: number | null) => void;
};

const DataContext = createContext<Data | null>(null);

export function useData() {
  const data = use(DataContext);
  if (!data) throw new Error('useData must be used inside DataProvider');
  return data;
}

/** Live copy of one user's data. Mount it with key={uid} so nothing carries over between accounts. */
export function DataProvider({ uid, children }: PropsWithChildren<{ uid: string }>) {
  const [expenses, setExpenses] = useState<Expense[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { profileRef, expensesRef } = useMemo(
    () => ({ profileRef: doc(db, 'users', uid), expensesRef: collection(db, 'users', uid, 'expenses') }),
    [uid],
  );

  useEffect(() => {
    const failed = () => setError('Could not load your data. Check your connection and reopen the app.');
    const stopExpenses = onSnapshot(
      expensesRef,
      { includeMetadataChanges: true },
      (snapshot) => {
        setPending(snapshot.metadata.hasPendingWrites);
        setExpenses(
          snapshot.docs.map((d) => ({ ...(d.data() as Omit<Expense, 'id'>), id: d.id })).sort(newestFirst),
        );
      },
      failed,
    );
    const stopProfile = onSnapshot(
      profileRef,
      (snapshot) => setProfile((snapshot.data() as Profile | undefined) ?? NO_PROFILE),
      failed,
    );
    return () => {
      stopExpenses();
      stopProfile();
    };
  }, [expensesRef, profileRef]);

  // Writes are not awaited: Firestore applies them on the device at once and only
  // resolves when the server has them, which offline could be days later.
  const actions = useMemo(() => {
    const write = (job: Promise<void>) => {
      setError(null);
      job.catch(() => setError('Your last change was refused and has been undone.'));
    };
    return {
      saveExpense: (input: ExpenseInput, existing?: Expense) =>
        write(
          setDoc(existing ? doc(expensesRef, existing.id) : doc(expensesRef), {
            ...input,
            createdAt: existing?.createdAt ?? Date.now(),
          }),
        ),
      deleteExpenses: (ids: string[]) => {
        // Firestore allows at most 500 writes in one batch.
        for (let i = 0; i < ids.length; i += 500) {
          const batch = writeBatch(db);
          ids.slice(i, i + 500).forEach((id) => batch.delete(doc(expensesRef, id)));
          write(batch.commit());
        }
      },
      // A new budget starts its alerts again.
      saveBudget: (budgetPaise: number | null) => write(setDoc(profileRef, { budgetPaise, alert: null })),
      recordAlert: (budgetPaise: number | null, alert: AlertRecord) =>
        write(setDoc(profileRef, { budgetPaise, alert })),
    };
  }, [expensesRef, profileRef]);

  const month = monthOf(toDateKey(new Date()));
  const spentThisMonth = sum((expenses ?? []).filter((e) => monthOf(e.date) === month));
  const loading = !expenses || !profile;

  useEffect(() => {
    if (loading) return;
    const alert = alertDue(spentThisMonth, profile.budgetPaise, month, profile.alert);
    if (!alert) return;
    actions.recordAlert(profile.budgetPaise, alert);
    void notifyBudget(alert.level);
  }, [actions, loading, month, profile, spentThisMonth]);

  return (
    <DataContext
      value={{
        loading,
        pending,
        error,
        expenses: expenses ?? [],
        budgetPaise: profile?.budgetPaise ?? null,
        spentThisMonth,
        saveExpense: actions.saveExpense,
        deleteExpenses: actions.deleteExpenses,
        saveBudget: actions.saveBudget,
      }}>
      {children}
    </DataContext>
  );
}
