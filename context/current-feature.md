# Current Feature

<!-- Feature Name -->

Timeline screen — third wizard step where the designer selects the pre-Job-Won sales-process buffer (site measure + job check time) to add to the estimate.

Spec: @context/features/scheduling-wizard-timeline-ui.md

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- Build the Timeline screen (wizard step 3) per the spec and `scheduling-wizard-timeline-ui.JPG`.
- Dynamically render buffer options from `config.json` `preJobWonBuffer`.
- Single-select cards (like the Materials cards) with the chosen option highlighted in the gold/tan brand color.
- Selected buffer feeds into the running lead-time estimate via `previewLeadTimeWeeks`.
- Persistent bottom summary bar continues to update with the current estimate.

## Notes

<!-- Any extra notes -->

- `preJobWonBuffer` currently exposes `minWeeks`, `maxWeeks`, and `defaultWeeks` — confirm whether to render those three as fixed card options or extend the schema to a `bufferOptions[]` array (closer to how `materialModifiers` works).
- Reuse the existing wizard shell (header + cog, 4-step indicator, persistent summary bar) and card visual treatment from `MaterialsStep`.
- Default the selection to `preJobWonBuffer.defaultWeeks` on first load so the running estimate stays accurate before the user interacts.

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
