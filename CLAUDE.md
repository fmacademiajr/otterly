# Otterly project context
This is the Otterly Philippines-first ADHD mobile app per docs/tinystep-prd.md.
Product was previously called TinyStep, now finalized as Otterly.

Initiative hub: ~/Documents/Obsidian/Phronetos/30_initiatives/otterly/00-hub.md

- Read docs/tinystep-prd.md for PRD
- Read docs/tinystep-decisions-log.md for D1-D22 decisions
- Project brain is gbrain (Supabase), NOT fernando-brain
- Apply Fernando's house style strictly
- Customer-facing copy must run through fernando-adhd-ph-filter before commit

## Design System
Always read DESIGN.md before making any visual or UI decisions.
All font choices, colors, spacing, and aesthetic direction are defined there.
Do not deviate without explicit user approval.
In QA mode, flag any code that doesn't match DESIGN.md.

## Methodology overlap rules
- Use gstack /office-hours for product framing, NOT superpowers brainstorming
- Use superpowers writing-plans for task plans, NOT mattpocock /to-prd
- Use superpowers subagent-driven-development for heavy sprints, mattpocock /tdd for small fixes
- Escalate debugging: mattpocock /diagnose → gstack /investigate → superpowers systematic-debugging
