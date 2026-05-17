# Week 0 pipeline test — framing

Throwaway feature for methodology validation. Not real product scope.

## Feature
User can type their name on the onboarding screen.

## Why this feature for the test
Smallest possible vertical slice that touches input, state, persistence, and screen routing. Lets us exercise the full pipeline (gstack `/office-hours` for framing, superpowers `writing-plans` for the plan, `subagent-driven-development` or `/tdd` for execution, gstack `/review` for the staff-engineer pass, `/codex` for the cross-model second opinion, gstack `/qa` for the browser test) without producing code that has to ship.

## Office-hours framing (abbreviated, throwaway scope)

### The job
A first-time Otterly user arrives at the onboarding screen and needs to identify themselves so the app can address them by name in subsequent screens. Not a value-defining moment; a low-stakes courtesy.

### Demand reality
Skipped. Trivial feature with no demand question to test.

### Status quo
Other ADHD apps either skip name entry entirely (Apple ID auto-fills) or use it for a fake-personalization touch later. Otterly's wedge is body-doubling and task-shrinking, neither of which depends on the user's name. Name capture here is plumbing, not product.

### Desperate specificity
Single text input, label "What should we call you?", autofocus on mount, submit advances to next screen. Persist locally first (AsyncStorage), sync to Supabase later in the auth flow.

### Narrowest wedge
Local-only first. No Supabase write in this test pass.

### Observation
For real onboarding, watch a first-time user via TestFlight: do they hesitate at the input, do they type a nickname or real name, do they ever go back to edit. None of that observation matters for this throwaway.

### Future-fit
Whatever input component lands here gets reused in the Settings screen for editing the name later. Both screens share the same component contract.

## What is intentionally skipped
- Validation rules beyond non-empty (no length limits, no profanity filter, no Unicode normalization)
- Accessibility (real Phase 1 will use the design system's accessible input component)
- ADHD-PH copy filter on the label (real Phase 1 will pass copy through `fernando-adhd-ph-filter`)
- Crisis flow check (not relevant to a name input)

## Methodology overlap notes (per `~/code/otterly/CLAUDE.md`)
- `/office-hours` used here (framing) — this document.
- Not `superpowers brainstorming` — that overlaps with /office-hours and the routing rule says prefer gstack for product framing.
- Next: `writing-plans` from superpowers (NOT mattpocock `/to-prd` — routing rule).
- Then would normally be `subagent-driven-development` (heavy sprint) but for a one-input throwaway, `/tdd` from mattpocock is the lighter right pick.

## Status
This is the only framing artifact we will ever write for this throwaway feature. Real Phase 1 features get the full deep treatment.
