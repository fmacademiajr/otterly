#!/bin/bash
# Runs on session start. No-op locally; installs deps in Claude Code cloud sandboxes.
if [ "$CLAUDE_CODE_REMOTE" != "true" ]; then
  exit 0
fi
cd "$CLAUDE_PROJECT_DIR" || exit 0
bun install
exit 0
