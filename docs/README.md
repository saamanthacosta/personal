# Personal Workspace Docs

Workspace-level notes, conventions, and rules for the `Personal/` repository. Skill-specific documentation lives next to each skill under `.agents/skills/<skill>/`.

## Layout

- `workspace.md` — rules for `personal.code-workspace` and how new git projects are added at the root.
- `cve-reports/` — generated security scan reports and the trend dashboard.
- Skill-level docs and helper scripts (see `.agents/skills/README.md` for the library layout and naming rules):
  - `../.agents/skills/create-task/references/board-formats.md` — Plane and `TASKS.md` task-board adapter for the create → refine → execute → validate workflow
  - `../.agents/skills/create-pr/references/pr-style.md`
  - `../.agents/skills/commit/references/commit-style.md`
  - `../.agents/skills/cve-scan/references/cve-methodology.md`
  - `../.agents/skills/recruiter-message/references/stated-answers.md` — canonical personal details (preferred/legal name, DOB), availability, timezone, compensation, and logistics answers shared by the `recruiter-message` skill and the `job-form-filler` agent
  - `../.agents/skills/recruiter-message/references/application-answers.md` — bilingual (en / pt-BR where available) letter of presentation, AI opinion, experience story, why-searching text, and job-change priorities used by the `job-form-filler` agent

## Conventions

- New top-level git projects added to `Personal/` must be registered in `personal.code-workspace` (see `workspace.md`).
- Commit messages follow the format documented in `../.agents/skills/commit/references/commit-style.md` and enforced by the `commit` skill.