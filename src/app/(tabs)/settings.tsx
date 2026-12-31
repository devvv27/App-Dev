import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { Button, Card, ErrorText, Field, Loading } from '../../components/ui';
import { auth, signOut } from '../../firebase';
import { useAuth } from '../../lib/auth';
import { useData } from '../../lib/data';
import { formatAmount, parseAmount } from '../../lib/expenses';
import { askToNotify } from '../../lib/notify';
import { colors } from '../../theme';

export default function Settings() {
  const { user } = useAuth();
  const { loading, budgetPaise, saveBudget } = useData();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  if (loading) return <Loading />;

  function save() {
    const paise = parseAmount(text);
    if (paise === null) return setError('Enter an amount, like 5000.');
    setError(null);
    setText('');
    saveBudget(paise);
    void askToNotify();
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Card style={{ gap: 14 }}>
        <Text style={styles.heading}>Monthly budget</Text>
        <Text style={styles.soft}>
          {budgetPaise ? `Your budget is ${formatAmount(budgetPaise)}.` : 'No budget set.'} You get an alert at 80% and 100%.
        </Text>
        <Field label="New budget (₹)" value={text} onChangeText={setText} keyboardType="decimal-pad" placeholder="5000" onSubmitEditing={save} />
        <ErrorText>{error}</ErrorText>
        <Button title="Save budget" onPress={save} />
        {budgetPaise && <Button kind="plain" title="Remove budget" onPress={() => saveBudget(null)} />}
      </Card>
      <Card style={{ gap: 14 }}>
        <Text style={styles.heading}>Account</Text>
        <Text style={styles.soft}>{user?.email}</Text>
        <Button kind="plain" title="Log out" onPress={() => void signOut(auth)} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { alignSelf: 'center', gap: 16, maxWidth: 640, padding: 16, width: '100%' },
  heading: { color: colors.ink, fontSize: 18, fontWeight: '600' },
  soft: { color: colors.inkSoft, fontSize: 14 },
});
