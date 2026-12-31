import type { ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View,
  type TextInputProps, type ViewProps,
} from 'react-native';

import { colors } from '../theme';

export const Card = ({ style, ...props }: ViewProps) => <View style={[styles.card, style]} {...props} />;

export const Loading = () => <ActivityIndicator style={styles.loading} size="large" color={colors.primary} />;

export function Button({ title, onPress, kind = 'primary', disabled }: {
  title: string; onPress: () => void; kind?: 'primary' | 'plain' | 'danger'; disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' && { backgroundColor: colors.primary },
        kind === 'danger' && { backgroundColor: colors.critical },
        (pressed || disabled) && { opacity: 0.6 },
      ]}>
      <Text style={[styles.buttonText, kind === 'plain' && { color: colors.primary }]}>{title}</Text>
    </Pressable>
  );
}

export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <Labelled label={label}>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.inkSoft} style={styles.input} {...props} />
    </Labelled>
  );
}

export const ErrorText = ({ children }: { children: string | null }) =>
  children ? <Text accessibilityRole="alert" style={styles.error}>{children}</Text> : null;

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.line, borderRadius: 16, borderWidth: 1, padding: 16 },
  loading: { flex: 1 },
  button: { alignItems: 'center', borderRadius: 12, justifyContent: 'center', minHeight: 48, paddingHorizontal: 16 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  field: { gap: 6 },
  label: { color: colors.inkSoft, fontSize: 14, fontWeight: '500' },
  input: {
    backgroundColor: colors.surface, borderColor: colors.axis, borderRadius: 12, borderWidth: 1,
    color: colors.ink, fontSize: 16, minHeight: 48, paddingHorizontal: 14,
  },
  error: { color: colors.critical, fontSize: 14 },
});
