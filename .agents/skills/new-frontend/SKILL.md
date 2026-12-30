---
name: new-frontend
description: >-
  Use /new-frontend when starting a new frontend or React app ("new frontend
  project", "new React project", "start a frontend", "scaffold frontend"). Copies
  the workspace frontend-boilerplate so every project begins with the Base*
  components, semantic tokens, breakpoints, contrast checks, and 24 light/dark
  color themes (blue, green, red, yellow, orange, pink, purple, black/grey).
license: MIT
compatibility: Local machine skill — requires the Personal workspace with frontend-boilerplate/.
metadata:
  author: personal
  version: "0.1"
---

# New Frontend

Scaffold every new frontend React project from `frontend-boilerplate/` instead of starting from an empty Vite template. The boilerplate already contains the shared UI pattern: 25 accessible `Base*` primitives, semantic color tokens, breakpoint tokens, light/dark/system mode, 24 color themes (8 families × Soft/Classic/Bold), reusable theme controls/panel, a living showcase, and automated theme/pattern/axe checks.

## Inputs

- **target directory** (required): where the new project lives. Ask only if it is unclear; default to a kebab-case name the user mentions.
- **package name** (optional): lowercase npm name. Defaults to the target folder name sanitized to kebab-case.
- **framework** (optional): `react`, `vue`, or `both` (default). `react` prunes the Vue app, deps, tests, and config; `vue` prunes React and promotes `vue.html` to `index.html` so the Vue app is served at `/`.

## Workflow

1. Resolve the workspace root as four levels above this skill's `scripts/` folder (normally `/Users/sam/Personal`). Confirm `frontend-boilerplate/package.json` exists.
2. Run the scaffold script from the workspace root:

   ```bash
   node .agents/skills/new-frontend/scripts/scaffold.mjs <target-dir> --name <package-name> --framework react
   ```

   The script copies the template (excluding `node_modules`, `dist`, `coverage`, `.git`, local `.env`/SQLite files, screenshots), renames `package.json` + `package-lock.json`, updates the `index.html` title, and with `--framework react|vue` prunes the other framework's source, tests, dependencies, scripts, and config. It refuses non-empty targets unless `--force` is passed and never touches git or the workspace registry.
3. Read the generated `README.md`, `src/styles/theme.css`, and `src/showcase/ShowcasePage.tsx` before editing UI. The showcase is the reference for composing primitives.
4. If the target is a standalone git project inside `Personal/`, follow `docs/workspace.md`: add it to `personal.code-workspace` and the root `.gitignore`. Do not commit unless the user asks.
5. Install and verify:

   ```bash
   cd <target-dir>
   cp .env.example .env
   npm install
   npm run db:deploy
   npm run check
   ```

6. Customize without breaking the contract:
   - Retune raw color values in `src/styles/theme.css`, keeping `:root` and `.dark` token names identical. Keep the 24 palette blocks paired (light + dark) and update `src/lib/palettes.ts` when adding/removing a color theme.
   - Keep the color-mode picker and palette picker wired through `ThemeProvider` / `ThemeControls` / `ThemePanel` so users can switch blue, green, red, yellow, orange, pink, purple, and black/grey families in both light and dark mode.
   - If you add/change a token used as text or a control boundary, update `PAIRS` and, for per-palette brand tokens, `PALETTE_TOKENS` in `scripts/check-theme.mjs`.
   - Change breakpoints in both `src/styles/theme.css` and `src/lib/breakpoints.ts`.
   - Register icons in `src/components/ui/icons.ts` only; render them through `BaseIcon`.
   - Replace `src/showcase/` with the product screens, composing `Base*` primitives. Do not delete the primitives, theme provider, or check scripts.
   - Keep base primitives copy-free: pass localized labels/errors/close labels from the host app.

## Guardrails

- Start from `frontend-boilerplate/`, never from scratch or by copying components out of other product repos.
- Do not introduce a second styling system or a component library that bypasses the `Base*` layer (for example raw shadcn components) without asking the user first.
- Do not weaken or remove `check:theme`, `check:patterns`, or axe tests to make a change pass; fix the UI or tokens instead.
- `BaseModal` must stay a drawer below `lg` (mobile + tablet) and a centered dialog at `lg+` (desktop).
- Do not reduce the color-theme catalog below the eight required families (blue, green, red, yellow, orange, pink, purple, black/grey) × three types, or drop the light/dark variant of any palette.
- If a new reusable primitive is needed, follow `building-components` and add its test + export.

## Completion criteria

- `npm run check` passes in the new project (typecheck, theme incl. 24 palettes in light/dark, patterns, tests, build).
- The new project has no raw hex colors, Tailwind palette utilities, or direct `lucide-react` imports outside `icons.ts`, and the theme controls remain available to users.
- The workspace registry is updated when the project is a new git folder inside `Personal/`.
- Report the created path, package name, check result, and any product-specific follow-ups.

## Interdependencies

| Skill | Nature | Coupling |
| --- | --- | --- |
| `building-components` | loads | by name (bare) |
