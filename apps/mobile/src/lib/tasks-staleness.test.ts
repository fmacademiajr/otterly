import { describe, expect, test } from 'bun:test';
import { isStaleCompleted } from './task-staleness';

describe('isStaleCompleted', () => {
  test('null completedAt is never stale', () => {
    expect(isStaleCompleted(null, new Date('2026-06-12T10:00:00'))).toBe(false);
  });

  test('completed today (local) is not stale', () => {
    expect(
      isStaleCompleted('2026-06-12T01:00:00', new Date('2026-06-12T23:00:00')),
    ).toBe(false);
  });

  test('completed yesterday is stale', () => {
    expect(
      isStaleCompleted('2026-06-11T23:59:00', new Date('2026-06-12T00:01:00')),
    ).toBe(true);
  });
});
