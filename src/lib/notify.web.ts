import type { AlertLevel } from './expenses';

// Browsers get the warning on the home screen instead of a phone notification.
export async function askToNotify() {}
export async function notifyBudget(_level: AlertLevel) {}
