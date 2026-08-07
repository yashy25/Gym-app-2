import { startOfDay } from "./date";

/** Given descending check-in dates (most recent first), compute the current daily streak. */
export function computeStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;

  const uniqueDays = Array.from(new Set(dates.map((d) => startOfDay(d).getTime()))).sort((a, b) => b - a);

  const today = startOfDay(new Date()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;

  let streak = 0;
  let cursor = today;

  // Allow the streak to still count if today has no check-in yet but yesterday does.
  if (uniqueDays[0] !== today) {
    cursor = today - oneDayMs;
  }

  for (const day of uniqueDays) {
    if (day === cursor) {
      streak += 1;
      cursor -= oneDayMs;
    } else if (day < cursor) {
      break;
    }
  }

  return streak;
}
