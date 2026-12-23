import { jest } from '@jest/globals';

/** Faux `expo-notifications` : permissions accordées, planification espionnée. */

export interface FakeNotificationRequest {
  content: Record<string, unknown>;
  trigger: { type?: string; date?: Date; channelId?: string } & Record<string, unknown>;
}

export const setNotificationChannelAsync = jest.fn(async () => null);
export const requestPermissionsAsync = jest.fn(async () => ({ granted: true, status: 'granted' }));
export const getPermissionsAsync = jest.fn(async () => ({ granted: true, status: 'granted' }));
export const scheduleNotificationAsync = jest.fn(
  async (_request: FakeNotificationRequest) => 'notification-id',
);
export const cancelAllScheduledNotificationsAsync = jest.fn(async () => {});
export const getAllScheduledNotificationsAsync = jest.fn(async () => []);
export const getExactAlarmPermissionsAsync = jest.fn(async () => ({
  granted: true,
  status: 'granted',
  canAskAgain: true,
}));
export const requestExactAlarmPermissionsAsync = jest.fn(async () => ({
  granted: true,
  status: 'granted',
  canAskAgain: true,
}));
export const setNotificationHandler = jest.fn();

export const AndroidImportance = { HIGH: 4, DEFAULT: 3, LOW: 2 } as const;

export const SchedulableTriggerInputTypes = { DATE: 'date', TIME_INTERVAL: 'timeInterval' } as const;
