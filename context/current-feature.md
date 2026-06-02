# Current Feature

<!-- Feature Name -->

Admin page — password-protected editor for every dynamic value in `config.json`, with the ability to add new materials and save back to disk.

Spec: @context/features/scheduling-wizard-admin-spec.md

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- Build a `/admin` page styled to match the wizard (light + cream, gold/tan accent, no drop shadows).
- Gate access behind a password (no public mockup — keep the gate simple).
- Editable sections covering every dynamic field in `config.json`:
  - `baseLeadTimes` per project segment (builder, contractor-renovator, retail, commercial)
  - `materialModifiers` (edit existing rows + add new with id/label/description/addedWeeks/requiresApproval)
  - `sizeThresholds` (label, minValue, requiresApproval)
  - `preJobWonBuffer` (defaultWeeks + options list)
  - `approvalTriggers` (boolean flags)
- "Save" button writes the edited config back to `config.json` via a Server Action and bumps `meta.lastUpdated` + `meta.version`.
- Wire the existing cog icon in `WizardHeader` to navigate to `/admin`; admin page provides a "Back to wizard" link to return to Main.

## Notes

<!-- Any extra notes -->

- **Auth approach to confirm before coding**: simplest is a single shared password stored in `ADMIN_PASSWORD` env var, checked by a Server Action that sets an HTTP-only cookie (works locally + in prod, no DB). The project-overview.md tech stack mentions NextAuth v5 (email + Gmail) but no auth is wired today — full NextAuth is overkill for a single admin gate. Recommend the env-var-password approach unless user wants full NextAuth.
- File writes must run server-side only — use a Server Action (`src/actions/config.ts`) that reads the request, validates the payload, writes `config.json` atomically (write to temp file + rename), and revalidates the wizard route.
- Validation rules: weeks ≥ 0, project sizes > 0, material `id` must be unique kebab-case, drop empty rows on save.
- Concurrent-edit risk is low (single admin) — no need for optimistic locking; just write-last-wins with a clear "saved at" timestamp shown after save.
- Match the wizard's card visual language (cream + 2px primary border for active/selected sections) — see [[selected-card-style]].

## History

<!-- Keep this updated. Earliest to latest -->

- Project setup and boilerplate cleanup
- Renamed default branch from `master` to `main`
- Committed initial setup: `chore: initial next.js and tailwind setup`
- Added GitHub remote `origin` and generated an SSH key for authentication
- Pushed `main` to GitHub
- Created `config.json` (calculation variables) + aligned types in coding-standards.md, on branch `feature/config-json` — pending commit/merge
- Built Project Details wizard screen (step 1): wizard shell (header + cog, 4-step indicator, persistent summary bar), required-field validation, live $80K approval warning, and running lead-time estimate; on branch `feature/project-details`
- Switched app design to light + cream with gold/tan accent; updated coding-standards.md and project-overview.md from the former dark-mode-first convention
- Built Materials wizard screen (step 2): 2-column card grid rendered dynamically from `config.json` materialModifiers, toggle-to-select with gold/tan highlight, per-card description + added-weeks badge + approval pill, live "added time" header and running estimate via the persistent summary bar; added `description` field to MaterialModifier and refined labels to match the screenshot — on branch `feature/materials`, merged to `main`
- Built Timeline wizard screen (step 3): single-select Pre-Job Won buffer cards rendered from `config.json` `preJobWonBuffer.options` (extended schema with `options[]` of `{ weeks, label, description }`, dropped unused `minWeeks`/`maxWeeks`), cream-bg + thicker primary border highlight, Rush Job toggle, and "What happens after Job Won?" info panel; buffer feeds into `previewLeadTimeWeeks` so the running estimate reflects the chosen buffer — on branch `feature/timeline`, merged to `main`
- Built Results wizard screen (step 4): Job Folder Summary header, three breakdown cards (Base / Materials / Pre-Job Won Buffer), three date cards (Contract Sign / Handoff / Estimated Install with the Handoff card highlighted), and a Total Lead Time card with breakdown text; added `calculateInstallDate` to `src/lib/calculation.ts` returning the full breakdown + approval reasons (size threshold, material `requiresApproval`, rush job); removed `capacityAdjustment` from the schema/calc per spec (folded into base lead times); added Start Over (wizard reset), Copy Summary (clipboard), and Export PDF (dynamic-import `html2canvas-pro` + `jspdf`, captures only the results section) action buttons — on branch `feature/results`, merged to `main`
- Built Admin page (`/admin`): password-gated editor for every dynamic field in `config.json` — base lead times per segment, material modifiers (add/remove/edit), size thresholds, Pre-Job Won buffer (default + options), and approval triggers. Auth is a single `ADMIN_PASSWORD` env var + HTTP-only cookie; helpers live in `src/lib/admin-auth.ts` (`server-only`), form actions in `src/actions/admin-auth.ts`. Save action (`src/actions/config.ts`) writes via `writeSchedulingConfig` (atomic temp-file + rename) and auto-bumps `meta.version` + `meta.lastUpdated`. Cog icon in `WizardHeader` routes to `/admin`, admin page has "Back to wizard" link — on branch `feature/admin`, merged to `main`
