---
name: validate-task
description: Use /validate-task to check a Plane or TASKS.md task against its acceptance criteria, run the repo checks, and close it. Triggered by "/validate-task <id>". Passes to commit; failures loop back to execute-task.
license: MIT
compatibility: Requires git. The Plane backend requires the Plane MCP tools; the TASKS.md backend requires a TASKS.md file. UI validation may use a browser.
metadata:
  author: personal
  version: "1.0"
---

# Validate Task

Checks whether the implementation satisfies the task's acceptance criteria, then either closes the task and hands off to `commit`, or returns it to `execute-task` with the pending items.

## Inputs

- `id` (required): a Plane identifier such as `ROADMAP-12`, or a `TASKS.md` task number.
- `backend` (optional): `plane` or `tasks-md`. Inferred per `../create-task/references/board-formats.md` §1.
- `path` (optional): `TASKS.md` path. Defaults to the repo root.
- `visual` (optional): `yes`, `no`, or `auto`. Defaults to `auto` — run the visual layer only for UI tasks.

## 1. When to use

- After `execute-task`, to confirm the task is ready.
- After a failed validation loop, to re-check the fixes.

Do not use it to implement or fix code.

## 2. Fetch the task and execution notes

Load `../create-task/references/board-formats.md` once. Fetch the task, its acceptance criteria, and the latest execution notes. The execute summary tells you which files changed and where to focus.

## 3. Layer 1 — acceptance criteria

Go through the acceptance criteria one by one. For each item, verify the code and/or behavior and mark it pass or fail. Do not accept a criterion just because the code "looks right"; point to the concrete evidence.

## 4. Layer 2 — automated checks

Run the repository's real commands discovered by `execute-task` or in the repo:

1. `package.json` scripts: `lint`, `typecheck`, `test`, `build`.
2. `Makefile` / `Justfile`, `pyproject.toml`, `Cargo.toml`, `go.mod`, or equivalent.
3. CI workflows or `docs/` that declare the canonical checks.

Record each command and its exit status. Do not invent `test` scripts or frameworks the repo does not use.

## 5. Layer 3 — visual flow (UI tasks only)

When the task touches visible UI and `visual` is not `no`:

1. Start the app with the repo's documented dev command.
2. Use the available browser tooling to verify the criterion on the real screen at the relevant breakpoints.
3. Capture the relevant state as evidence when useful.
4. Close the browser or dev server you started.

If browser tooling is unavailable, record the gap as a failed or unverified criterion rather than guessing.

## 6. Decide

**All criteria pass and checks are green** → close the task:

- **Plane:** set state `Done`; post a `[validate-task]` comment with the ✅ checklist, check results, and evidence.
- **TASKS.md:** set the checkbox to `[x]`, set `Status: done`, and record `  - Execution notes: [validate-task] ...`.

Then hand off:

```
Next: commit
```

**Any criterion fails or a check is red** → do not fix it here:

- **Plane:** set state `Todo`; post a `[validate-task]` comment with the ❌ checklist and pending items; add a `<h2>Pending validation</h2>` section to the description.
- **TASKS.md:** keep `[ ]`, set `Status: blocked`, and add `  - Pending validation:` bullets with the failed items.

Then hand off:

```
Next: execute-task <id>
```

The loop repeats until validation passes or the user cancels the task.

## 7. Report

Report the criteria table (pass/fail), the check results, the visual evidence (or the gap), and the task's final state. For a pass, include the commit handoff; for a failure, include the exact items `execute-task` must address.

## Guardrails

- Never mark a task `Done` unless every acceptance criterion passes and every required check is green.
- Never "fix" code in this skill; document the failure and return it to execution.
- Never accept "it should be fine" as evidence; cite the screen, command output, or file/line.
- Never skip the visual layer for a UI task without recording the reason.
- Never commit from this skill; the `commit` skill owns staging, message format, and the commit itself.

## Interdependencies

| Skill | Nature | Coupling |
| --- | --- | --- |
| `create-task` | references | by path |
| `execute-task` | invokes | by name (slash) |
| `commit` | invokes | by name (slash) |
