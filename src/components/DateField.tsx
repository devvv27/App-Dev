import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import { fromDateKey, toDateKey } from '../lib/expenses';
import { Labelled, styles } from './ui';

export function DateField({ value, onChange }: { value: string; onChange: (dateKey: string) => void }) {
  const [open, setOpen] = useState(false);
  const day = fromDateKey(value);
  return (
    <Labelled label="Date">
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={[styles.input, { justifyContent: 'center' }]}>
        <Text style={{ fontSize: 16 }}>{day.toDateString()}</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          value={day}
          mode="date"
          onChange={(event, picked) => {
            setOpen(false);
            if (event.type === 'set' && picked) onChange(toDateKey(picked));
          }}
        />
      )}
    </Labelled>
  );
}
