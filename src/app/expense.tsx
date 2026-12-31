import Icons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DateField } from '../components/DateField';
import { Button, ErrorText, Field, Labelled, Loading } from '../components/ui';
import { confirm } from '../lib/confirm';
import { useData } from '../lib/data';
import { CATEGORIES, MAX_DESCRIPTION, parseAmount, toDateKey, type Category, type Expense } from '../lib/expenses';
import { categoryInfo, colors } from '../theme';

const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function ExpenseScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { loading, expenses } = useData();
  const expense = expenses.find((e) => e.id === id);
  return (
    <>
      <Stack.Screen options={{ title: id ? 'Edit expense' : 'Add expense' }} />
      {loading ? <Loading />
        : id && !expense ? <Text style={styles.gone}>This expense was deleted.</Text>
        : <Form expense={expense} />}
    </>
  );
}

function Form({ expense }: { expense?: Expense }) {
  const { saveExpense, deleteExpenses } = useData();
  const [description, setDescription] = useState(expense?.description ?? '');
  const [amount, setAmount] = useState(expense ? String(expense.amountPaise / 100) : '');
  const [category, setCategory] = useState<Category>(expense?.category ?? 'FOOD');
  const [date, setDate] = useState(expense?.date ?? toDateKey(new Date()));
  const [error, setError] = useState<string | null>(null);

  function save() {
    const amountPaise = parseAmount(amount);
    if (!description.trim()) return setError('Enter a description.');
    if (amountPaise === null) return setError('Enter a valid amount, like 250 or 99.50.');
    saveExpense({ description: description.trim(), amountPaise, category, date }, expense);
    close();
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Field label="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0" autoFocus={!expense} />
      <Field label="Description" value={description} onChangeText={setDescription} maxLength={MAX_DESCRIPTION} placeholder="What was it for?" />
      <Labelled label="Category">
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              accessibilityRole="radio"
              accessibilityState={{ checked: c === category }}
              onPress={() => setCategory(c)}
              style={[styles.chip, c === category && styles.chipOn]}>
              <Icons name={categoryInfo[c].icon} size={18} color={c === category ? colors.primary : colors.inkSoft} />
              <Text style={{ color: colors.ink }}>{categoryInfo[c].label}</Text>
            </Pressable>
          ))}
        </View>
      </Labelled>
      <DateField value={date} onChange={setDate} />
      <ErrorText>{error}</ErrorText>
      <Button title="Save" onPress={save} />
      {expense && (
        <Button
          kind="plain"
          title="Delete"
          onPress={() => confirm('Delete this expense?', 'Delete', () => { close(); deleteExpenses([expense.id]); })}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { alignSelf: 'center', gap: 18, maxWidth: 640, padding: 16, width: '100%' },
  gone: { color: colors.inkSoft, fontSize: 16, padding: 48, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.line, borderRadius: 20,
    borderWidth: 1, flexDirection: 'row', gap: 6, minHeight: 40, paddingHorizontal: 14,
  },
  chipOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
});
