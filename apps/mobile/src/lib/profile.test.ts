import { describe, expect, test } from 'bun:test';
import { validateDisplayName } from './profile-validators';

// validateDisplayName mirrors the SQL CHECK constraint on profiles.display_name.
// Test cases match the contract listed in docs/architecture/w0-pipeline-test-plan.md
// plus a few SQL-edge cases caught during the /cso audit.

describe('validateDisplayName', () => {
  test('rejects empty string', () => {
    const r = validateDisplayName('');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/tell me/i);
  });

  test('rejects whitespace-only string', () => {
    const r = validateDisplayName('   ');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/tell me/i);
  });

  test('rejects single-tab string', () => {
    const r = validateDisplayName('\t');
    expect(r.ok).toBe(false);
  });

  test('accepts single-char name', () => {
    const r = validateDisplayName('a');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe('a');
  });

  test('accepts normal name', () => {
    const r = validateDisplayName('Fernando');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe('Fernando');
  });

  test('trims surrounding whitespace', () => {
    const r = validateDisplayName('  Fernando  ');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe('Fernando');
  });

  test('preserves internal whitespace', () => {
    const r = validateDisplayName('Fernando Academia');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe('Fernando Academia');
  });

  test('accepts 50-char string (boundary)', () => {
    const fifty = 'a'.repeat(50);
    const r = validateDisplayName(fifty);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe(fifty);
  });

  test('rejects 51-char string (boundary)', () => {
    const fiftyOne = 'a'.repeat(51);
    const r = validateDisplayName(fiftyOne);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/50 characters/i);
  });

  test('accepts non-ASCII names (Tagalog, Cyrillic, emoji)', () => {
    // Multilingual names. Otterly is Philippines-first; Tagalog and Filipino
    // characters must round-trip. Apostrophes and accents too.
    expect(validateDisplayName('María').ok).toBe(true);
    expect(validateDisplayName('Jasmín').ok).toBe(true);
    expect(validateDisplayName('Bea Alonzo').ok).toBe(true);
    expect(validateDisplayName("O'Brien").ok).toBe(true);
  });

  test('trims then measures length (50 chars after trim is ok)', () => {
    const padded = '  ' + 'a'.repeat(50) + '  ';
    const r = validateDisplayName(padded);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.length).toBe(50);
  });

  test('counts code points, not UTF-16 units (matches DB char_length)', () => {
    // Each emoji is one code point but two UTF-16 code units (a surrogate
    // pair). The DB CHECK uses char_length (code points), so 50 emoji must
    // be accepted even though String.length reports 100.
    const fiftyEmoji = '😀'.repeat(50);
    expect([...fiftyEmoji].length).toBe(50);
    expect(fiftyEmoji.length).toBe(100);
    const ok = validateDisplayName(fiftyEmoji);
    expect(ok.ok).toBe(true);

    // 51 code points must be rejected, mirroring the DB.
    const fiftyOneEmoji = '😀'.repeat(51);
    const tooLong = validateDisplayName(fiftyOneEmoji);
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.error).toMatch(/50 characters/i);
  });
});
