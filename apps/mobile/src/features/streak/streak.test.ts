import { describe, expect, test } from 'bun:test';
import { computeStreak } from './streak';

// Boundary cases for the forgiving streak rule:
// - single rest day between active days is bridged
// - two consecutive inactive days end the run
// - today not-yet-active does not zero a streak that was alive yesterday
// All dates are local YYYY-MM-DD; "today" is passed in, so no clock dependency.

describe('computeStreak', () => {
  test('empty history', () => {
    const s = computeStreak([], '2026-05-31');
    expect(s.currentStreak).toBe(0);
    expect(s.totalDays).toBe(0);
    expect(s.daysThisWeek).toBe(0);
    expect(s.weekDots).toEqual([false, false, false, false, false, false, false]);
  });

  test('active today only', () => {
    const s = computeStreak(['2026-05-31'], '2026-05-31');
    expect(s.currentStreak).toBe(1);
    expect(s.daysThisWeek).toBe(1);
    expect(s.weekDots[6]).toBe(true);
  });

  test('two consecutive active days', () => {
    const s = computeStreak(['2026-05-31', '2026-05-30'], '2026-05-31');
    expect(s.currentStreak).toBe(2);
    expect(s.daysThisWeek).toBe(2);
  });

  test('single rest day is bridged (Mon + Wed)', () => {
    // Wed today, Tue skipped, Mon active
    const s = computeStreak(['2026-05-27', '2026-05-25'], '2026-05-27');
    expect(s.currentStreak).toBe(2);
  });

  test('two-day gap breaks the run (Mon + Thu)', () => {
    // Thu today, Tue+Wed skipped, Mon active -> only Thu counts
    const s = computeStreak(['2026-05-28', '2026-05-25'], '2026-05-28');
    expect(s.currentStreak).toBe(1);
  });

  test('today not yet active but yesterday was -> still counts', () => {
    const s = computeStreak(['2026-05-30'], '2026-05-31');
    expect(s.currentStreak).toBe(1);
  });

  test('two consecutive inactive days including today -> streak 0', () => {
    // today 05-31 inactive, 05-30 inactive, last active 05-29
    const s = computeStreak(['2026-05-29'], '2026-05-31');
    expect(s.currentStreak).toBe(0);
  });

  test('longer forgiving run with one rest day in the middle', () => {
    // today, -1, -2(rest), -3, -4 active
    const s = computeStreak(
      ['2026-05-31', '2026-05-30', '2026-05-28', '2026-05-27'],
      '2026-05-31',
    );
    expect(s.currentStreak).toBe(4);
  });

  test('duplicates and out-of-window dates are handled', () => {
    const s = computeStreak(
      ['2026-05-31', '2026-05-31', '2026-01-01', '2026-06-15'],
      '2026-05-31',
    );
    // 06-15 is after today and ignored; 01-01 is old; today deduped
    expect(s.currentStreak).toBe(1);
    expect(s.totalDays).toBe(2); // 05-31 and 01-01
    expect(s.daysThisWeek).toBe(1);
  });

  test('future-dated activity cannot inflate a streak', () => {
    // Security property: a forged or client-clock date after today must grant
    // nothing. A single far-future date counts for neither streak nor totals.
    const s = computeStreak(['2099-01-01'], '2026-06-24');
    expect(s.currentStreak).toBe(0);
    expect(s.totalDays).toBe(0);
  });

  test('week window counts exactly the trailing 7 days', () => {
    // 7 days ago should fall outside the window
    const s = computeStreak(['2026-05-24', '2026-05-25'], '2026-05-31');
    // 05-24 is 7 days before 05-31 -> outside; 05-25 is 6 days before -> inside
    expect(s.daysThisWeek).toBe(1);
  });
});
