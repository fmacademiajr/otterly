# Otterly Execution Playbook v3
## Mac Mini only, Hermes for phone, no Codespace

**Owner:** Fernando Academia Jr.
**Created:** May 17, 2026
**Replaces:** tinystep-playbook-v2.md (had Codespace + dual-Mac architecture, now obsolete)
**Time horizon:** 5 weeks (Phase 0 through full automation)
**Working hours:** 10-15 per week
**Working modes:** Mac Mini at home for all Otterly dev work, iPhone via Telegram for marketing tasks only

This is the revised plan after we collapsed to Mac Mini only. Two reasons drove the simplification: your Globe Telecom-issued MacBook cannot host personal projects per Globe IT policy, and you chose "stay grounded" rather than buy a personal travel device.

---

## ARCHITECTURE AT A GLANCE

```
┌─────────────────────────────────────────────────────────────────┐
│  Mac Mini at home (PRIMARY Otterly workstation)                 │
│  - Claude Code on Max 20x                                       │
│  - gstack + superpowers + 6 mattpocock skills + 4 marketing     │
│  - Local git clones of otterly and skills-fernando              │
│  - gbrain MCP, fernando-brain MCP                               │
└─────────────────────┬───────────────────────────────────────────┘
                      │ All Otterly dev work happens here
                      ▼
            ┌──────────────────────┐
            │ GitHub (truth)       │
            │ fmacademiajr/otterly │
            │ fmacademiajr/        │
            │   skills-fernando    │
            └─────────┬────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
        ▼                           ▼
┌──────────────────┐       ┌──────────────────┐
│ Cloud services   │       │ Personal iPhone  │
│ (Supabase Pro,   │       │ + Telegram       │
│  LiveKit Cloud,  │       │       │          │
│  Anthropic API,  │       │       ▼          │
│  Gemini API)     │       │ Hermes Agent on  │
└──────────────────┘       │ Hostinger VPS    │
                           │ (marketing only) │
                           └──────────────────┘
```

**Key principle:** Mac Mini is your only Otterly workstation. iPhone via Hermes handles marketing tasks when away from home. GitHub is source of truth.

**What is NOT in the architecture:**
- No Globe MacBook (off-limits per Globe IT policy)
- No GitHub Codespaces (you chose stay-grounded)
- No second Mac as mirror (Mac Mini only)
- No personal travel device yet (defer that decision)

---

## WEEK 0: SETUP WEEKEND

**Goal:** Mac Mini ready for Phase 1, marketing skills installed, Hermes on VPS for phone access, gbrain on Supabase Pro, one pipeline test shipped.

**Total time:** ~6 hours across the weekend, broken into interruptible and continuous blocks.

### Block A: Foundation (interruptible, 15-min windows OK)
**Total: ~45 min**

- [ ] **A.1** (15 min) Open Mac Mini. Verify Claude Code installed and on Max 20x. Run `claude --version`.
- [ ] **A.2** (10 min) Run `ls -la ~/.ssh/`. If `id_ed25519.pub` exists, skip to A.3. Otherwise: `ssh-keygen -t ed25519 -C "fernando@fernandoacademiajr.com"`.
- [ ] **A.3** (10 min) Register public key with GitHub:
  - `pbcopy < ~/.ssh/id_ed25519.pub`
  - Browser → github.com/settings/keys → New SSH key
  - Title: "Mac Mini Home"
  - Paste, click Add
  - Test: `ssh -T git@github.com` should say "Hi fmacademiajr"
- [ ] **A.4** (10 min) Verify Hostinger VPS reachable: `ssh root@<your-vps-ip>`. Verify fernando-brain MCP responds: `claude mcp list` should show fernando-brain.

### Block B: Install gstack (interruptible)
**Total: ~30 min**

- [ ] **B.1** (5 min) Install Bun: `curl -fsSL https://bun.sh/install | bash`. Restart terminal. Verify `bun --version`.
- [ ] **B.2** (15 min) Install gstack from github.com/garrytan/gstack README one-liner. Get the command fresh from the README, do not paste from memory.
- [ ] **B.3** (10 min) Open Claude Code in any directory. Type `/office-hours`. Confirm the gstack ceo skill fires.

### Block C: GitHub repos and local clones (interruptible)
**Total: ~30 min**

- [ ] **C.1** (10 min) Browser: github.com/new
  - Owner: fmacademiajr
  - Name: otterly
  - Private
  - No README, no .gitignore template
  - Create
- [ ] **C.2** (10 min) Browser: github.com/new
  - Owner: fmacademiajr
  - Name: skills-fernando
  - Private
  - No README, no .gitignore template
  - Create
- [ ] **C.3** (10 min) Mac Mini:
  ```bash
  mkdir -p ~/code && cd ~/code
  git clone git@github.com:fmacademiajr/otterly.git
  git clone git@github.com:fmacademiajr/skills-fernando.git
  ```

### Block D: gbrain on Supabase Pro (CONTINUOUS, 60-75 min)
**Do this only when you have a clear hour. The $25/month spend starts at the end of this block.**

- [ ] **D.1** Browser: supabase.com → Sign up or sign in with fernando@fernandoacademiajr.com → Create personal access token at supabase.com/dashboard/account/tokens → Save to password manager.
- [ ] **D.2** Mac Mini: clone and link gbrain
  ```bash
  cd ~/code
  git clone https://github.com/garrytan/gbrain.git
  cd gbrain && bun install && bun link
  ```
- [ ] **D.3** `cd ~/code/otterly`
- [ ] **D.4** In Claude Code in the otterly directory, run gstack's `/setup-gbrain`. Select Supabase auto-provision (NOT PGLite, per D15). Paste PAT when prompted. Wait ~90 seconds.
- [ ] **D.5** Verify: `claude mcp list` should now show BOTH fernando-brain AND gbrain.
- [ ] **D.6** Test a query against gbrain. Should return empty but no error.
- [ ] **D.7** Verify in Supabase dashboard: the project is on fernando@fernandoacademiajr.com email, billing is on your personal credit card. NOT any Globe-tied identity.

### Block E: CLAUDE.md routing (interruptible)
**Total: ~20 min**

- [ ] **E.1** Create or edit `~/.claude/CLAUDE.md`:
  ```markdown
  ## Knowledge routing
  - Personal context, MarTech domain, Globe and MetaMask work: query fernando-brain MCP
  - Otterly PRD, design decisions, user research: query gbrain MCP from inside the otterly repo
  - Never write to fernando-brain from inside otterly
  - Never write to otterly gbrain from outside otterly

  ## Writing style (always apply)
  Short sentences. Active voice. No em dashes. No semicolons. No markdown asterisks for emphasis. No hashtags. No metaphors as crutches. No setup phrases. No "not just X but also Y." Specific over general.
  ```
- [ ] **E.2** Create `~/code/otterly/CLAUDE.md`:
  ```markdown
  # Otterly project context
  This is the Otterly Philippines-first ADHD mobile app per docs/tinystep-prd.md.
  Product was previously called TinyStep, now finalized as Otterly.

  - Read docs/tinystep-prd.md for PRD
  - Read docs/tinystep-decisions-log.md for D1-D22 decisions
  - Project brain is gbrain (Supabase), NOT fernando-brain
  - Apply Fernando's house style strictly
  - Customer-facing copy must run through fernando-adhd-ph-filter before commit

  ## Methodology overlap rules
  - Use gstack /office-hours for product framing, NOT superpowers brainstorming
  - Use superpowers writing-plans for task plans, NOT mattpocock /to-prd
  - Use superpowers subagent-driven-development for heavy sprints, mattpocock /tdd for small fixes
  - Escalate debugging: mattpocock /diagnose → gstack /investigate → superpowers systematic-debugging
  ```
- [ ] **E.3** Copy planning docs into repo:
  ```bash
  mkdir -p ~/code/otterly/docs
  cp ~/Downloads/tinystep-prd.md ~/code/otterly/docs/
  cp ~/Downloads/tinystep-decisions-log.md ~/code/otterly/docs/
  cp ~/Downloads/otterly-playbook-v3.md ~/code/otterly/docs/
  cd ~/code/otterly
  git add -A && git commit -m "v1.0 PRD, decisions log, playbook v3" && git push
  ```

### Block F: Marketing skills install (interruptible)
**Total: ~30 min**

- [ ] **F.1** Move the 5 marketing skill folders from your earlier downloads into the skills-fernando repo:
  ```bash
  cd ~/code/skills-fernando
  # Copy these five folders into here from your downloads:
  #   fernando-positioning/
  #   fernando-copy/
  #   fernando-launch-ops/
  #   fernando-adhd-ph-filter/
  #   _shared-marketing-refs/
  git add -A && git commit -m "v1.0 marketing skills" && git push
  ```
- [ ] **F.2** Create symlinks into Claude skills directory:
  ```bash
  mkdir -p ~/.claude/skills
  ln -sf ~/code/skills-fernando/fernando-positioning ~/.claude/skills/
  ln -sf ~/code/skills-fernando/fernando-copy ~/.claude/skills/
  ln -sf ~/code/skills-fernando/fernando-launch-ops ~/.claude/skills/
  ln -sf ~/code/skills-fernando/fernando-adhd-ph-filter ~/.claude/skills/
  ln -sf ~/code/skills-fernando/_shared-marketing-refs ~/.claude/skills/
  ```
- [ ] **F.3** Test: in Claude Code in `~/code/otterly`, ask "draft a push notification for Otterly day-7 users." Skills should fire and produce ADHD-appropriate copy with self-critique.

### Block G: superpowers + mattpocock skills (interruptible)
**Total: ~45 min**

- [ ] **G.1** In Claude Code, run `/plugin install superpowers@claude-plugins-official`. Follow prompts.
- [ ] **G.2** Verify: type `/` and confirm superpowers commands appear (brainstorming, writing-plans, test-driven-development, subagent-driven-development, etc.).
- [ ] **G.3** Install 6 mattpocock skills:
  ```bash
  npx skills@latest add mattpocock/skills/caveman
  npx skills@latest add mattpocock/skills/git-guardrails-claude-code
  npx skills@latest add mattpocock/skills/grill-me
  npx skills@latest add mattpocock/skills/to-issues
  npx skills@latest add mattpocock/skills/improve-codebase-architecture
  npx skills@latest add mattpocock/skills/diagnose
  ```
- [ ] **G.4** Verify: `ls ~/.claude/skills/` shows all 6 mattpocock skills plus 4 marketing skills plus _shared-marketing-refs.

### Block H: Hermes on Hostinger VPS (CONTINUOUS, 90 min)
**Reserve a clear 2-hour window. This is the hardest block. Do it Sunday when fresh.**

- [ ] **H.1** SSH into Hostinger VPS: `ssh root@<your-vps-ip>`.
- [ ] **H.2** Verify resources: `free -h` shows at least 2GB free RAM. `df -h` shows enough disk.
- [ ] **H.3** Install Hermes per the current install script from github.com/NousResearch/hermes-agent. Get the command fresh, do not paste from memory.
- [ ] **H.4** Run `hermes setup`. Choose:
  - LLM provider: Anthropic. Paste API key (named "otterly" in your password manager, NOT Max 20x). Copy directly into wizard, do not echo to chat.
  - Terminal backend: Docker.
  - Memory: SQLite default.
- [ ] **H.5** Create Telegram bot:
  - On iPhone: Telegram → search @BotFather → `/newbot`
  - Name: "Fernando Otterly"
  - Username: "fernando_otterly_bot" (or similar available name)
  - Save token to password manager
- [ ] **H.6** Add Telegram bridge to Hermes config per Hermes docs, using the bot token.
- [ ] **H.7** Send "hello" from your iPhone to the bot. Hermes should respond within a few seconds.
- [ ] **H.8** Wire fernando-brain MCP into Hermes config.
- [ ] **H.9** Wire gbrain MCP into Hermes config (use the pooler URL from Block D).
- [ ] **H.10** Test from phone via Telegram: "Query gbrain for the Otterly PRD." Hermes should return PRD context.
- [ ] **H.11** Enable auto-restart: `sudo systemctl enable hermes`.

### Block I: Pipeline test (CONTINUOUS, 30 min)
**Run this last, after all other blocks. Validates the full methodology overlap matrix works.**

- [ ] **I.1** In `~/code/otterly`, build a throwaway test feature: "user can type their name on onboarding screen"
  - `/office-hours` to frame
  - `writing-plans` to plan
  - `subagent-driven-development` to execute with TDD
  - `/review` for staff-engineer pass
  - `/codex` for cross-model second opinion
  - `/qa` for browser test (will fail, no UI yet, expected)
- [ ] **I.2** Note in `docs/retros/W0.md`: what was slow, what broke, what surprised.
- [ ] **I.3** Commit:
  ```bash
  cd ~/code/otterly
  git add -A && git commit -m "Week 0 pipeline test" && git push
  ```

### Block J: Anthropic budget caps (interruptible)
**Total: 15 min**

- [ ] **J.1** Browser: console.anthropic.com/settings/limits.
- [ ] **J.2** Set alert at $150/month.
- [ ] **J.3** Set hard cap at $250/month.

---

## SUGGESTED WEEKEND SEQUENCE

Given split sessions:

| When | Block | Duration | Why |
|---|---|---|---|
| Saturday morning, small fragments | A + B + C | ~1.5 hr | Interruptible, builds momentum |
| Saturday afternoon, 1.5-hr clean window | D | 60-75 min | Continuous, commits Supabase Pro |
| Saturday evening, small fragments | E + F + G | ~1.5 hr | Interruptible, sets up skills |
| Sunday morning, 2-hr clean window | H | 90 min | Hardest block, requires focus |
| Sunday afternoon | I + J | 45 min | Finishes the weekend |

Total: ~6 hours across two days.

---

## WEEKS 1-2: PHASE 1 - FOUNDATIONS (Per PRD)

**Goal:** Expo monorepo scaffold, Supabase schema, design system, RLS policies. Per PRD Section 5.6 Phase 1.

### Week 1 (5-7 hours)
- [ ] `/office-hours` on Phase 1 framing → `docs/architecture/phase1-framing.md`
- [ ] `writing-plans` against the framing
- [ ] Have Claude Code write Supabase migrations
- [ ] `/cso` security audit on RLS policies (human gate before commit)
- [ ] Scaffold Expo monorepo via Claude Code commands
- [ ] Build minimal design system (color, type, spacing, one button)
- [ ] Friday `/retro` → `docs/retros/W1.md`

### Week 2 (5-7 hours)
- [ ] `/office-hours` to scope Phase 1 close
- [ ] Build auth flow, navigation skeleton, one real screen connected to Supabase
- [ ] Follow pipeline: writing-plans → subagent-driven-development → /review → /codex → /qa → /ship
- [ ] Use mattpocock /git-guardrails-claude-code always-on
- [ ] Friday `/retro` → `docs/retros/W2.md`
- [ ] Honest check: am I on pace? If behind, fix bottleneck, do NOT add more tooling.

---

## WEEKS 3-4: PHASE 2 - TASK SHRINKER + FRICTION INVENTORY

### Week 3
- [ ] `/office-hours` on Task Shrinker UX
- [ ] TDD on prompt eval harness (50-case golden set per PRD)
- [ ] Use `/caveman` mode for high-volume prompt iteration

### Week 4
- [ ] Ship Task Shrinker v1 to TestFlight or local
- [ ] **Friction Inventory** → `docs/friction-inventory-week4.md`. Critical input for next week's automation work.

---

## WEEK 5: AUTOMATION DEEPENING

Hermes is already running from Week 0. This week is for n8n + schedules.

### W5.1 Install n8n in Docker on Hostinger VPS (1 hr)
- [ ] If VPS is still KVM 1, upgrade to KVM 2 first
- [ ] docker-compose.yml with n8n + Caddy reverse proxy + HTTPS
- [ ] Verify n8n UI at your HTTPS endpoint
- [ ] Install n8n-mcp so Claude Code can build workflows

### W5.2 Build top 3 cron workflows from Friction Inventory (3 hr)
- [ ] Sunday 6pm Manila weekly founder update
- [ ] Daily 7am beta feedback triage
- [ ] Weekly low-performer lifecycle copy regeneration

### W5.3 First Claude Code Routine for overnight coding (1 hr)
- [ ] claude.ai/code/routines (verify current URL)
- [ ] Schedule 2am Manila daily on otterly repo
- [ ] First prompt: "Review docs/backlog.md, identify top unstarted task, write TDD plan, do nothing else"

### W5.4 Hard cost caps everywhere (30 min)
- [ ] Anthropic Console: confirm $250 hard cap
- [ ] Hermes: per-tool token caps in config
- [ ] Claude Code Routines: daily cap enabled
- [ ] OpenRouter (if Hermes fallback): $50 prepaid buffer

---

## STEADY STATE (Week 6 onward)

### Daily rhythm
- Open Claude Code on Mac Mini at home
- Morning: check Telegram for overnight Hermes outputs and Routine PRs
- Phone moments away from home: use Telegram for marketing tasks (drafts, queries, ad variations)

### Weekly rhythm
- Monday 15 min: review weekend Hermes + Routine output, approve or reject
- Tuesday + Saturday 90-min review windows: human-gate customer-facing copy, money, RLS, crisis flow
- Saturday deep work block 5-7 hrs: Continue PRD phases on Mac Mini
- Sunday post-dinner 30 min: skim auto-generated founder update, edit and send

### Monthly rhythm
- First Saturday: unit economics refresh in Claude in Excel
- First Sunday: update PH pricing benchmarks if Spotify/Netflix/GCash rates shifted
- Mid-month: `hermes curator` to consolidate auto-generated skills

---

## OPEN ACTION ITEMS

Same as decisions log:
- O1: PH legal counsel for crisis flow → before Phase 1 codes apps/mobile/src/crisis/
- O2: Apple Developer + Small Business Program → ASAP
- O5: Helicone OSS on VPS (optional Week 0.11 if you want)
- O6: Customer.io account → Phase 5 (~Week 10)
- O7: Linear → set up this weekend
- O8: GitHub Pro upgrade → DONE
- O9: Three GitHub repos → REDUCED TO TWO (otterly, skills-fernando)
- O10: Expo + EAS account → Phase 7
- O11: Codespace secrets → NOT NEEDED (no Codespace)

---

## WHAT CHANGED FROM V2

1. **Renamed throughout from TinyStep to Otterly.** Product name finalized.
2. **GitHub username corrected to fmacademiajr** (not fernando-academia).
3. **Mac Mini only.** Removed Codespace, removed dual-Mac mirror, removed dotfiles-claude repo.
4. **Two repos not three.** fmacademiajr/otterly and fmacademiajr/skills-fernando.
5. **Globe MacBook explicitly excluded.** Per Globe IT policy, off-limits for personal projects.
6. **Block A-J structure** matches the granular instructions you have been working from.
7. **Setup time:** ~6 hours total (was 6-7 in v2).

---

## EMERGENCY ROLLBACK

If anything goes badly wrong:

### Skills install broken
- Remove symlinks: `rm ~/.claude/skills/fernando-*`
- Restart Claude Code

### gbrain broken
- `claude mcp remove gbrain` to disable. Falls back to fernando-brain only.
- In Supabase dashboard, can delete the project within 24 hours of provision for no charge.

### Hermes agent loop or runaway tokens
- `sudo systemctl stop hermes` on VPS
- Check logs: `journalctl -u hermes -n 100`
- Check Anthropic Console for cost cap status

### VPS compromised or wrong state
- Hostinger Cloud Backup snapshot rollback ($1/month, enable in Hostinger panel)
- Rotate every API key after restore

---

## CHECKLIST FOR WEEK 5 INSTALL KIT REQUEST

When you reach Week 5, message me with:
- [ ] Phase 1 PRD complete
- [ ] Phase 2 Task Shrinker shipped
- [ ] Friction Inventory written
- [ ] Top 3 automation targets picked
- [ ] Hermes still running (sanity check)
- [ ] VPS upgraded to KVM 2 (if not already)

I will build the n8n install kit and three cron workflows fresh against current Hermes and Anthropic versions.

---

End of playbook v3. Update this document when reality diverges from the plan. Commit it to the otterly repo so future-you can audit decisions.
