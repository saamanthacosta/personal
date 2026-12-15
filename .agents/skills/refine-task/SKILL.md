---
name: refine-task
description: Use /refine-task to re-check a Plane or TASKS.md task against the current code and update its Scope + Acceptance criteria. Triggered by "/refine-task <id>" or when a task has gone stale. Hands off to execute-task.
license: MIT
compatibility: Requires git. The Plane backend requires the Plane MCP tools; the TASKS.md backend requires a TASKS.md file.
metadata:
  author: personal
  version: "1.0"
---

# Refine Task

Reopens a task, compares its description against the current code, and rewrites Scope and Acceptance criteria so the next execution starts from reality.

## Inputs

- `id` (required): a Plane identifier such as `ROADMAP-12`, or a `TASKS.md` task number.
- `backend` (optional): `plane` or `tasks-md`. Inferred per `../create-task/references/board-formats.md` §1.
- `path` (optional): `TASKS.md` path. Defaults to the repo root.

## 1. When to use

- Before executing a task that has sat idle while the code changed.
- After `execute-task` reports that the scope diverges from the code.
- When the user asks to refine, update, or re-scope a task.

## 2. Read the task and its history

Load `../create-task/references/board-formats.md` once, then fetch the task and all of its comments or notes. Treat the previous create/refine/execute/validate entries as input memory; do not discard decisions that are still valid.

## 3. Read the current code

Open the files named in the task and infer the rest from the description. Understand how the area works now, not what the task assumed. Use `grep`/`rg` and file reads rather than guessing paths.

## 4. Re-derive the functionalities

Do not copy the old functionality list. For each functionality, record the current file path(s) and one action:

- `edit` — change existing code.
- `check` — verify behavior or state; no change expected.
- `create` — add a file, route, handler, or component.
- `delete` — remove dead or obsolete code.

## 5. Diagnose divergences

Look for files that moved or were renamed, scope steps already completed, behavior that no longer makes sense, and acceptance criteria that became inaccurate. Keep what remains valid.

## 6. Ask before inventing

If anything is unclear, ask focused questions with the `question` tool. Never invent behavior to fill a gap.

## 7. Rewrite and update

Rewrite the description using the backend's template in `../create-task/references/board-formats.md`, correcting paths and steps. Keep the same section order and keep UI-only sections only for UI tasks.

Then update the task:

- **Plane:** `plane.workitem(action="update", ...)` with the new `description_html`; adjust labels or priority only when needed. Post a `[refine-task]` comment explaining what changed and why.
- **TASKS.md:** edit the block in place. Keep `Status: todo`. Add or update `  - Notes: [refine-task] ...` with the same explanation.

If the task is now impossible or invalid, recommend cancelling it instead of forcing a rewrite: Plane state `Cancelled`, or `Status: cancelled` in `TASKS.md`.

## 8. Handoff

Report what was outdated and what changed, then:

```
Next: execute-task <id>
```

## Guardrails

- Never invent behavior; every scope step must correspond to something verifiable in the code.
- Never silently delete a still-valid requirement or acceptance criterion.
- Never mark the task `Done` or `In Progress`.
- Never reformat unrelated `TASKS.md` blocks.
- If the task is already implemented and correct, say so and recommend closing it through `validate-task` rather than rewriting it.

## Interdependencies

| Skill | Nature | Coupling |
| --- | --- | --- |
| `create-task` | references | by path |
| `execute-task` | invokes | by name (slash) |
