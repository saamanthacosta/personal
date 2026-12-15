---
name: execute-task
description: >-
  Use /execute-task to implement a Plane or TASKS.md task: read its scope, edit the code, run the repo checks, and record execution notes. Triggered by "/execute-task <id>". Hands off to validate-task.
license: MIT
compatibility: Requires git. The Plane backend requires the Plane MCP tools; the TASKS.md backend requires a TASKS.md file.
metadata:
  author: personal
  version: "1.0"
---

# Execute Task

Implements an already-scoped task in the repository, runs the project's real checks, and leaves the task ready for `validate-task`.

## Inputs

- `id` (required): a Plane identifier such as `ROADMAP-12`, or a `TASKS.md` task number.
- `backend` (optional): `plane` or `tasks-md`. Inferred per `../create-task/references/board-formats.md` §1.
- `path` (optional): `TASKS.md` path. Defaults to the repo root.

## 1. When to use

- The user wants the code of an existing task implemented.
- `validate-task` failed and looped the task back for another execution pass.

Do not use it to create a task or to validate one.

## 2. Fetch and mark in progress

Load `../create-task/references/board-formats.md` once. Fetch the task and its history, then move it to the in-progress state:

- **Plane:** update the state to `In Progress`.
- **TASKS.md:** set `Status: in-progress`.

If the task is already `Done` or `Cancelled`, stop and ask before reopening it.

## 3. Read the code before touching it

Open every file named in the scope and enough surrounding code to understand the real context. Do not edit blindly. If the scope is ambiguous or no longer matches the code, stop and suggest `refine-task <id>`.

## 4. Implement the scope

Work through the `<h2>Scope</h2>` or `Scope:` bullets in order:

- Prefer surgical edits and existing patterns.
- Create new files, migrations, routes, or components only when the scope calls for them.
- Keep the change inside the task's scope; record adjacent findings instead of fixing them here.
- When a specialist skill applies, load it as bounded guidance and return control afterward:

| Specialist | Load when the task… |
| --- | --- |
| `building-components` | builds or changes UI components, design tokens, or accessibility behavior. |
| `skill-authoring` | creates or updates a skill under `.agents/skills/`. |
| `ponytail` | looks over-engineered; use it to challenge the approach before writing more code. |

Specialist completion is not task completion. The task still needs verification and `validate-task`.

## 5. Run the repository checks

Discover the real commands before running them:

1. `package.json` scripts: `lint`, `typecheck`, `test`, `build`, `security`.
2. `Makefile` / `Justfile` targets with the same names.
3. `pyproject.toml`, `Cargo.toml`, `go.mod`, or equivalent.
4. `docs/` or CI workflows that declare the canonical checks.

Record each command and its exit status. Fix failures caused by the task; do not invent commands or add a test framework the repo does not use.

## 6. Record execution notes

Summarize what changed, which files were touched, the check results, and what `validate-task` should focus on. Include caveats and any out-of-scope findings.

- **Plane:** post a `[execute-task]` comment.
- **TASKS.md:** update or add `  - Execution notes: [execute-task] ...`.

## 7. Handoff

Do not mark the task `Done`. Print:

```
Next: validate-task <id>
```

## Guardrails

- Never mark a task `Done`; validation owns that transition.
- Never commit from this skill; commit happens after validation passes.
- Never widen the scope silently. If the implementation needs a different scope, loop back to `refine-task`.
- Never `git add -A` or `git add .`; leave staging to `commit`.
- Never run destructive git operations or rewrite history.

## Interdependencies

| Skill | Nature | Coupling |
| --- | --- | --- |
| `create-task` | references | by path |
| `refine-task` | mentions | by name (slash) |
| `validate-task` | invokes | by name (slash) |
| `building-components` | loads | by name (bare) |
| `skill-authoring` | loads | by name (bare) |
| `ponytail` | loads | by name (bare) |
