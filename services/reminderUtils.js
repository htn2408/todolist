export const REMINDER_OFFSETS_MS = {
  '30m': 30 * 60 * 1000,
  '10m': 10 * 60 * 1000,
  '0m': 0,
};

export function buildReminderTriggers(
  deadline,
  taskId,
  reminders = Object.keys(REMINDER_OFFSETS_MS),
  now = Date.now()
) {
  if (!Number.isFinite(deadline)) return [];

  return Object.entries(REMINDER_OFFSETS_MS)
    .filter(([key]) => reminders.includes(key))
    .map(([key, offsetMs]) => ({
      key,
      notificationId: `${taskId}_remind_${key}`,
      timestamp: deadline - offsetMs,
    }))
    .filter((trigger) => trigger.timestamp > now);
}
