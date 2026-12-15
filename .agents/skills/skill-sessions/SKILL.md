---
name: skill-sessions
description: Use /skill-sessions to emit structured chat timelines for skill runs and persist per-session reports under docs/skill-sessions/. Triggered by "skill session", "session report", or /skill-sessions.
license: MIT
compatibility: Local machine skill — requires Node.js and the skill's scripts directory.
metadata:
  author: saamanthacosta
  version: "0.1"
---

# skill-sessions

Companion helper for the create → refine → execute → validate task workflow and any specialist skill. Produces a chat timeline block at each phase boundary and a durable per-session markdown report under `docs/skill-sessions/`. Both surfaces consume the same JSONL event stream defined in `references/skill-session-schema.md` (and validated by `assets/skill-session-event.schema.json`), so chat and history cannot diverge.

## Inputs

- `parent` (required): the orchestrator or specialist that owns the run (e.g. `create-task`, `execute-task`).
- `scope` (required): the change name or task scope. Becomes the session-file slug.
- `format` (optional): `chat` (timeline only), `report` (markdown only), or `both` (default).

## 1. When to load

- Inside the task workflow phase boundaries (`create`, `refine`, `execute`, `validate`, `commit`).
- Inside any `## Specialist Phase: <name> — done` boundary.
- Inside `execute-task/SKILL.md` per-task live progress lines.

## 2. Scripts

| Script | Purpose |
| --- | --- |
| `scripts/format-sessions.mjs` | Regenerate `docs/skill-sessions/INDEX.md` from per-run files. |
| `scripts/render.mjs` | Render a JSONL event stream to the chat timeline block. |
| `scripts/append-event.mjs` | Append an event to a session file and finalize frontmatter on session end. |

## 3. Conventions

- Status icon set is fixed: `✅ complete`, `🔄 running`, `⏳ waiting`, `○ pending`, `❌ failed`, `↩️ loop-back`, `💡 source`, `📄 changed`. Each is paired with text so emoji stripping is safe.
- Evidence entries larger than 1 KiB are truncated; full content is linked via source file path.
- Session file naming: `docs/skill-sessions/<UTC-ISO-timestamp>-<change-or-scope>.md`.
- Single canonical directory; never write session data anywhere else.

## Guardrails

- This skill provides a methodology and helpers. It does not own the orchestrator lifecycle.
- The parent task-workflow run owns the JSONL stream; specialists append events but never start a new stream mid-run.

## Tests

Test files for the skill's scripts live at `scripts/tests/`. This is valid because:
- The tests are specific to the scripts (not the skill as a whole)
- They are nested under `scripts/` (not a top-level `tests/` folder, which is not in the spec allowlist)
- They could not use a top-level `tests/` folder without violating the spec

This structure is permitted by the extra-structure policy in `skill-authoring/references/skill-format-spec.md` → `## Extra-Structure Policy`.

## Interdependencies

| Skill | Nature | Coupling |
| --- | --- | --- |
| `create-task` | mentions | by name (bare) |

None — this skill is self-contained.
