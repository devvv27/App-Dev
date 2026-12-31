import type { ComponentProps } from 'react';
import type Icons from '@expo/vector-icons/MaterialCommunityIcons';

import type { Category } from './lib/expenses';

export const colors = {
  page: '#f9f9f9',
  surface: '#ffffff',
  ink: '#191919',
  inkSoft: '#666666',
  line: '#e7e7e7',
  axis: '#c2c2c2',
  primary: '#2370cd',
  primarySoft: '#e8f1fd',
  chart: '#257de0',
  warning: '#fbb315',
  critical: '#dc3c3d',
};

type IconName = ComponentProps<typeof Icons>['name'];
export const categoryInfo: Record<Category, { label: string; icon: IconName }> = {
  FOOD: { label: 'Food', icon: 'silverware-fork-knife' },
  TRANSPORT: { label: 'Transport', icon: 'bus' },
  SHOPPING: { label: 'Shopping', icon: 'shopping' },
  BILLS: { label: 'Bills', icon: 'file-document-outline' },
  HEALTH: { label: 'Health', icon: 'heart-pulse' },
  OTHER: { label: 'Other', icon: 'dots-horizontal' },
};
