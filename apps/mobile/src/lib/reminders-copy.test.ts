import { describe, expect, test } from 'bun:test';
import { reminderBody } from './reminder-copy';

describe('reminderBody', () => {
  test('no activity yet gets the default line', () => {
    expect(reminderBody(0)).toBe("Open Otterly and start the task you've been avoiding.");
  });

  test('active days produce a streak-aware line', () => {
    expect(reminderBody(4)).toBe('You showed up 4 of 7 days this week. One small thing today counts too.');
  });

  test('clamps to the 0..7 window', () => {
    expect(reminderBody(9)).toBe('You showed up 7 of 7 days this week. One small thing today counts too.');
    expect(reminderBody(-1)).toBe("Open Otterly and start the task you've been avoiding.");
  });

  test('floors fractional inputs to lock the day-count boundary', () => {
    expect(reminderBody(0.9)).toBe("Open Otterly and start the task you've been avoiding.");
    expect(reminderBody(1.0)).toBe('You showed up 1 of 7 days this week. One small thing today counts too.');
  });
});
