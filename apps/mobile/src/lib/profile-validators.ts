// Pure validators with no react-native or Supabase imports.
// Lives in its own file so unit tests (bun test) can import without
// pulling in react-native's Flow-typed entrypoint.

export function validateDisplayName(
  raw: string,
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  // Count Unicode code points, not UTF-16 code units, so this agrees with the
  // DB CHECK on profiles.display_name (char_length, which counts code points).
  // Names with emoji or surrogate pairs would otherwise fail the DB insert.
  const codePoints = [...trimmed].length;
  if (codePoints === 0) {
    return { ok: false, error: 'Please tell me what to call you.' };
  }
  if (codePoints > 50) {
    return { ok: false, error: 'Keep it under 50 characters.' };
  }
  return { ok: true, value: trimmed };
}
