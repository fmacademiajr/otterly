// Pure validators with no react-native or Supabase imports.
// Lives in its own file so unit tests (bun test) can import without
// pulling in react-native's Flow-typed entrypoint.

export function validateDisplayName(
  raw: string,
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: 'Please tell me what to call you.' };
  }
  if (trimmed.length > 50) {
    return { ok: false, error: 'Keep it under 50 characters.' };
  }
  return { ok: true, value: trimmed };
}
