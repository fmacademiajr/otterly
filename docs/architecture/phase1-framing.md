# Phase 1 — Foundations: framing

`/office-hours` framing for the foundations phase. Grounded in PRD section 5.6 (Phase 1) and the decisions log D5, D8, D15, D21.

## Phase 1 deliverable (per PRD)
Supabase schema, auth, React Native scaffold, design system. 1 to 2 weeks at 10-15 hours per week.

## The job
Get from an empty repo to a buildable Expo app that can authenticate a user, route them between an onboarding screen and a home screen, and read or write a single profile row in Supabase. No real product features yet. No Task Shrinker, no body-double, no paywall, no payments.

Foundations is plumbing. The wedge (body-doubling) does not show up until Phase 3.

## What Phase 1 must establish to unblock everything after it

1. A monorepo layout that holds the mobile app, shared design system, shared types, and Supabase migrations. Phase 2-8 add new packages without re-architecting.

2. A Supabase project (gbrain is separate — see Block D) with auth enabled, RLS turned on by default, and the smallest possible schema: one `profiles` table keyed to `auth.users.id`.

3. An Expo app that boots, navigates between two screens, reads the current session, and renders one screen connected to Supabase.

4. A design system stub: color tokens, type scale, spacing scale, one Button component. Per playbook v3 Week 1 explicit ask.

5. The crisis-flow routing skeleton (per D5). `apps/mobile/src/crisis/` exists as a folder with a single hard-stop screen that lists hotline numbers. Real content awaits PH legal counsel review (O1).

## Three personas pass

- **Mika (27, BPO marketer, Manila, ADHD self-identified, Taglish-comfortable):** Foundations are invisible to her. She judges the app on whether the body-double works (Phase 3) and whether the copy speaks her language (filtered by `fernando-adhd-ph-filter`). Phase 1's only contribution to Mika: an onboarding that does not feel like a corporate form.

- **Jordan (34, Western dev, late-diagnosed):** Will notice if the navigation feels janky or if the auth flow is unclear. Foundations need to feel competent. Phase 1's contribution to Jordan: technically sound auth + nav.

- **Sarah (42, Sydney ops director, late-diagnosed):** Privacy and trust signals. RLS must be on. The privacy policy link must be reachable from onboarding even though the policy itself is a Phase 8 deliverable. Phase 1's contribution to Sarah: a visible "we will not look at your data without permission" thread.

## Non-goals

- Real product copy. Onboarding strings are placeholders. Real copy goes through `fernando-copy` and `fernando-adhd-ph-filter` later.
- Pretty design. Functional design tokens are enough. Visual polish is Phase 4.
- Push notifications. Phase 5.
- Payments. Phase 6.
- Analytics. Deferred per PRD section 5.4.
- Real crisis flow content. PH legal counsel must review first (O1).

## Risks

- **RLS misconfiguration leaks data.** Mitigation: `/cso security audit` gate before any commit lands the migrations. Human review required.
- **Monorepo structure locks in choices that hurt later.** Mitigation: keep apps and packages thin. Resist premature abstraction.
- **Bun workspaces vs pnpm vs turborepo:** Bun fits the gstack stack and the team's existing Bun install. Default to Bun workspaces. Switch only if a real pain shows up.
- **Supabase region.** Default US (per D22). LiveKit handles audio latency. Do not over-engineer regional setup for Phase 1.
- **Crisis flow placeholder ships too early.** Mitigation: the placeholder screen must say "Crisis routing under review" not list specific hotline numbers, until O1 closes.

## Success criteria for Phase 1

End of Phase 1, on Mac Mini:

```
cd ~/code/otterly
bun install
cd apps/mobile
bun start
# Scan QR with Expo Go on iPhone
# App boots, shows onboarding screen, lets user type name, advances to home screen
# Home screen reads profile row from Supabase, shows "Hi, <name>"
```

That is the deliverable. Nothing more for foundations.

## Methodology overlap rules applied

- This file: gstack `/office-hours` for product framing. Done.
- Next: superpowers `writing-plans` against this framing → `phase1-plan.md` in this directory.
- Implementation: superpowers `subagent-driven-development` for heavy chunks (auth wiring), mattpocock `/tdd` for smaller pieces (validators, single components).
- Migrations: Claude Code writes them via slash commands. `/cso` is the security gate before commit. Human approves.
- Daily: mattpocock `/git-guardrails-claude-code` should be active here, but the upstream skill was removed. Need an equivalent before Week 2.
- End of week: gstack `/retro` → `docs/retros/W1.md`.
