# TinyStep Decisions Log

**Purpose:** Single source of truth for every product, pricing, and stack decision made between you and Claude during the May 2026 planning sessions.

**Status:** All 17 open questions resolved. Plus seven cross-cutting operational action items (O1 through O7) flagged for follow-through.

**Companion documents:**
- `tinystep-prd.md` is the consolidated final product requirements document
- `tinystep-stack.md` is the final AI execution stack and install plan

---

## Product decisions (PRD)

### D1. Body-double v1 default
**Decision:** AI-only body-double first. Silent group rooms and human-matched rooms follow in v1.1 and v2.
**Rationale:** Differentiation matters more than infra cost at launch. AI-only is the wedge against Focusmate. Group rooms become cheaper to add once the core flow is proven.
**Affects:** PRD Section 5.1, build Phase 3.

### D2. Voice-first onboarding
**Decision:** No. Text input default for day 0. Voice as upgrade after first task shrink.
**Rationale:** Voice on day 0 requires microphone permission grant, which is a friction wall. Many ADHD users abandon at permission prompts. Text-first ships faster and converts higher.
**Affects:** PRD Section 5.1.

### D3. Philippine pricing floor
**Decision:** 149 PHP per month for Plus tier.
**Rationale:** Mid-range signals value without choking conversion. 99 PHP risks "cheap and disposable" perception. 199 PHP exceeds the casual-impulse threshold for Filipino tech workers.
**Affects:** PRD Section 8.1.

### D4. Annual discount depth
**Decision:** 40 percent annual discount. Annual Plus priced at 49.99 USD / 1,049 PHP. NOT 50 percent.
**Rationale:** At 50 percent discount stacked with Apple or Play Store fees, AI costs of ~24 USD per paid user per year, and any meaningful affiliate program, Year 1 margin goes negative. At 40 percent discount Year 1 margin is +14.49 USD per direct subscriber and remains positive even with a 30 percent Year 1 affiliate commission. Lifetime margin under 70 percent retention is 48.25 USD per direct customer at 40 percent off, versus 25.45 USD at 50 percent off. RevenueCat 2025 data shows 30 to 40 percent discounts win 59 percent of mobile subscribers.
**Corollary decisions:**
- Annual list price: 49.99 USD / 1,049 PHP (clean, 40.4 percent and 41.3 percent effective discounts)
- Affiliate program: 30 percent commission on Year 1 only, 0 percent on renewals. Industry SaaS standard.
- User-to-user referrals: 1 month free both sides (per PRD Section 9.6). Bounded cost.
- No founder lifetime tier. AI costs of ~24 USD per year per user make any user retained over 2.5 years a net loss on lifetime pricing.
**Affects:** PRD Sections 8.1, 8.2, 8.3, 8.5, 8.6, 9.6.

### D5. Mental health crisis flow
**Decision:** Hard-stop on any concerning user message, route to crisis hotlines (NCMH 1553 in PH, 988 in US, Samaritans 116 123 in UK). Revisit only after PH legal counsel review (action item O1).
**Rationale:** Soft-route patterns carry real liability for a solo founder with no medical advisor on staff. Hard-stop is the safer default.
**Affects:** PRD Sections 5.1, 10 risk register.

### D6. B2B2C entry timing
**Decision:** Hold until v3 (month 10+). No clinic pilots in v1 or v2.
**Rationale:** Clinic sales cycles run 6 to 12 months. Solo founder cannot survive the distraction during consumer launch.
**Affects:** PRD Section 7 v3 scope.

### D7. Self-host vs Supabase cutover threshold (TinyStep production data)
**Decision:** Migrate hot production data from Supabase to Hostinger VPS Postgres when reaching 50,000 MAU OR 500 USD per month Supabase bill, whichever first.
**Rationale:** Supabase free tier covers early scale. Migration is non-trivial. The threshold ensures you migrate before the bill becomes painful but not before product-market fit.
**Affects:** PRD Section 5.4, ops planning month 6+.

### D8. Data privacy stance
**Decision:** Plaintext storage with strong Supabase RLS in v1. Zero-knowledge end-to-end deferred to v3 if it becomes a market differentiator.
**Rationale:** Zero-knowledge encryption prevents personalization, analytics, and ML training. v1 needs all three to iterate fast.
**Affects:** PRD Sections 5.5, 10.

### D9. AI body-double persona structure
**Decision:** Single neutral assistant persona in v1. Selectable personas in v2.
**Rationale:** Personas multiply prompt engineering work and split user attention. Ship one solid persona first, gather engagement data, then offer choice.
**Affects:** PRD Sections 5.1, 6 v2 scope.

### D10. App naming for stores
**Decision:** Test both "TinyStep: ADHD focus and tasks" and "TinyStep: Focus and Body Double" via ASO tool pre-launch. Lean toward the ADHD keyword variant.
**Rationale:** ADHD keyword targeting drives organic discovery. ASO data resolves the question better than a priori judgment.
**Affects:** PRD Section 9.2, Phase 8 launch prep.

### D11. Open-source the body-double agent code
**Decision:** Not before launch. Reconsider at month 4 if open-sourcing becomes a recruiting or credibility lever.
**Rationale:** Pre-launch, every hour matters. Maintaining a public OSS repo has overhead.
**Affects:** Post-launch ops.

### D12. TestFlight beta size
**Decision:** 200 testers, not 1,000.
**Rationale:** Larger beta produces more data but more support load. As a solo founder, 200 is manageable.
**Affects:** PRD Section 11, Phase 7 plan.

---

## Stack decisions

### D13. gstack prefix
**Decision:** Default unprefixed (`/review`, `/qa`, `/ship`). Switch to `/gstack-` only if a future skill pack collides.
**Rationale:** Faster typing. No current conflicts.
**Affects:** Stack install steps.

### D14. fernando-brain migration to gbrain
**Decision:** Parallel for at least three months. Decide on migration or consolidation based on real usage by August 2026.
**Rationale:** fernando-brain has accumulated Globe, MetaMask, client, MarTech domain, and personal context. gbrain is a different schema and engine. Forcing migration before lived experience with gbrain risks losing context.
**Affects:** Stack Layer 1 and Layer 3.

### D15. Project brain storage engine
**Decision:** Supabase Pro (25 USD per month) for the TinyStep gbrain project brain.
**Rationale:** You switch between Mac Mini and MacBook often. PGLite is single-machine only. Supabase is the only path that gives both Macs the same project brain.
**Affects:** Stack Layer 3, install steps.

### D16. Deep-read decision for superpowers and mattpocock/skills
**Decision:** Yes, deep-read both. Neither is prioritized. They serve different jobs and are used together with the methodology overlap matrix in `tinystep-stack.md`.
**Sub-fact:** Matt Pocock is NOT from Anthropic. He is a TypeScript educator (Total TypeScript), former Vercel developer advocate, former Stately engineer. His skills repo became the reference implementation for Anthropic's SKILL.md open standard but Pocock himself is independent. Sources: byteiota.com, explainx.ai, implicator.ai, May 2026.
**Rationale:** superpowers handles heavy autonomous coding sprints. mattpocock provides tactical surgical skills. They have opposing philosophies (heavy vs light) but complement when configured correctly with overlapping skills disabled.
**Affects:** Stack Layers 4 and 5, methodology overlap matrix.

### D17. Recheck the PRD against the corrected toolchain
**Decision:** Done. Total build estimate revised from 12 to 16 weeks down to 11 to 14 weeks reflecting gstack and superpowers tooling savings (Phases 1, 4, 7 each lose roughly half a week).
**Rationale:** gstack provides scaffolding, QA, CI, release notes, and security audit harnesses that v1.0 PRD assumed Fernando would build. Superpowers provides TDD enforcement and subagent-driven-development.
**Affects:** PRD Section 5.6.

---

## Architecture decisions (added May 16, 2026)

### D18. Workflow assumption: vibe coding via Claude Code
**Decision:** Fernando works almost entirely through Claude Code slash commands (`/office-hours`, `/plan`, `/ship`). He rarely edits code character by character.
**Rationale:** This came up explicitly in the architecture conversation. It changes which dev environment makes sense. Keystroke latency stops mattering when the AI does the typing. Persistent project context across sessions matters more than local file editing speed.
**Affects:** Choice of dev environment (D19), what to install locally vs in the cloud, what cost trade-offs to accept.

### D19. Primary dev environment: GitHub Codespaces, Macs as full mirrors
**Decision:** GitHub Codespaces is the primary TinyStep workstation. Mac Mini and MacBook are full git clones, equivalent secondary workstations. iPhone via Telegram (Hermes) for marketing tasks only.
**Rationale:** Fernando works remote very often (coffee shops, client sites, travel across PHT, AEST, AEDT, CET). He wants devices to be "genuinely interchangeable." Cloud Codespace as source of truth means TinyStep code never depends on which device is open. Trade-off accepted: ~$50-90/month added cost (GitHub Pro $4 + Codespace usage $10-15 + Anthropic API tokens for Codespace work $30-60 since Max 20x does not cover API calls from inside Codespaces).
**Corollary:** Three GitHub repos required: `fernando-academia/tinystep`, `fernando-academia/skills-fernando`, `fernando-academia/dotfiles-claude`.
**Corollary:** Project-scoped CLAUDE.md in each project prevents skills leaking between TinyStep and Globe/MetaMask/client work on shared MacBook.
**Affects:** Stack (now uses Codespaces), Playbook v2 (rewritten), cost model.

### D20. iOS builds via EAS Build, not Codespace
**Decision:** Production iOS builds happen via Expo Application Services (EAS) Build, NOT via local Mac or Codespace.
**Rationale:** Codespaces cannot build iOS (no Xcode). EAS Build costs $0 free tier, $19/month Hobbyist if needed, $99/month Production if scaling. Decouples iOS builds from "where Fernando is sitting." Works with vibe coding workflow.
**Affects:** PRD Section 5.4, build pipeline.

### D21. Cloud stack: Supabase + Expo + LiveKit + APIs (minimal)
**Decision:** Final production stack is Supabase Pro as the backend (Postgres + Auth + Storage + Realtime + Edge Functions), Expo + EAS for mobile build and OTA, LiveKit Cloud for body-double rooms, Anthropic and Gemini APIs for AI inference, RevenueCat for subscription management, Xendit for PH direct payments. NO Firebase. NO GCP services in year 1. NO Sentry on day 1 (defer to month 2-3 if needed). NO Cloud Run (Supabase Edge Functions cover all server-side needs).
**Rationale:** Three rounds of conversation initially overcomplicated this. The minimal stack has six paid relationships, three free services, and one existing VPS. Supabase covers many jobs that would otherwise require separate Firebase, GCP, and analytics vendors. The complexity tax of adding Firebase or GCP service accounts is not justified for solo founder at MVP scale. If Supabase outgrows itself, D7 already governs the migration path (self-host on VPS at 50K MAU or $500/month bill).
**Cost projection:** Year 1 ~$200-275/month (mostly LiveKit, AI APIs, Xendit fees). Year 2 ~$1,400-2,100/month (AI inference dominates). Year 3 ~$2,500-4,500/month, with Supabase migration to self-hosted saving $400-600/month.
**Affects:** PRD Section 5.4 (replaces v1.1 tech stack), Stack v2.2 (now needs revision), cost model in PRD Section 8.

### D22. Production region: US-default with LiveKit handling latency for PH
**Decision:** Supabase, Cloud Run (if added later), and Anthropic API stay in default US regions. LiveKit Cloud handles regional audio routing via its global PoPs (Singapore PoP serves PH users at ~50ms latency).
**Rationale:** Fernando initially said "US is fine, users will not notice latency." That is true for API calls and marketing site, false for real-time body-double audio. LiveKit Cloud's automatic edge routing solves the audio latency problem without requiring Fernando to deploy his backend in Singapore (which would add 10-15% premium and complicate Supabase region choice).
**Affects:** PRD Section 5.4, LiveKit configuration in Phase 3.

---

## Build-phase decisions (added May 31, 2026)

### D23. Home shows one active task, no task list in v1
**Decision:** Home surfaces only the single most recent task (`getLatestTask`). No backlog or history list of past/unfinished tasks in v1. The data model already stores every task as its own row, so this is a presentation choice, not a storage limit.
**Rationale:** "One thing at a time" is the core ADHD promise. A visible backlog of unfinished tasks is exactly the overwhelm the product fights, so a list view would work against the wedge. The PRD assumes multiple shrinks per day (5/day free tier), which the data model supports; the sense of cross-day accomplishment is carried by the streak system (`daily_activity`), not by a task archive. Surfacing only the active task keeps Home calm.
**Deviation noted:** Shrinking a new task while an old one is unfinished makes the old one drop off Home silently. Accepted for v1. Revisit a lightweight "recent tasks" view post-wedge if users ask for it.
**Affects:** `app/(tabs)/index.tsx` (Home), `getLatestTask` in `src/lib/tasks.ts`.
**Status:** Decided by Claude during the build per handoff autonomous mode; flag for Fernando to override if he wants a history view sooner.

---

## Cross-cutting open action items

These came up across the conversation but were not formal questions. Logging here so they do not get lost.

### O1. PH legal counsel for crisis flow review (D5 dependency)
**Status:** Open. Action item.
**Next step:** Identify a PH lawyer with health-tech or wellness-app experience. Quote for a one-hour scope review of the crisis flow design before Phase 1 builds the `apps/mobile/src/crisis/` module.

### O2. Apple Small Business Program enrollment
**Status:** Open. Action item.
**Next step:** Enroll once you have an Apple Developer account. The 15 percent fee instead of 30 percent is critical to the unit economics in D4. Without enrollment, Year 1 margin per direct subscriber drops from +14.49 USD to +7.50 USD. Source: developer.apple.com/app-store/small-business-program.

### O3. Supabase Pro project naming and access management
**Status:** Open. Action item during install weekend.
**Next step:** Decide whether the gbrain Supabase project lives under a personal account or a TinyStep-dedicated account. Recommendation: dedicated TinyStep account for clean separation.

### O4. Matt Pocock "Claude Code for Real Engineers" cohort
**Status:** Open. Optional purchase.
**Cost:** 795 USD, two weeks, AI Hero platform.
**Recommendation:** Defer until after launch. Self-teach during the build.

### O5. Helicone OSS deployment on Hostinger VPS
**Status:** Open. Planned but not formally decided.
**Next step:** Deploy Helicone OSS in Docker alongside fernando-brain on the existing VPS. Route all Claude API traffic through it for cost and latency observability.

### O6. Customer.io account
**Status:** Open. Required for Phase 5.
**Cost:** ~25 USD per month starter.
**Next step:** Provision during Phase 5 build week.

### O7. Linear or alternative issue tracker
**Status:** Open. Implied by gstack `/sync-gbrain` and mattpocock `/to-issues` skills.
**Recommendation:** Linear free tier. Integrates with GitHub Actions and Claude Code's official MCP.

### O8. GitHub Pro account upgrade (D19 dependency)
**Status:** Open. Action item before Week 0 setup weekend.
**Cost:** $4/month.
**Next step:** Upgrade your GitHub account from Free to Pro at github.com/account/billing. Required for Codespaces with 4-core machine and 180 core-hours/month included.

### O9. Three GitHub repos to create (D19 dependency)
**Status:** Open. Action item Saturday morning of Week 0.
**Next step:** Create at github.com/new with these exact names, all private:
1. `fernando-academia/tinystep`
2. `fernando-academia/skills-fernando` (move the 4 marketing skills here)
3. `fernando-academia/dotfiles-claude` (global CLAUDE.md, MCP configs)

### O10. Expo + EAS account (D20 dependency)
**Status:** Open. Action item before Phase 7 (TestFlight builds, ~Week 13).
**Cost:** Free tier sufficient until Production builds; $19/month Hobbyist if needed.
**Next step:** Sign up at expo.dev with the same email as your Apple Developer account.

### O11. Codespace secrets configuration (D19, D21 dependencies)
**Status:** Open. Action item during Week 0 setup weekend.
**Next step:** In GitHub Settings → Codespaces → Secrets, add:
- `ANTHROPIC_API_KEY` (separate from Max 20x subscription)
- `GEMINI_API_KEY`
- `SUPABASE_GBRAIN_URL` and `SUPABASE_GBRAIN_SERVICE_KEY`
- `SUPABASE_TINYSTEP_URL` and `SUPABASE_TINYSTEP_SERVICE_KEY` (when provisioned)
- `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`
- `REVENUECAT_API_KEY` (when provisioned)
- `XENDIT_API_KEY` (when provisioned)

---

## Document version control

| Doc | Status | Notes |
|---|---|---|
| `tinystep-prd.md` | Authoritative for Sections 1-3, 6-13. Section 5.4 superseded by D21 below. | |
| `tinystep-playbook-v2.md` | Authoritative for execution sequence | Replaces v1 playbook |
| `tinystep-stack.md` | Largely superseded by D19, D21 (Codespace + minimal stack) | Sections on gstack/gbrain/superpowers methodology still apply |
| `tinystep-decisions-log.md` | Authoritative for all D1-D23 + O1-O11 | This file |

All earlier interim files are superseded.

---

## What to do next

All 22 decisions are locked. Next steps are operational:

1. Block calendar Saturday-Sunday this weekend for Week 0 setup (~6-7 hours per playbook v2)
2. Upgrade GitHub to Pro ($4/month, O8)
3. Create the three GitHub repos (O9)
4. Provision Supabase Pro account under TinyStep-dedicated email (O3)
5. Get PH lawyer scoped for crisis flow review (O1)
6. Enroll Apple Developer Program + Small Business Program (O2)
7. Follow playbook v2 starting Saturday morning
