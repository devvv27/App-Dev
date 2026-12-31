// Attacks the database the way someone with the app's public keys could.
// Run with: npm run test:rules
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';

import {
  assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';

let env: RulesTestEnvironment;
const lunch = { description: 'Lunch', amountPaise: 12000, category: 'FOOD', date: '2026-12-31', createdAt: 1 };
const as = (uid: string) => env.authenticatedContext(uid).firestore();
const stranger = () => env.unauthenticatedContext().firestore();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rules-test',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await setDoc(doc(as('alice'), 'users/alice/expenses/1'), lunch);
  await setDoc(doc(as('alice'), 'users/alice'), { budgetPaise: 500000, alert: null });
});
after(() => env.cleanup());

test('owners can read, change and delete their own data', async () => {
  await assertSucceeds(getDocs(collection(as('alice'), 'users/alice/expenses')));
  await assertSucceeds(setDoc(doc(as('alice'), 'users/alice/expenses/1'), { ...lunch, amountPaise: 1 }));
  await assertSucceeds(setDoc(doc(as('alice'), 'users/alice'), { budgetPaise: null, alert: { month: '2026-12', level: 80 } }));
  await assertSucceeds(deleteDoc(doc(as('alice'), 'users/alice/expenses/1')));
});

for (const [who, db] of [['another user', () => as('mallory')], ['someone logged out', stranger]] as const) {
  test(`${who} cannot read or change them`, async () => {
    await assertFails(getDoc(doc(db(), 'users/alice')));
    await assertFails(getDoc(doc(db(), 'users/alice/expenses/1')));
    await assertFails(getDocs(collection(db(), 'users/alice/expenses')));
    await assertFails(setDoc(doc(db(), 'users/alice'), { budgetPaise: 1, alert: null }));
    await assertFails(setDoc(doc(db(), 'users/alice/expenses/2'), lunch));
    await assertFails(deleteDoc(doc(db(), 'users/alice/expenses/1')));
  });
}

test('nobody can list users, search across accounts or use other collections', async () => {
  await assertFails(getDocs(collection(as('alice'), 'users')));
  await assertFails(getDocs(collectionGroup(as('alice'), 'expenses')));
  await assertFails(setDoc(doc(as('alice'), 'expenses/1'), lunch));
  await assertFails(getDoc(doc(as('alice'), 'admin/1')));
});

test('invalid expenses are rejected', async () => {
  const bad: Record<string, unknown>[] = [
    { amountPaise: 0 }, { amountPaise: -5 }, { amountPaise: 1.5 }, { amountPaise: '12' }, { amountPaise: 1_000_000_001 },
    { description: '' }, { description: 'x'.repeat(201) }, { description: 5 },
    { category: 'FUN' }, { date: '31/12/2026' }, { date: '2026-13-01' }, { createdAt: 'now' }, { isAdmin: true },
  ];
  for (const change of bad) await assertFails(setDoc(doc(as('alice'), 'users/alice/expenses/2'), { ...lunch, ...change }));
  const { category: _, ...missing } = lunch;
  await assertFails(setDoc(doc(as('alice'), 'users/alice/expenses/2'), missing));
});

test('invalid profiles are rejected', async () => {
  const good = { budgetPaise: 100, alert: null };
  for (const change of [{ budgetPaise: 0 }, { budgetPaise: '1' }, { alert: { month: '2026-12', level: 50 } }, { role: 'admin' }])
    await assertFails(setDoc(doc(as('alice'), 'users/alice'), { ...good, ...change }));
});
