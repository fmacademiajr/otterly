# TinyStep Product Requirements Document

**Version:** Final consolidated, May 2026
**Prepared for:** Fernando Academia Jr., Solo Founder, Manila
**Status:** Build-ready. All 17 open questions resolved. See `tinystep-decisions-log.md` for decision rationale.

---

## 1. Executive Summary

TinyStep is a mobile app for adults with ADHD that fuses two proven mechanics. The first is task-shrinking, where AI breaks paralyzing tasks into micro-steps such as "stand up and walk to the sink." The second is body-doubling, where users co-work with real or AI-simulated partners. Goblin Tools proved task-shrinking has viral pull. Focusmate proved body-doubling has paying demand. Neither product ships both in one mobile-first package optimized for the ADHD nervous system. That is the wedge.

Global adult ADHD prevalence sits at 3.1 percent for persistent cases and 6.76 percent for symptomatic cases, translating to roughly 140 to 366 million affected adults (Song et al., Journal of Global Health, 2021). Filipino adults are largely undiagnosed because the country has only 0.46 psychiatrists per 100,000 people (WHO via Maria is Quixotic, 2024). The ADHD Society of the Philippines has 38,991 Facebook followers, and a self-identification wave is growing through Filipino TikTok and Reddit. Mental wellness apps reached 6.28 billion USD in 2024 and are forecast to hit 22.51 billion USD by 2033 at 15.24 percent CAGR (SkyQuest, 2025).

The monetization model is freemium subscription with affiliate cap and user referral viral loop. PH pricing: 149 PHP monthly, 1,049 PHP annual. Global pricing: 6.99 USD monthly, 49.99 USD annual at 40 percent off. Sensor Tower lists Finch at roughly 2 million USD monthly revenue and 6.2 million active users in Q4 2024, which validates that a charming, low-pressure mental wellness app can scale to category-leading revenue without clinical claims.

Build effort for v1 is estimated at 11 to 14 weeks for a solo founder using React Native, Supabase, LiveKit Cloud, Claude Haiku 4.5 plus Gemini 2.5 Flash for AI task breakdown, and a layered AI dev stack of Claude Code on Max 20x plus garrytan/gstack plus obra/superpowers plus selective mattpocock/skills. Realistic ARR ceiling for a well-executed solo founder app in this category is 1 to 3 million USD by year three, with a more conservative base case of 250,000 to 600,000 USD.

---

## 2. Market Sizing and Validation

### 2.1 ADHD Prevalence

The most-cited global meta-analysis estimates persistent adult ADHD at 2.58 percent and symptomatic adult ADHD at 6.76 percent of the global adult population (Song et al., 2021, PMC7916320). An umbrella review by Ayano et al. (2023) pooled the rate at 3.1 percent of adults. The US CDC reported 6.0 percent of US adults hold a current ADHD diagnosis based on 2023 data (Staley et al., MMWR, 2024). Over half of those diagnoses occurred in adulthood, which signals a large late-diagnosed cohort.

In the Philippines, the ADHD Society of the Philippines and Presidential Proclamation No. 472 cite 3 to 5 percent prevalence in children ages 0 to 14. No nationally representative adult ADHD prevalence study exists. The Philippine Council for Health Research and Development has an ongoing NSMHW survey collaborating with the Harvard WMH Initiative, but adult numbers are not yet published.

Diagnosis access is the binding constraint. WHO data indicate 0.46 psychiatrists per 100,000 Filipinos. Specialized ADHD services concentrate in Metro Manila private clinics. This forces most Filipino adults with ADHD symptoms into self-identification through social media and community groups.

### 2.2 Self-Identification and Community Signals

The ADHD Society of the Philippines operates a Facebook page with 38,991 followers and a community group of similar size. ADHDSP held METAMORPHOSIS, the first national adult ADHD conference, in October 2022, signaling a demand inflection. A press release from the Philippine Information Agency cited that 80 percent of Filipino adolescents and 60 percent of Filipino adults reported experiencing ADHD-like symptoms, which should be read as community-reported and not clinical prevalence.

On Reddit, r/ADHD has over 2 million members and produces frequent threads on task paralysis, body-doubling, and Goblin Tools. Focusmate routinely surfaces in r/ADHD as one of the most recommended paid tools.

### 2.3 TAM, SAM, SOM

All numbers below are AI-derived estimates built from cited prevalence rates and pricing assumptions. They are not market research from a paid firm.

**TAM:** 366 million symptomatic adults globally (Song et al., 2021). At a blended 50 USD ARPU per paying user per year, TAM revenue ceiling is roughly 18 billion USD.

**SAM (English-speaking + PH, smartphone-using, willing to pay for self-help):**
- US adults with ADHD: ~15.5 million (CDC, 2024)
- UK, Australia, Canada adults: ~6 million combined
- Philippines adults with symptomatic ADHD: ~3.5 million
- Combined SAM: roughly 25 million addressable adults
- At 30 USD blended ARPU: SAM = 750 million USD per year

**SOM (Year 3 realistic):** 0.2 to 0.5 percent of SAM converted to paid. That is 50,000 to 125,000 paying subscribers. At a blended 35 USD ARPU, year-3 ARR lands at 1.75 to 4.4 million USD.

### 2.4 Cultural Considerations for Philippines

Mental health stigma remains real, especially among older family members. Many Filipinos prefer "productivity" and "self-help" framing over clinical "mental health" framing. Family dynamics matter because Filipino adults often live with parents into their late 20s or 30s, which creates body-doubling opportunity and privacy risk.

Work culture in BPO and tech rewards multitasking and burns out ADHD workers. Filipino tech and creative workers gravitate to TikTok and Reddit for self-diagnosis and coping. GCash dominates payments with 94 million users and 89 percent mobile wallet market share (Statista, 2024). Subscription fatigue is high among Filipino consumers, which favors annual prepay and one-time IAP options.

---

## 3. Competitive Landscape

### 3.1 Finch

Sensor Tower's app overview lists Finch at approximately 2 million USD monthly App Store revenue in the US with 400,000 monthly downloads and 6.2 million active users as of Q4 2024. These are Sensor Tower public estimates and not confirmed financials. Finch is a self-care pet app that gamifies mood tracking, breathing, and journaling. It works because it makes self-care feel like caring for a Tamagotchi, which routes around the ADHD reward-deficit. It does not do task-shrinking or body-doubling. Defensibility for TinyStep is to take Finch's tone and apply it to executive function.

### 3.2 Focusmate

Focusmate offers a free tier of 3 sessions per week and a paid tier at 6.99 USD per month (annual) or 10.99 USD per month (Focusmate.com, 2026). It uses scheduled 25, 50, or 75-minute video sessions with one stranger. Camera-on is required, which excludes camera-shy users. Sessions are scheduled, not instant. This is the wedge for TinyStep on body-doubling.

### 3.3 Goblin Tools

Goblin Tools is a free website plus a one-time-purchase mobile app at roughly 0.99 to 1.99 USD (Apple App Store, 2026). Magic ToDo is the flagship. It has no body-doubling, no scheduling, no streaks, no personalization, and no learning. Goblin Tools is the proof of concept that task-shrinking has demand. The gap is that it is a utility, not a system.

### 3.4 Inflow, Numo, Shimmer, Routinery, Habitica, Tiimo, Structured

| App | Pricing | Focus | Gap |
|---|---|---|---|
| Inflow | 22.49 to 47.99 USD per month | CBT-based ADHD education, coworking rooms | Expensive, education-heavy |
| Numo | 15.99 USD per month, ~200 USD per year | Gamified planner, community | Wide but shallow, no body-doubling |
| Shimmer | Per coaching plan, FSA/HSA eligible | One-on-one ADHD coaching | High-cost, human-coach-gated |
| Routinery | Freemium with paid premium | Routine timers with pictograms | Routines, not task-shrinking |
| Habitica | Freemium with subscription | RPG-style habits | Setup-heavy |
| Tiimo | ~10 USD per month | Visual schedules for ADHD and autism | Calendar-first, not initiation-first |
| Structured | Freemium with Pro | Daily planner with AI | Not built for ADHD specifically |

Inflow reports about 16,000 paying users (per its own App Store marketing copy, 2025). That is a useful ceiling reference for a single-language ADHD app at a high price point.

### 3.5 AI Friend and Coach Apps

Replika, Pi, and Character.AI prove that millions of users will form parasocial bonds with AI. AI Chatbot apps in 2024 produced 1.1 billion USD in IAP revenue (+200 percent YoY per Sensor Tower State of Mobile 2025). The risk is regulatory. The FDA held a Digital Health Advisory Committee in November 2025 specifically on Generative AI-Enabled Digital Mental Health Medical Devices (Sidley Austin, 2025). TinyStep should sit clearly in the wellness lane and avoid any therapeutic claims.

### 3.6 White Space and Defensible Wedge

The unmet need is an ADHD app that combines instant, no-schedule body-doubling with AI task-shrinking, designed for mobile-first users who do not want to set up a calendar or buy a webcam. The wedge for TinyStep:

1. Task-shrink to body-double pipeline. Shrink the task, then start a body-doubling room with one tap.
2. Always-on AI body-double as the default. A patient AI partner is available 24/7. Real-human rooms are an upgrade.
3. PH-first pricing and payments. GCash integration, Tagalog interface, regional ARPU.
4. Fernando's CRM expertise applied to ADHD retention. Lifecycle messaging tuned to dopamine cycles.

---

## 4. User Research and Personas

### 4.1 Persona A: Self-Identified Filipino Young Professional

Name: Mika, 27, Quezon City. Mid-level marketing coordinator at a BPO. Self-identified through TikTok, no formal diagnosis (cost is 8,000 to 25,000 PHP for assessment). Task paralysis, doom-scrolling, missed deadlines. Workarounds: Notion templates abandoned, Pomodoro apps, GCash for everything. Willingness to pay: 99 to 199 PHP per month. Channels: TikTok, Reddit, Facebook groups, Discord. Job to be done: Start the laundry, finish the deck, get through the morning routine without freezing.

### 4.2 Persona B: Diagnosed Western Adult

Name: Jordan, 34, Brooklyn or Manchester. Software developer or designer, remote. Diagnosed at 31, on stimulant medication. Medication wears off by 3 PM, hyperfocus on wrong tasks, household chores pile up. Workarounds: Focusmate weekly, Todoist, ADHD Twitter, therapy biweekly. Willingness to pay: 7 to 12 USD per month. Channels: Reddit r/ADHD, ADDitude Magazine, X, Substack. Job to be done: Bridge the medication gap, get evening chores done, replace willpower with structure.

### 4.3 Persona C: Late-Diagnosed Woman

Name: Sarah, 42, Sydney or Toronto. Operations manager and parent of two. Diagnosed at 40 after her child was diagnosed. Decision fatigue, RSD, dropped balls at home, masking burnout. Workarounds: Inflow inconsistently, ADHD coach occasionally, journaling, podcasts. Willingness to pay: 10 to 20 USD per month if it moves the needle. Channels: Instagram ADHD creators, Substack, ADDitude, private FB groups. Job to be done: Feel less like a failure, get the kids out the door, manage the mental load.

---

## 5. Product Requirements: V1 (MVP, Weeks 0 to 14)

### 5.1 Must-Have Features

**Task Shrinker.** User types or speaks a task. AI breaks it into 3 to 12 micro-steps with a difficulty slider (easy, medium, hard). Each step is tappable to mark done. Each step has a one-tap timer (5, 10, 25 minutes). One-tap re-shrink for any step that still feels too big.

**Body Double Room.** One-tap entry to a room. Three modes:
1. AI body-double (default, free): A patient AI character that greets the user, asks the goal, then sits quietly with optional check-ins every 10 minutes. **This is the v1 default per D1.**
2. Silent group room (free with cap): Audio off, video off, just a counter of "5 people focusing right now." Ships in v1.1.
3. One-on-one matched session (paid): Audio with optional video, 25 or 50 minutes, matched with another live user. Ships in v2.

**Voice Input.** Every text input field accepts speech. ADHD users struggle with typing. iOS uses on-device Speech framework. Android uses Google Speech-to-Text. Fallback to Whisper API only if local fails. **Text is the default for first interaction per D2. Voice as upgrade after first task shrink.**

**Streak and Reward System.** Daily streak for completing at least one micro-step. Weekly streak for at least three days of activity. No punitive streak loss. Streak freezes auto-applied on bad days.

**Onboarding.** 60 seconds max. Three screens:
1. Text input: "What's one thing you've been avoiding?"
2. Shrink that task in real time.
3. Optional name and notification time preference. Skip available.

**Notification Strategy.** Gentle, opt-in by default, time-bounded. Daily nudge at user-set time. Never more than 2 notifications per day unless the user opts into accountability mode. Copy uses warmth and never shame.

**Crisis flow.** Hard-stop on any concerning user message, route to crisis hotlines (NCMH 1553 in PH, 988 in US, Samaritans 116 123 in UK) per D5. Revisit pattern only after PH legal counsel review (action item O1).

**AI body-double persona.** Single neutral persona in v1 per D9. Selectable personas (gentle coach, snarky friend, drill sergeant) deferred to v2.

### 5.2 Nice-to-Have Features (Defer to v1.1 or v2)

Calendar sync, habit stacking, community feed, themes and customization, Apple Watch app.

### 5.3 AI Model Recommendation

Use a hybrid stack to control cost. Anthropic announced Claude Haiku 4.5 at 1.00 USD per million input tokens and 5.00 USD per million output tokens (Anthropic, October 2025). Google Gemini 2.5 Flash sits at roughly 0.30 USD input and 2.50 USD output per million tokens. OpenAI GPT-4o mini sits at 0.15 USD input and 0.60 USD output per million.

**Recommendation:**
- Default model: Gemini 2.5 Flash for task-shrinking. Cheap, fast, multilingual including Tagalog.
- Premium tier model: Claude Haiku 4.5 for deep-shrink feature and AI body-double conversation.
- On-device fallback: Apple Intelligence on iOS 18+ and Gemini Nano on Android 15+ for quick shrinks when network is poor.

**Cost per user analysis (estimated, not measured):**
- Average free user: 5 task shrinks per day, 200 tokens in, 400 tokens out = 0.0001 USD per shrink on Gemini Flash. Roughly 0.015 USD per month.
- Average paid user: 15 shrinks plus 30 minutes of AI body-double per day. Body-double conversation at ~30 turns per session, 50 tokens average = 0.05 USD per session. Monthly AI cost roughly 1.50 to 3.00 USD per paid user. Annualized: roughly 24 USD per paid user per year (used in unit economics).

### 5.4 Tech Stack (Final per D21, May 16, 2026)

**Minimal production stack.** Six paid relationships, three free services, one existing VPS, plus optional GitHub Codespaces.

| Layer | Choice | Reason |
|---|---|---|
| Mobile framework | React Native + Expo | One codebase, iOS and Android parity, hot reload |
| App builds and distribution | Expo Application Services (EAS) | Builds iOS and Android from one config, handles certs and Play signing. Free tier first, $19/month Hobbyist if needed (D20) |
| Auth | Supabase Auth | Bundled with Supabase Pro, identical SDK iOS and Android, supports email + Apple + Google + phone |
| Database | Supabase Pro Postgres | $25/month, RLS, instant API, real Postgres |
| Realtime presence and sync | Supabase Realtime | Bundled, free up to 200 concurrent connections |
| Object storage | Supabase Storage | Bundled, $0.021/GB/month, no need for Cloud Storage |
| Server functions (webhooks, AI orchestration) | Supabase Edge Functions | Bundled, Deno-based, deploys with one command. NO Cloud Run needed in year 1. |
| Self-hosted migration target | Postgres on Hostinger VPS | Migrate at 50K MAU or $500/month Supabase bill, whichever first (D7) |
| Body-double rooms | LiveKit Cloud | $50/month base + audio minutes. Global PoPs handle PH latency automatically (~50ms via Singapore PoP per D22) |
| AI inference (task shrinking, default) | Gemini 2.5 Flash | $0.30/M input, $2.50/M output. Multilingual including Tagalog. |
| AI inference (deep shrink + body-double) | Claude Haiku 4.5 | $1/M input, $5/M output. Premium tier. |
| On-device AI fallback | Apple Intelligence iOS 18+, Gemini Nano Android 15+ | When network is poor |
| Subscription management | RevenueCat | Free under 2.5K MTR, handles iOS + Android billing abstraction |
| Apple Small Business Program | Enroll day 1 (O2) | 15% fee instead of 30% under $1M revenue |
| Philippine payments | Xendit | GCash gateway for direct web subscriptions. Avoids App Store fees on PH direct subs. |
| Push notifications | Expo Push Notifications | Wraps FCM (Android) and APNs (iOS) with one API. Free. |
| Marketing site | Cloudflare Pages or Vercel | Free tier, edge CDN, deploys from GitHub |
| Crash reporting | Defer to month 2-3 | Add Sentry or Firebase Crashlytics only when real crash data matters. Use Expo's built-in error console until then. |
| Product analytics | PostHog self-hosted on VPS | Defer to month 2-3. Free, owns the data, fits PH Data Privacy Act. |
| Cron and automation | n8n self-hosted on Hostinger VPS | $0, already paid for the VPS |

**What is explicitly NOT in the stack:**
- No Firebase (Supabase Auth covers everything Firebase Auth would)
- No GCP services in year 1 (Supabase Edge Functions cover all server-side needs)
- No AWS
- No Sentry on day 1 (defer until users exist)
- No Customer.io until Phase 5 (O6)

**Region per D22:** Supabase, Anthropic API, Gemini API in default US regions. LiveKit Cloud handles PH user audio latency automatically via Singapore PoP. No Singapore deployment of Fernando's backend required.

**Cost projection (per D21):**
- Year 1 (~1,200 paying users): $200-275/month total cloud spend
- Year 2 (~6,500 paying users): $1,400-2,100/month
- Year 3 (~16,000 paying users): $2,500-4,500/month; Supabase migration to self-hosted saves $400-600/month

Cost growth is dominated by AI inference (Anthropic + Gemini), not infrastructure. Product decisions about AI usage per user drive cost, not stack choice.

### 5.4.1 Dev environment (per D19)

Primary dev environment is GitHub Codespaces. Mac Mini and MacBook are full git mirrors for equivalent local work.

| Layer | Choice | Reason |
|---|---|---|
| Primary dev environment | GitHub Codespaces Pro | $4/month GitHub Pro + ~$10-15/month Codespace usage. 4-core 16GB VM. Provisions in 3 min from any browser. |
| Secondary dev environments | Mac Mini + MacBook | Full git clones, equivalent setup via dotfiles repo |
| Mobile dev surface | iPhone via Telegram → Hermes on VPS | Marketing tasks only, not coding (per D19) |
| AI dev runtime | Claude Code | Installed in Codespace devcontainer + on both Macs |
| AI dev skills bundle | garrytan/gstack | Symlinked from skills-fernando repo |
| AI dev methodology overlay | obra/superpowers | Claude plugin, installed per environment |
| Tactical skills | mattpocock/skills cherry-picked (6 of them) | Installed per environment |
| Personal knowledge | fernando-brain MCP on Hostinger VPS | Cross-project, untouched |
| Project knowledge | garrytan/gbrain on Supabase Pro | TinyStep-scoped per D14, D15 |
| AI observability | Helicone OSS on VPS (optional, O5) | Logs API requests for cost and latency analysis |

**Codespace API token cost note:** Codespace work calls Anthropic API directly (not via Max 20x subscription), costing ~$30-60/month at typical solo founder usage. Mac local work continues to use Max 20x at no per-call charge. Plan accordingly.

The two-brain rule. fernando-brain stays as cross-project memory. gbrain runs scoped to TinyStep only. Global `~/.claude/CLAUDE.md` (via dotfiles-claude repo) routes queries to the right brain based on subject.

See `tinystep-playbook-v2.md` for the full install sequence.

### 5.5 Privacy and Compliance

TinyStep is a wellness app, not a medical device. The FDA published updated guidance in January 2025 confirming a deregulatory posture for general wellness products. The November 2025 FDA Digital Health Advisory Committee on generative AI in mental health drew a clear line: apps that provide motivational tips or general coping skills sit outside device regulation (Sidley Austin, 2025).

Rules for TinyStep marketing copy:
- Never claim to treat, diagnose, or cure ADHD
- Never claim therapeutic outcomes
- Use phrases like "for adults with ADHD" or "ADHD-friendly"
- Add a crisis disclaimer with hotline numbers

Compliance baseline:
- Philippine Data Privacy Act 2012 (NPC registration once revenue or volume thresholds hit)
- GDPR for UK and EU users
- CCPA for California users
- Apple App Tracking Transparency for iOS

Data storage: plaintext with strong Supabase RLS in v1 per D8. Zero-knowledge end-to-end deferred to v3 if it becomes a differentiator.

### 5.6 Build Effort Estimate

Solo founder, 10 to 15 hours per week, with gstack and superpowers providing scaffolding and discipline.

| Phase | Estimate | Deliverable | Notes |
|---|---|---|---|
| 1. Foundations | 1 to 2 weeks | Supabase schema, auth, RN scaffold, design system | gstack `/autoplan` plus `/ship` scaffolds the monorepo and CI |
| 2. Task Shrinker | 2 weeks | AI pipeline, voice input, timer, streak | TDD on prompt evals is the bottleneck |
| 3. Body Double v1 | 3 weeks | LiveKit silent rooms, AI body-double agent | Hardest phase regardless of tooling |
| 4. Onboarding and paywall | 1 to 2 weeks | RevenueCat, paywall, trial flow | `/design-shotgun` plus `/design-html` accelerates |
| 5. Notifications and lifecycle | 1 week | Push, email, Customer.io integration | |
| 6. PH payments and i18n | 1 week | GCash via Xendit, Tagalog strings | Tagalog review stays a human gate |
| 7. Beta and polish | 1 to 2 weeks | TestFlight, Play Internal, bug bash | gstack `/qa`, `/document-release`, `/retro` reduce manual overhead |
| 8. App Store submission | 1 week | ASO, screenshots, review responses | |
| **Total** | **11 to 14 weeks** | Shippable v1 | gstack saves roughly 1 to 2 weeks vs bespoke tooling |

The savings are real but conservative. First-time use of gstack and superpowers has a learning curve in week 1. Do not promise a launch date inside the 11-week floor.

---

## 6. Product Requirements: V2 (Months 4 to 9)

- AI Body-Double v2: Always-on companion with persistent memory.
- Calendar Integration: Google Calendar and Apple Calendar read-only.
- Habit Stacking: "After I do X, I'll do Y" templates.
- Curated Community Feed: Highly moderated, read-only by default, daily prompts, no DMs.
- Therapist and Coach Referral Marketplace: Vetted list, revenue share or paid placement.
- Tagalog Interface: Full localization with Taglish support.
- Apple Watch Companion: Tap to start a body-double session from the wrist.
- Selectable AI body-double personas per D9.

---

## 7. Product Requirements: V3 (Months 10 to 18+)

- B2B2C White-Label: Therapists, ADHD coaches, and small clinics resell TinyStep per D6.
- Employer Wellness Programs: BPO and tech employer bundles.
- Public API: Read-only at first.
- Browser Extension.
- Personalized Models: Fine-tune a small model on aggregated, opt-in user patterns.
- Geographic Expansion Order: Philippines first. Then United States, Australia, Canada, United Kingdom. Skip India and Nigeria (ARPU too low).
- Zero-knowledge end-to-end encryption (consider in v3 per D8).

---

## 8. Monetization Deep-Dive

### 8.1 Pricing Model

| Tier | PH Price | Global Price | Effective Annual Discount | What is Included |
|---|---|---|---|---|
| Free | 0 PHP | 0 USD | n/a | 5 task shrinks per day, AI body-double 15 min per day, silent group rooms unlimited |
| Plus monthly | 149 PHP | 6.99 USD | n/a | Unlimited shrinks, unlimited AI body-double, 1:1 matched rooms |
| Plus annual | 1,049 PHP | 49.99 USD | 41.3% PH, 40.4% USD | Same as monthly Plus, 40 percent savings, founding-member badge for early adopters |
| Credit packs | 99 PHP | 1.99 USD | n/a | One-time IAP for 100 deep-shrink credits |

No founder lifetime tier per D4. At ~24 USD per active user per year in AI costs, lifetime pricing turns negative for any user retained beyond 2.5 years.

### 8.2 Affiliate and Referral Structure

| Channel | Mechanic | Commission or Cost | Notes |
|---|---|---|---|
| Paid creators or influencers | Tracked affiliate link | 30 percent of gross on Year 1 only, 0 percent on renewals | Industry SaaS standard. Compounding affiliate commissions destroy long-term margin. |
| User-to-user referrals | Share link, both sides get 1 month Plus free on signup | Bounded by service cost (~2 USD per side) | The viral loop. |
| ADHD advocacy partnerships | Discount code shared with community | 50 percent off first 3 months, no recurring commission | Community goodwill |
| Corporate or clinic bulk | Per-seat pricing, no commission | TBD | Reserved for v3 per D6 |

### 8.3 Unit Economics

Assumptions stated explicitly. All numbers AI-estimated except where sourced.

| Input | Value | Source |
|---|---|---|
| Apple or Play Store fee Year 1 (Small Business Program eligible) | 15 percent | developer.apple.com/app-store/small-business-program |
| GCash or Xendit fee on PH direct | 2 to 3 percent | Xendit and Maya Business published rates |
| Average AI cost per paid user per year | 24 USD | PRD Section 5.3 |
| Other infra cost per paid user per year | 4 USD | Stack v2.2 components |
| Annual renewal rate | 70 percent | RevenueCat State of Subscription Apps 2025, P75 for Health and Fitness |
| Cumulative retention multiplier | 3.33 | (1 + 0.7 + 0.49 + 0.343 + ... at 70 percent annual retention) |

Year 1 margin per annual subscriber, direct:
- Gross 49.99 less Apple 7.50 less AI 24 less infra 4 = **+14.49 USD**

Year 1 margin per annual subscriber, affiliate-acquired:
- Gross 49.99 less Apple 7.50 less affiliate 15.00 less AI 24 less infra 4 = **-0.51 USD (slight loss, recovered Year 2)**

Year 2+ margin per renewed subscriber: **+14.49 USD**

Lifetime margin:
- Direct annual subscriber: 14.49 × 3.33 = **48.25 USD**
- Affiliate-acquired: -0.51 + 14.49 × 2.33 = **33.25 USD**

CAC and LTV targets:
- CAC global: under 5 USD
- CAC Philippines: under 1 USD
- LTV global blended: 35 to 50 USD
- LTV per CAC ratio: 8x or better
- Payback period: under 3 months

### 8.4 Trial Strategy

14-day free trial of Plus tied to credit card on file, with "Reminder before charge" toggle ON by default.

For Philippines, 7-day Plus trial unlocked by GCash mobile number. No upfront charge. Convert via in-app GCash payment on day 5 with reminder.

### 8.5 Revenue Projections (AI-Estimated, Conservative Base Case)

Assumptions: 12-month cohorts. 30 percent of paid users churn in month 1, then 5 percent monthly thereafter. PH ARPU 18 USD per year blended. Global ARPU 50 USD per year blended.

| Metric | Year 1 | Year 2 | Year 3 |
|---|---|---|---|
| Total downloads | 80,000 | 350,000 | 900,000 |
| MAU | 25,000 | 110,000 | 280,000 |
| Paying subscribers (avg) | 1,200 | 6,500 | 16,000 |
| Blended ARPU per year | 35 USD | 38 USD | 42 USD |
| ARR | 42,000 USD | 247,000 USD | 672,000 USD |

Stretch case (top-decile execution, viral TikTok moment): 3 to 5x base.
Realistic ARR ceiling for a solo founder before operations require a team: 1 to 3 million USD.

### 8.6 Why 40 Percent and Not 50

At 50 percent off (41.94 USD annual), direct subscriber Year 1 margin is only +7.65 USD. With a 30 percent affiliate commission, Year 1 goes to -4.93 USD. At 40 percent off, direct margin is +14.49 USD and renewals are full margin.

RevenueCat 2025 data shows 30 to 40 percent discounts win 59 percent of mobile subscribers. The 40 to 50 percent range does not measurably improve conversion above this.

The Apple Small Business Program (15 percent fee instead of 30 percent) is critical. Enroll on day 1 of Apple Developer account.

---

## 9. Go-To-Market Strategy

### 9.1 Pre-Launch (Weeks -8 to 0)

- Waitlist landing page on tinystep.app with 60-second demo video
- 30-creator outreach in PH and US: TikTok and Instagram ADHD voices with 10k to 250k followers
- Seed Reddit threads in r/ADHD, r/ADHDmemes, r/Philippines
- Soft-pitch ADHD Society of the Philippines for newsletter feature
- Build email list of at least 2,000 before launch

### 9.2 Launch

- Product Hunt launch on a Tuesday or Wednesday
- App Store and Play Store ASO test both name variants per D10: "TinyStep: ADHD focus and tasks" and "TinyStep: Focus and Body Double"
- Coordinated TikTok content day with 30 pre-seeded creators
- Press outreach to ADDitude, Lifehacker, Mashable PH, Rappler

### 9.3 Philippines-Specific GTM

- Filipino ADHD TikTok creators are highest leverage
- ADHDSP partnership at 50 percent off for members
- Co-create with Filipino mental health advocates in Taglish
- Tagalog-first onboarding video
- BPO HR leads via LinkedIn for employer pilots in months 6 to 9

### 9.4 Content Marketing

Two posts per week on TinyStep blog or Substack. Topics like "Why your to-do list keeps failing your ADHD brain" and "Body doubling in 2026." Repurpose every post into TikTok, Reel, X thread.

### 9.5 Retention Engine

| Lifecycle Stage | Trigger | Channel | Message Tone |
|---|---|---|---|
| Day 0 | Install | In-app | "You did one shrink. That counts." |
| Day 1 | No return | Push at user-chosen time | "One step. That's it." |
| Day 3 | Two sessions | In-app | "You came back twice. Brain rewarded." |
| Day 7 | Streak | Email | "You showed up 4 of 7 days. Most apps lose people by day 3." |
| Day 14 | Trial conversion | Paywall | Soft offer, annual discount, no-surprise-charge promise |
| Day 30 | Active | In-app | "Want to invite a friend to body-double?" viral loop |
| Day 60 | Churn risk | Push | "Bad week? Streak freezes are on us." |
| Day 90 | Power user | Email | Survey, ambassador invite |

### 9.6 Viral Mechanics

- Shareable shrink: AI breakdown can be shared to TikTok or Instagram as a clean visual
- Body-double invite link: Send a friend a one-tap link
- Streak share to Snap and Instagram Stories
- Referral: Both sides get 1 month Plus free per D4

---

## 10. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Regulatory: FDA, PH FDA, or NPC investigation if any therapeutic claim slips through | Medium | High | Strict wellness positioning, crisis disclaimers, no diagnostic features |
| AI safety: user in crisis treats AI body-double as therapist | Medium | Severe | Hard-coded crisis detection (D5), route to hotlines, log incidents |
| Competitive: Finch adds task-shrinking, or Apple ships ADHD features in iOS 19 | Medium | High | Body-doubling moat, PH market lead, B2B2C lock-in |
| Solo founder burnout and bus-factor | High | Severe | Document in Notion and gbrain, escrow code in GitHub, brief a successor early |
| AI cost runaway | Medium | Medium | Hard per-user daily token caps, on-device fallback, `/caveman` mode |
| Body-double room moderation: bad actors in 1:1 sessions | Medium | High | Verified ID for matched 1:1, flag-and-report, instant ban |
| Payment provider rejection of mental health app | Low | High | Wellness framing in merchant application, escalation contacts |
| App Store rejection on AI mental health grounds | Medium | High | Pre-submit consult with Apple developer relations |

---

## 11. Success Metrics

### 11.1 North Star Metric

**Weekly Active Task-Shrinkers Who Started At Least One Body-Double Session (WATSBDS).** Captures both core mechanics. Proves the combined product is sticking.

### 11.2 KPI Targets

| Stage | Metric | Target |
|---|---|---|
| Activation | First task shrunk within 60 seconds of install | 70 percent |
| Activation | First body-double session within day 1 | 35 percent |
| Engagement | WATSBDS per WAU | 50 percent |
| Retention | D1 | 45 percent |
| Retention | D7 | 22 percent |
| Retention | D30 | 12 percent |
| Monetization | Trial to paid | 25 percent |
| Monetization | Annual plan share | 55 percent |
| Quality | App Store rating | 4.7+ stars |
| Quality | Play Store rating | 4.6+ stars |

TestFlight beta size: 200 per D12.

---

## 12. Decisions

All previously-open product, pricing, and stack questions are resolved. See `tinystep-decisions-log.md` for full rationale on each D1 through D17 decision and the seven cross-cutting open action items (O1 through O7) that need operational follow-through.

The most critical action items before Phase 1 begins:
- O1: PH legal counsel scoped for crisis flow review
- O2: Apple Developer Program plus Apple Small Business Program enrollment
- O3: Supabase Pro project provisioning under TinyStep-dedicated account

---

## 13. Appendix: Source Notes and Verification Status

| Claim | Source | Verification |
|---|---|---|
| Global adult ADHD persistent prevalence 2.58 percent, symptomatic 6.76 percent | Song et al., Journal of Global Health 2021, PMC7916320 | Peer-reviewed |
| US adult ADHD diagnosis 6.0 percent | CDC Staley et al., MMWR 2024 | Government data |
| PH children ADHD prevalence 3 to 5 percent | ADHD Society of the Philippines, Presidential Proclamation 472 | Advocacy and government |
| PH psychiatrist density 0.46 per 100,000 | WHO via Maria is Quixotic, 2024 | Secondary source citing WHO |
| Finch ~2 million USD monthly revenue, 6.2 million MAU | Sensor Tower public app overview, Q4 2024 | Third-party estimate |
| Focusmate pricing 6.99 to 10.99 USD per month | focusmate.com, 2026 | Direct vendor page |
| Goblin Tools pricing 0.99 to 1.99 USD one-time | Apple App Store listing, 2026 | Direct platform |
| Inflow ~16,000 users, 22.49 to 47.99 USD per month | Inflow App Store and getinflow.io, 2025 | Company-stated |
| Freemium median conversion 2.18 percent, hard-paywall 12.11 percent | RevenueCat State of Subscription Apps 2025 | Industry benchmark |
| Annual plans at 30-40 percent off win 59 percent of mobile subscribers | RevenueCat State of Subscription Apps 2025 | Industry benchmark |
| Mental health apps market 6.28 billion USD 2024, 22.51 billion USD 2033 forecast | SkyQuest, 2025 | Industry projection |
| Claude Haiku 4.5 pricing 1.00 USD per million input, 5.00 USD per million output | Anthropic announcement, October 2025 | Vendor-published |
| Apple Small Business Program 15 percent fee under 1M USD revenue | developer.apple.com/app-store/small-business-program | Vendor-published |
| GCash 94 million users, 89 percent mobile wallet share | Fintech Magazine 2024, Statista 2024 | Industry reporting |
| LiveKit pricing audio 0.0004 USD per participant minute | LiveKit pricing page, 2026 | Vendor-published |
| garrytan/gstack 96,000 stars, 23 slash commands | github.com/garrytan/gstack README, May 2026 | Direct repository |
| garrytan/gbrain 11,100 stars, MCP-registered, PGLite or Supabase | github.com/garrytan/gbrain README, May 2026 | Direct repository |
| obra/superpowers 192,000 stars, Claude plugin, TDD methodology | github.com/obra/superpowers README, May 2026 | Direct repository |
| mattpocock/skills 76,400 stars, 18 skills, Pocock independent of Anthropic | byteiota.com, explainx.ai, May 2026 | Third-party reporting |

Numbers labeled AI-estimated in Sections 2.3, 5.3, 8.3, and 8.5 are model-built estimates anchored to sourced inputs.

Unverifiable in this research budget: Specific Reddit thread engagement counts, Filipino TikTok ADHD hashtag view counts, Inflow exact subscriber revenue split.

---

End of PRD. Build the v1 task-shrinker and AI body-double first. Everything else compounds from there.
