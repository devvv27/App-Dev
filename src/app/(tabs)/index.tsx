import Icons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, ErrorText, Loading } from '../../components/ui';
import { confirm } from '../../lib/confirm';
import { useData } from '../../lib/data';
import { budgetLevel, formatAmount, fromDateKey, type Expense } from '../../lib/expenses';
import { categoryInfo, colors } from '../../theme';

export default function Expenses() {
  const { loading, pending, error, expenses, deleteExpenses } = useData();
  const [picked, setPicked] = useState<string[]>([]);
  // Ignore anything another device has deleted in the meantime.
  const selected = picked.filter((id) => expenses.some((e) => e.id === id));

  if (loading) return error ? <View style={styles.list}><ErrorText>{error}</ErrorText></View> : <Loading />;

  const toggle = (id: string) =>
    setPicked(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  return (
    <View style={styles.page}>
      <FlatList
        data={expenses}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={{ gap: 10 }}>
            <ThisMonth />
            <ErrorText>{error}</ErrorText>
            {pending && <Text style={styles.soft}>Saved on this device. Will sync when you are online.</Text>}
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No expenses yet. Tap + to add your first one.</Text>}
        renderItem={({ item }) => (
          <Row
            expense={item}
            selected={selected.includes(item.id)}
            onPress={() =>
              selected.length ? toggle(item.id) : router.push({ pathname: '/expense', params: { id: item.id } })
            }
            onLongPress={() => toggle(item.id)}
          />
        )}
      />
      {selected.length ? (
        <View style={styles.actions}>
          <Button kind="plain" title="Cancel" onPress={() => setPicked([])} />
          <Button
            kind="danger"
            title={`Delete ${selected.length}`}
            onPress={() =>
              confirm(`Delete ${selected.length} expense${selected.length > 1 ? 's' : ''}?`, 'Delete', () => {
                deleteExpenses(selected);
                setPicked([]);
              })
            }
          />
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Add expense" onPress={() => router.push('/expense')} style={styles.add}>
          <Icons name="plus" size={28} color="#fff" />
        </Pressable>
      )}
    </View>
  );
}

function ThisMonth() {
  const { spentThisMonth: spent, budgetPaise: budget } = useData();
  const level = budgetLevel(spent, budget);
  const barColor = level === 100 ? colors.critical : level === 80 ? colors.warning : colors.chart;
  return (
    <Card style={{ gap: 6 }}>
      <Text style={styles.soft}>Spent this month</Text>
      <Text style={styles.total}>{formatAmount(spent)}</Text>
      {budget && (
        <>
          <View style={styles.track}>
            <View style={[styles.fill, { backgroundColor: barColor, width: `${Math.min(100, (spent / budget) * 100)}%` }]} />
          </View>
          <View style={styles.budgetLine}>
            {level > 0 && <Icons name="alert" size={16} color={barColor} />}
            <Text style={styles.soft}>
              {level === 100
                ? `Budget of ${formatAmount(budget)} reached`
                : `${Math.floor((spent / budget) * 100)}% of ${formatAmount(budget)} budget used`}
            </Text>
          </View>
        </>
      )}
    </Card>
  );
}

function Row({ expense, selected, onPress, onLongPress }: {
  expense: Expense; selected: boolean; onPress: () => void; onLongPress: () => void;
}) {
  const category = categoryInfo[expense.category];
  const day = fromDateKey(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} onLongPress={onLongPress}>
      <Card style={[styles.row, selected && styles.rowSelected]}>
        <View style={styles.icon}>
          <Icons name={selected ? 'check' : category.icon} size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{expense.description}</Text>
          <Text style={styles.soft}>{category.label} · {day}</Text>
        </View>
        <Text style={styles.name}>{formatAmount(expense.amountPaise)}</Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  list: { alignSelf: 'center', gap: 10, maxWidth: 640, padding: 16, paddingBottom: 96, width: '100%' },
  soft: { color: colors.inkSoft, fontSize: 14 },
  total: { color: colors.ink, fontSize: 34, fontWeight: '700' },
  track: { backgroundColor: colors.line, borderRadius: 4, height: 8, overflow: 'hidden' },
  fill: { borderRadius: 4, height: 8 },
  budgetLine: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  empty: { color: colors.inkSoft, fontSize: 16, paddingVertical: 48, textAlign: 'center' },
  row: { alignItems: 'center', flexDirection: 'row', gap: 12, padding: 12 },
  rowSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  icon: { alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: 10, height: 40, justifyContent: 'center', width: 40 },
  name: { color: colors.ink, fontSize: 16, fontWeight: '600' },
  add: {
    alignItems: 'center', backgroundColor: colors.primary, borderRadius: 28, bottom: 20, elevation: 4,
    height: 56, justifyContent: 'center', position: 'absolute', right: 20, width: 56,
  },
  actions: {
    backgroundColor: colors.surface, borderColor: colors.line, borderTopWidth: 1, bottom: 0,
    flexDirection: 'row', gap: 12, justifyContent: 'flex-end', left: 0, padding: 12, position: 'absolute', right: 0,
  },
});
