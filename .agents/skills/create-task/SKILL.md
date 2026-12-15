---
name: create-task
description: Use /create-task to create a task in Plane (ROADMAP) or a repo's TASKS.md from a request, bug, or discovery. Scopes it against real files and writes Scope + Acceptance criteria. Hands off to refine-task.
license: MIT
compatibility: Requires git. The Plane backend requires the Plane MCP tools; the TASKS.md backend requires a TASKS.md file.
metadata:
  author: personal
  version: "3.0"
---

# Create Task

Creates a scoped task in the selected task board — Plane for the roadmap repo, or `TASKS.md` for the portfolio and similar repos — then hands it to `refine-task`.

## Inputs

- `request` (required): the user's natural-language request, bug, or discovery.
- `backend` (optional): `plane` or `tasks-md`. Inferred per `references/board-formats.md` §1.
- `project` (optional): Plane project name or identifier. Defaults to `ROADMAP` when present.
- `path` (optional): `TASKS.md` path. Defaults to the repo root.
- `label` / `priority` (optional): Plane label and priority; inferred from the request when omitted.

## 1. When to use

Load this skill when the user wants work recorded as a task before implementation:

- "create a task", "open an issue", "add this to the board", "add it to TASKS.md"
- A bug or improvement was discovered during another task and must be tracked.
- A feature request is clear enough to scope but not yet ready to execute.

Do not use it for implementation itself; that is `execute-task`.

## 2. Detect the backend

Load `references/board-formats.md` once. Resolve the backend, project, and task-id format before writing anything. If both a `TASKS.md` and a Plane project are plausible, ask one focused question instead of guessing.

## 3. Scope the task

1. **Understand the request.** If the desired outcome is unclear, ask one to three objective questions. Do not invent scope.
2. **Locate the files.** Read the relevant code paths; confirm the files exist and understand how the area works today.
3. **Choose the label and priority** (Plane) or the section placement (`TASKS.md`). Use the closest existing label; create a new label only when no existing label fits.
4. **Write the description** using the backend's template from `references/board-formats.md`. Always include:
   - Context with real file paths.
   - Problem, Objective, Cases (with edge cases), Functionalities, Scope, and Acceptance criteria.
   - Personas and Prototype / Wireframe for UI tasks only.

Acceptance criteria must be verifiable and traceable to each functionality and edge case; `validate-task` will check exactly those items.

## 4. Write the task

Follow the backend section in `references/board-formats.md`:

- **Plane:** create the work item in `Todo`, apply labels and priority, then post a `[create-task]` comment with the scoping decision and assumptions.
- **TASKS.md:** append the next numbered block with `Status: todo`, `Scope:`, and `Acceptance criteria:`; add a `[create-task]` note when an assumption must survive the session.

## 5. Handoff

Print the created id and a one-line scope summary, then:

```
Next: refine-task <id>
```

Do not start implementation in this skill.

## Gotchas

These are facts the skill gets wrong without being told. Highest-value section to keep current. When the agent makes a mistake you correct, add it here.

- **One backend per task.** Plane and `TASKS.md` are not synced. Never create a work item in both for the same request.
- **Ids are stable.** `TASKS.md` numbers and Plane identifiers are never renumbered or reused. Append only.
- **Scope, do not implement.** File reads are for scoping; code changes belong to `execute-task`.
- **Acceptance criteria are the contract.** If `validate-task` cannot check it, it is a note, not a criterion.
- **Scope against real files.** A task citing paths that do not exist will be rewritten by `refine-task` before it can be executed.
- **`TASKS.md` is the portfolio default.** Only reach for Plane when the repo has a `ROADMAP` project or the user names it.
- **Never recreate a task that a refinement already fixed.** Search the board before writing, so a retry does not duplicate the item.

## Guardrails

- Never create a task without real file paths; every scope step must cite something real in the repo.
- Never mark a task `Done` or `In Progress` here.
- Never rewrite unrelated `TASKS.md` blocks or renumber existing tasks.
- Never create a Plane label, project, or state when an existing one fits.
- When the request is only an investigation with no implementation, use `research-spike` instead.

## Interdependencies

| Skill | Nature | Coupling |
| --- | --- | --- |
| `refine-task` | invokes | by name (slash) |
