# Skills Folder

Skill definitions (one folder per skill, each containing a `SKILL.md`) live under `.agents/skills/`.

**Personal workspace**: `.agents/skills/<skill-name>/SKILL.md`

Do not create skill folders under `.opencode/` or `.github/`. The `.agents/skills/` path is the canonical location.

## Task workflow

The development workflow is a four-phase loop backed by one of two task boards:

```
create-task -> refine-task -> execute-task -> validate-task
                                      ^            |
                                      |            | pass
                                      +------------+----> commit
                                        fail
```

- **Plane** — used by the roadmap repo. Tasks are Plane work items, and comments carry cross-agent memory.
- **`TASKS.md`** — used by the portfolio and similar repos. Tasks are numbered Markdown blocks with `Scope`, `Acceptance criteria`, and `Execution notes`.

Both formats share the same phase contract and the same description template. The backend mechanics live in [`create-task/references/board-formats.md`](create-task/references/board-formats.md); load it once at the start of any phase.

`validate-task` is the gate: it closes the task and hands off to `commit` only when every acceptance criterion and required check passes. A failure returns the task to `execute-task` with a `Pending validation` list.

## Skills inventory

| Skill | What it does | Triggers |
| --- | --- | --- |
| `apply-github-ruleset` | Apply GitHub ruleset + CODEOWNERS to a target repo | "onboard a repo", "refresh rules" |
| `building-components` | Accessible UI component methodology and design-token guidance | "build component", "design tokens" |
| `commit` | Create commits with ≤30-char titles and single-line body paragraphs | "commit", "write a commit message" |
| `create-pr` | Open a PR with structured description, file tree, and commit list | "open a PR", "create a pull request" |
| `create-task` | Create a scoped task in Plane or `TASKS.md` | "create a task", "add to TASKS.md" |
| `cve-scan` | Dependency, secret, dangerous-pattern, and task/proposal security checks | "run security audit", "CVE scan" |
| `execute-task` | Implement a Plane or `TASKS.md` task and record execution notes | "execute the task", "implement the task" |
| `fix-pr-review-comments` | Address per-commit PR review comments with fixup commits | "fix the review comments", "address PR feedback" |
| `make-interfaces-feel-better` | Review UI for polish: typography, surfaces, motion, icons | `/make-interfaces-feel-better` |
| `new-frontend` | Scaffold a new frontend from `frontend-boilerplate/` with the shared UI pattern (Base* primitives, 24 light/dark color themes) | `/new-frontend`, "new frontend project", "scaffold frontend" |
| `ponytail` | Force the laziest solution that actually works | "ponytail", "be lazy", "simplest solution" |
| `pr-review-comments` | Post per-commit PR review comments anchored to SHA | "review this PR commit-by-commit" |
| `recruiter-message` | Draft a recruiter reply or outreach from the CV and role context | "reply to this recruiter", "outreach for this role" |
| `refine-task` | Re-check a task against current code and update its scope | "refine the task", "the task is stale" |
| `research-spike` | Investigate a topic and produce a synthesis note | "investigate X", "research this topic" |
| `skill-authoring` | Create or update a reusable SKILL.md | "create a skill", "author a new skill" |
| `skill-retirement` | Deprecate, archive, or remove a skill | "retire this skill", "remove a skill" |
| `skill-sessions` | Emit structured chat timelines and per-session reports | (loaded by task skills internally) |
| `skills-audit` | Audit all skills for spec compliance | "audit skills", "review the skills" |
| `update-pr-description` | Regenerate an open PR body from current commits | "refresh PR description", "update the PR body" |
| `validate-task` | Validate acceptance criteria and close or return a task | "validate the task", "confirm the task" |

## Folder structure

```
.agents/skills/
├── README.md
├── apply-github-ruleset/
│   └── SKILL.md
├── building-components/
│   ├── SKILL.md
│   └── references/
│       └── polish.mdx
├── commit/
│   ├── SKILL.md
│   ├── references/
│   │   └── commit-style.md
│   └── scripts/
│       └── verify-commit.py
├── create-pr/
│   ├── SKILL.md
│   └── references/
│       └── pr-style.md
├── create-task/
│   ├── SKILL.md
│   └── references/
│       └── board-formats.md
├── cve-scan/
│   ├── SKILL.md
│   ├── assets/
│   │   └── patterns.json
│   ├── references/
│   │   └── cve-methodology.md
│   └── scripts/
│       ├── format-report.mjs
│       ├── full-audit.mjs
│       ├── scan-deps.mjs
│       ├── scan-proposal.mjs
│       └── scan-staged.mjs
├── execute-task/
│   └── SKILL.md
├── fix-pr-review-comments/
│   └── SKILL.md
├── make-interfaces-feel-better/
│   ├── SKILL.md
│   └── assets/
│       └── openai.yaml
├── new-frontend/
│   ├── SKILL.md
│   └── scripts/
│       └── scaffold.mjs
├── ponytail/
│   └── SKILL.md
├── pr-review-comments/
│   └── SKILL.md
├── recruiter-message/
│   ├── SKILL.md
│   └── references/
│       ├── application-answers.md
│       └── stated-answers.md
├── refine-task/
│   └── SKILL.md
├── research-spike/
│   └── SKILL.md
├── skill-authoring/
│   ├── SKILL.md
│   └── references/
│       ├── skill-creation-practices.md
│       ├── skill-description-quality.md
│       └── skill-format-spec.md
├── skill-retirement/
│   └── SKILL.md
├── skill-sessions/
│   ├── SKILL.md
│   ├── assets/
│   │   └── skill-session-event.schema.json
│   ├── references/
│   │   └── skill-session-schema.md
│   └── scripts/
│       ├── append-event.mjs
│       ├── format-sessions.mjs
│       ├── render.mjs
│       └── tests/
│           ├── format-sessions.test.mjs
│           └── render.test.mjs
├── skills-audit/
│   ├── SKILL.md
│   ├── references/
│   │   └── audit-checklist.md
│   └── scripts/
│       ├── audit-all.mjs
│       └── validate-skill.mjs
├── update-pr-description/
│   └── SKILL.md
└── validate-task/
    └── SKILL.md
```

## Subfolder conventions

| Subfolder | Use when |
| --- | --- |
| `references/` | Long-form docs, methodology notes, checklists the body links to |
| `scripts/` | Executable helpers invoked by the body; test files MAY live under `scripts/tests/` |
| `assets/` | Static data files: JSON catalogs, JSON schemas, eval fixtures |

A skill SHOULD be flat when it fits entirely in `SKILL.md`. See `skill-authoring/references/skill-format-spec.md` → `## Subfolder Conventions` for the full decision table.

**Extra-structure policy**: Nested subfolders inside allowed top-level folders (e.g., `scripts/tests/`) are permitted when they serve a specific purpose and do not duplicate a top-level folder function. Document the justification in the skill body.

## Skill interdependency graph

```
task workflow
  create-task
    └── refine-task
          └── execute-task
                └── validate-task
                      ├── commit            (pass)
                      └── execute-task      (fail)

shared task-board adapter
  create-task/references/board-formats.md
    used by create-task, refine-task, execute-task, validate-task

shared recruiter facts
  recruiter-message/references/stated-answers.md
    used by recruiter-message, job-form-filler (agent)
  recruiter-message/references/application-answers.md
    used by job-form-filler (agent)

execute-task
  ├── building-components   (loads, bounded)
  ├── skill-authoring       (loads, bounded)
  └── ponytail              (loads, bounded)

validate-task
  └── commit                (invokes on pass)

commit
  └── cve-scan              (invokes by path)

new-frontend
  └── building-components   (loads, bounded)

create-pr
  └── commit                (mentions)

pr-review-comments
  ├── fix-pr-review-comments (mentions)
  └── cve-scan               (mentions)

fix-pr-review-comments
  └── pr-review-comments     (mentions)

skills-audit
  └── skill-authoring        (mentions)

skill-retirement
  ├── skill-authoring        (mentions)
  └── skills-audit           (mentions)

research-spike
  └── skill-authoring        (references)
```

Every skill documents its interdependencies in a `## Interdependencies` section in its `SKILL.md` body.

## Conventions and references

- **Spec**: `skill-authoring/references/skill-format-spec.md` — on-disk layout, frontmatter fields, subfolder allowlist, extra-structure policy, interdependency declaration format
- **Description quality**: `skill-authoring/references/skill-description-quality.md` — trigger-oriented description rules
- **Body conventions**: `skill-authoring/references/skill-creation-practices.md` — recommended sections, script/asset usage, eval-driven validation
- **Spec compliance**: `skills-audit/scripts/audit-all.mjs` — run after authoring or modifying a skill

## `.opencode/skills/` policy

`.opencode/skills/` should not exist in this workspace. Skills belong in `.agents/skills/`. If a stale skill directory appears under `.opencode/`, move supported content into `.agents/skills/` and remove the stale copy.
