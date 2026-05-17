# Week 0 pipeline test — plan

Plan artifact from superpowers `writing-plans` methodology, applied to the throwaway "name input" feature framed in `w0-pipeline-test-framing.md`.

## Goal
Produce a working name-input vertical slice that an automated test can drive end-to-end. No real UI rendering required for Week 0.

## Out of scope (deliberately)
- Real Expo screen (Phase 1 work)
- Network / Supabase sync (Phase 1 work)
- Design system integration (Phase 1 work)
- The actual onboarding flow placement (Phase 1 work)

## In scope
A single `NameInput` module exporting a pure function and a thin state holder, both written in TypeScript, both covered by tests.

## Surface

```
~/code/otterly/
  packages/
    onboarding/
      src/
        nameInput.ts
      test/
        nameInput.test.ts
      package.json
      tsconfig.json
```

## Contract

```ts
// nameInput.ts
export type NameInputState = {
  value: string;
  isValid: boolean;
  error: string | null;
};

export const initialNameInputState: NameInputState = {
  value: '',
  isValid: false,
  error: null,
};

export function setName(state: NameInputState, raw: string): NameInputState;
```

### setName behavior
- Trim leading/trailing whitespace
- Reject empty after trim → `isValid=false, error='Please tell me what to call you.'`
- Accept 1-50 chars → `isValid=true, error=null`
- Reject 51+ chars → `isValid=false, error='Keep it under 50 characters.'`

## Test cases
1. Empty string → invalid, specific error
2. Whitespace-only → invalid, specific error
3. Single char `"a"` → valid
4. Normal `"Fernando"` → valid, trimmed
5. Padded `"  Fernando  "` → valid, trimmed value is `"Fernando"`
6. 50-char string → valid (boundary)
7. 51-char string → invalid (boundary), specific error

## Pipeline checkpoints
- After write: `/tdd` flow run via mattpocock skill (per routing — small fix, not a sprint, so mattpocock not superpowers subagent-driven-development).
- After tests pass: `/review` via gstack for a staff-engineer pass.
- After review: `/codex` via gstack for a cross-model second opinion.
- `/qa` is skipped — no UI, no browser to test against. Playbook expects this.

## Effort
~15 minutes if a developer was building this. ~5 minutes if an agent runs the slash commands. For Week 0, the framing and plan artifacts (this file + the framing file) are themselves the deliverable — actually building the code is deferred to Phase 1.

## Pipeline test outcome
What this validates:
- `~/.claude/skills/office-hours/` is installed and readable (framing artifact references its methodology)
- `~/code/otterly/docs/architecture/` exists and accepts new docs
- Routing rules from `~/code/otterly/CLAUDE.md` are coherent (we picked the right skill at each step per the rules)
- The methodology overlap matrix in `tinystep-decisions-log.md` D16 holds — gstack and superpowers each play their stated role

What this does NOT validate (deferred to Phase 1 Week 1):
- Full execution via `/tdd` or `subagent-driven-development`
- `/review` and `/codex` on actual code
- `/qa` (will run when there is a real UI to test)
