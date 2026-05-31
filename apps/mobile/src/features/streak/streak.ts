// Pure streak math. No React, no Supabase, no Date.now() — everything is a
// function of (activeDates, today) so it is fully unit-testable.
//
// Design (ADHD-shaped, never punishing):
// - "Days active this week" is the honest hero number: how many of the last 7
//   days had at least one completed step.
// - "Current streak" is the gentle secondary: consecutive active days, where a
//   single rest day between active days is forgiven (bridged). Two or more
//   consecutive inactive days end the run. A streak is never described as lost.

export type StreakStats = {
  /** Active days within the trailing 7-day window (0..7). */
  daysThisWeek: number;
  /** 7 booleans, index 0 = 6 days ago ... index 6 = today. */
  weekDots: boolean[];
  /** Forgiving consecutive-active-day count. */
  currentStreak: number;
  /** Total distinct active days, all time. */
  totalDays: number;
};

/** YYYY-MM-DD -> integer day number (days since epoch), via UTC to avoid DST. */
function toDayNum(s: string): number {
  const [y, m, d] = s.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function computeStreak(activeDates: string[], today: string): StreakStats {
  const todayNum = toDayNum(today);

  // Distinct active day numbers at or before today.
  const activeSet = new Set<number>();
  for (const s of activeDates) {
    const n = toDayNum(s);
    if (n <= todayNum) activeSet.add(n);
  }

  // Week dots: trailing 7 days, oldest first.
  const weekDots: boolean[] = [];
  for (let i = 0; i < 7; i++) {
    weekDots.push(activeSet.has(todayNum - 6 + i));
  }
  const daysThisWeek = weekDots.filter(Boolean).length;

  // Current streak: walk active days descending, bridging single gaps.
  const desc = Array.from(activeSet).sort((a, b) => b - a);
  let currentStreak = 0;
  if (desc.length > 0) {
    const mostRecent = desc[0];
    // Stale if the last active day is more than one day before today
    // (two or more consecutive inactive days, including today).
    if (todayNum - mostRecent < 2) {
      currentStreak = 1;
      let prev = mostRecent;
      for (let i = 1; i < desc.length; i++) {
        const a = desc[i];
        // Gap of at most one rest day keeps the run alive.
        if (prev - a <= 2) {
          currentStreak++;
          prev = a;
        } else {
          break;
        }
      }
    }
  }

  return {
    daysThisWeek,
    weekDots,
    currentStreak,
    totalDays: activeSet.size,
  };
}
