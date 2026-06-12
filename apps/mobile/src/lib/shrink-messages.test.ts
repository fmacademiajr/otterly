import { describe, expect, test } from 'bun:test';
import { SHRINK_BUSY_MESSAGE, SHRINK_TIMEOUT_MESSAGE, SHRINK_TIMEOUT_MS, withTimeout } from './shrink';

describe('shrink user messages', () => {
  test('messages are human, not technical', () => {
    expect(SHRINK_BUSY_MESSAGE).not.toMatch(/edge function|non-2xx|shrink-task/i);
    expect(SHRINK_TIMEOUT_MESSAGE).not.toMatch(/edge function|non-2xx|shrink-task/i);
  });

  test('timeout constant is 20s', () => {
    expect(SHRINK_TIMEOUT_MS).toBe(20_000);
  });
});

describe('withTimeout', () => {
  test('resolves when the promise wins', async () => {
    const result = await withTimeout(Promise.resolve('ok'), 1000, 'late');
    expect(result).toBe('ok');
  });

  test('rejects with the timeout message when the timer wins', async () => {
    const slow = new Promise<string>((resolve) => setTimeout(() => resolve('slow'), 200));
    await expect(withTimeout(slow, 10, 'late')).rejects.toThrow('late');
  });
});
