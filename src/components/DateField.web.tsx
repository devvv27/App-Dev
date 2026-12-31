import { StyleSheet } from 'react-native';

import { Labelled, styles } from './ui';

export function DateField({ value, onChange }: { value: string; onChange: (dateKey: string) => void }) {
  return (
    <Labelled label="Date">
      <input
        aria-label="Date"
        type="date"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        style={{ ...(StyleSheet.flatten(styles.input) as object), borderStyle: 'solid', fontFamily: 'system-ui', padding: '0 14px' }}
      />
    </Labelled>
  );
}
