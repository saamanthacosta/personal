# Personal Workspace Docs

Workspace-level notes, conventions, and rules for the `Personal/` repository. Skill-specific documentation lives next to each skill under `.agents/skills/<skill>/`.

## Layout

- `workspace.md` — rules for `personal.code-workspace` and how new git projects are added at the root.
- `cve-reports/` — generated security scan reports and the trend dashboard.
- `usergems-morning-digest/` — design doc, schema, and email preview for the UserGems interview take-home.
- Skill-level docs and helper scripts (see `.agents/skills/README.md` for the library layout and naming rules):
  - `../.agents/skills/create-task/references/board-formats.md` — Plane and `TASKS.md` task-board adapter for the create → refine → execute → validate workflow
  - `../.agents/skills/create-pr/references/pr-style.md`
  - `../.agents/skills/commit/references/commit-style.md`
  - `../.agents/skills/cve-scan/references/cve-methodology.md`
  - `../.agents/skills/recruiter-message/references/stated-answers.md` — canonical availability, timezone, and compensation answers shared by the `recruiter-message` skill and the `job-form-filler` agent
  - `../.agents/skills/recruiter-message/references/application-answers.md` — bilingual (en / pt-BR) letter of presentation, AI opinion, and experience story used by the `job-form-filler` agent

## Conventions

- New top-level git projects added to `Personal/` must be registered in `personal.code-workspace` (see `workspace.md`).
- Commit messages follow the format documented in `../.agents/skills/commit/references/commit-style.md` and enforced by the `commit` skill.