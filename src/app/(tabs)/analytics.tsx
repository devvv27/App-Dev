import Icons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card, Loading } from '../../components/ui';
import { useData } from '../../lib/data';
import { categoryTotals, formatAmount, monthlyTotals, monthOf } from '../../lib/expenses';
import { categoryInfo, colors } from '../../theme';

const MONTHS = 6;
const CHART_HEIGHT = 160;

export default function Analytics() {
  const { loading, expenses } = useData();
  const [picked, setPicked] = useState(MONTHS - 1);
  if (loading) return <Loading />;

  const months = monthlyTotals(expenses, new Date(), MONTHS);
  const current = months[picked];
  const categories = categoryTotals(expenses.filter((e) => monthOf(e.date) === current.month));
  const tallest = Math.max(...months.map((m) => m.total), 1);
  const monthName = current.start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Card style={{ gap: 4 }}>
        <Text style={styles.soft}>{monthName}</Text>
        <Text style={styles.total}>{formatAmount(current.total)}</Text>
        <View style={styles.chart}>
          {months.map((m, i) => (
            <Pressable
              key={m.month}
              accessibilityRole="button"
              accessibilityState={{ selected: i === picked }}
              accessibilityLabel={`${m.month}: ${formatAmount(m.total)}`}
              onPress={() => setPicked(i)}
              style={styles.column}>
              <View style={styles.plot}>
                <View
                  style={[
                    styles.bar,
                    { height: m.total ? Math.max(3, (m.total / tallest) * CHART_HEIGHT) : 0 },
                    i !== picked && { opacity: 0.4 },
                  ]}
                />
              </View>
              <Text style={[styles.tick, i === picked && styles.tickPicked]}>
                {m.start.toLocaleDateString('en-IN', { month: 'short' })}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.tick}>Tap a month to see its details.</Text>
      </Card>

      <Card style={{ gap: 14 }}>
        <Text style={styles.heading}>By category</Text>
        {categories.length === 0 && <Text style={styles.soft}>Nothing spent in {monthName}.</Text>}
        {categories.map(({ category, total }) => (
          <View key={category} style={{ gap: 6 }}>
            <View style={styles.categoryLine}>
              <Icons name={categoryInfo[category].icon} size={18} color={colors.inkSoft} />
              <Text style={styles.category}>{categoryInfo[category].label}</Text>
              <Text style={styles.soft}>{Math.round((total / current.total) * 100)}%</Text>
              <Text style={styles.amount}>{formatAmount(total)}</Text>
            </View>
            <View style={[styles.categoryBar, { width: `${(total / categories[0].total) * 100}%` }]} />
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { alignSelf: 'center', gap: 16, maxWidth: 640, padding: 16, width: '100%' },
  soft: { color: colors.inkSoft, fontSize: 14 },
  total: { color: colors.ink, fontSize: 34, fontWeight: '700' },
  heading: { color: colors.ink, fontSize: 18, fontWeight: '600' },
  chart: { flexDirection: 'row', marginTop: 12 },
  column: { flex: 1, gap: 6 },
  plot: { alignItems: 'center', borderBottomColor: colors.axis, borderBottomWidth: 1, height: CHART_HEIGHT, justifyContent: 'flex-end' },
  bar: { backgroundColor: colors.chart, borderTopLeftRadius: 4, borderTopRightRadius: 4, maxWidth: 32, width: '60%' },
  tick: { color: colors.inkSoft, fontSize: 12, textAlign: 'center' },
  tickPicked: { color: colors.ink, fontWeight: '700' },
  categoryLine: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  category: { color: colors.ink, flex: 1, fontSize: 15 },
  amount: { color: colors.ink, fontSize: 15, fontWeight: '600', minWidth: 80, textAlign: 'right' },
  categoryBar: { backgroundColor: colors.chart, borderBottomRightRadius: 4, borderTopRightRadius: 4, height: 8 },
});
