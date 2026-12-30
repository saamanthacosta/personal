# Task Board Formats

Shared adapter for `create-task`, `refine-task`, `execute-task`, and `validate-task`. Load this file once at the start of a run. The phase skills own the workflow; this file owns the backend-specific mechanics so Plane and `TASKS.md` stay consistent.

## Markdown writing conventions

When writing task descriptions, docs, notes, or any Markdown content, keep each prose paragraph and each list item on a single line — never hard-wrap mid-phrase or mid-sentence for visual width. Only start a new line for a new paragraph (after a blank line), a new list item or sub-item, a heading, a table row, a horizontal rule, or a fenced code block. This applies to `TASKS.md`, Plane Markdown fields, docs under `docs/`, READMEs, ADRs, and generated notes.

## 1. Choose the backend

| Signal | Backend |
| --- | --- |
| explicit `backend=plane`, or the task id looks like `ROADMAP-12` | Plane |
| explicit `backend=tasks-md`, or the task id is a number and a `TASKS.md` path is known | `TASKS.md` |
| `TASKS.md` exists at the repo root and no Plane project is named | `TASKS.md` |
| Plane MCP tools are available and a project is named (default `ROADMAP` when present) | Plane |
| neither | Ask one focused question before continuing. |

Do not guess when both a `TASKS.md` and a Plane project are plausible. State the detected backend and the task id before writing anything.

## 2. Plane backend

### Resolve the project and states

1. List projects with `plane.project(action="list")` and match `identifier` or `name`. Default to `ROADMAP` only when it exists.
2. List states with `plane.state(action="list", project_id="<id>")` and map by name: `Backlog`, `Todo`, `In Progress`, `Done`, `Cancelled`. Fall back to the state `group` (`backlog`, `unstarted`, `started`, `completed`, `cancelled`).
3. Never hardcode state UUIDs; resolve them every run.

### Read a task

- `plane.workitem(action="retrieve_by_identifier", workitem_identifier="ROADMAP-12")`
- History: `plane.workitem_comment(action="list", project_id="<id>", workitem_id="<id>")`
- Labels: `plane.label(action="list", project_id="<id>")`; create a missing label with `plane.label(action="create", project_id="<id>", name="...", color="#...")`.

### Create a task

`plane.workitem(action="create", project_id="<id>", name="[Label] Imperative summary", description_html="<...>", labels=["<uuid>"], priority="medium", state="<todo-id>")`

Do not pass `type_id` unless the project requires a non-default type.

### Update a task

`plane.workitem(action="update", project_id="<id>", workitem_id="<id>", description_html="<...>", state="<state-id>")`

Pass only the fields that change.

### Record history

`plane.workitem_comment(action="create", project_id="<id>", workitem_id="<id>", comment_html="<p>[phase] ...</p>")`

Use the prefix `[create-task]`, `[refine-task]`, `[execute-task]`, or `[validate-task]`. Comments are the cross-agent memory; read them before refining, executing, or validating.

### Description template (HTML)

```html
<p>Context: what is being asked and where it lives in the code (file paths).</p>
<h2>Problem</h2>
<p>The concrete pain point and who/what is affected.</p>
<h2>Objective</h2>
<p>The desired end state.</p>
<h2>Personas</h2>
<ul><li>...</li></ul>
<h2>Cases</h2>
<ul><li>...</li></ul>
<h2>Functionalities</h2>
<ul><li>Name — file paths — edit / check / create / delete</li></ul>
<h2>Scope</h2>
<ul><li>...</li></ul>
<h2>Acceptance criteria</h2>
<ul><li>...</li></ul>
<h2>Prototype / Wireframe</h2>
<p>ASCII sketch or reference.</p>
```

`Personas` and `Prototype / Wireframe` are for UI tasks only; omit them cleanly for non-UI work. `Cases` always includes empty, error, invalid-input, boundary, and permission/missing-data cases.

### State transitions

| Phase | Plane state |
| --- | --- |
| create | `Todo` |
| refine | `Todo` |
| execute | `In Progress` |
| validate pass | `Done` |
| validate fail | `Todo` (add a `Pending validation` section to the description) |
| task invalid | `Cancelled` |

## 3. `TASKS.md` backend

### File shape

Append new tasks at the end of the file. Use the next integer id.

```markdown
- [ ] **12. Imperative title**
  - Status: todo
  - Scope:
    - ...
  - Acceptance criteria:
    - ...
  - Execution notes: ...
```

A task block starts at a column-0 `- [ ]` or `- [x]` line and ends at the next column-0 task line or end of file. Preserve the existing style; do not reorder or renumber unrelated tasks.

### Read a task

Find the block by its number. The checkbox is the source of truth: `[ ]` is open, `[x]` is done. The optional `Status:` line carries the workflow state (`todo`, `in-progress`, `blocked`, `cancelled`); when absent, treat it as `todo`.

### Create a task

- Compute `N` as the highest existing task number + 1.
- Append the block with `Status: todo`, `Scope:`, and `Acceptance criteria:`.
- Add `  - Notes: [create-task] ...` when a scoping decision or assumption must survive the session.

### Update a task

Edit the block in place. Keep the checkbox and `Status:` line in sync:

| Phase | Checkbox | Status |
| --- | --- | --- |
| create / refine | `[ ]` | `todo` |
| execute | `[ ]` | `in-progress` |
| validate fail | `[ ]` | `blocked` |
| validate pass | `[x]` | `done` |
| task invalid | `[ ]` | `cancelled` |

Use `  - Execution notes:` for the execute summary and validation result. Use `  - Pending validation:` with a bullet list when validation fails.

### Description template (Markdown)

```markdown
  - Scope:
    - Context: what is being asked and where it lives in the code (file paths).
    - Problem: the concrete pain point and who/what is affected.
    - Objective: the desired end state.
    - Personas (UI only): ...
    - Cases: ... (include empty, error, invalid input, boundary, permission/missing data)
    - Functionalities: name — file paths — edit / check / create / delete
    - Steps: ...
  - Acceptance criteria:
    - ...
    - Prototype / Wireframe (UI only): ASCII sketch or reference.
```

The existing portfolio `TASKS.md` uses free-form `Scope:` bullets and `Acceptance criteria:` bullets. Match that style when editing an existing file rather than reformatting every task.

## 4. Handoff

| From | Success | Failure |
| --- | --- | --- |
| `create-task` | `refine-task <id>` | stop and ask |
| `refine-task` | `execute-task <id>` | cancel or stop |
| `execute-task` | `validate-task <id>` | `refine-task <id>` when scope diverges |
| `validate-task` | `commit` | `execute-task <id>` |

Print the next command in the phase output so the loop is explicit.
