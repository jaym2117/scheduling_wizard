# Current Feature

<!-- Feature Name -->

Results screen — final wizard step that surfaces the estimated install date, supporting breakdown cards, and a PDF export of the results.

Spec: @context/features/scheduling-wizard-results-spec.md

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- Build the Results screen (wizard step 4) per the spec and `scheduling-wizard-results-ui.JPG`.
- Surface the estimated install date plus the supporting result cards (per `project-overview.md`: three top cards in a grid, total lead time emphasized below, plus an equal-size card for added capacity weeks).
- Add a functional "Export to PDF" button that produces a clean PDF containing only the results section — no nav header, step indicator, or footer buttons.
- Fold the existing `capacityAdjustment` into base lead times so it is no longer a separate calculation input (per spec: "capacity adjustment is no longer needed and we will set that as a part of the base lead time").

## Notes

<!-- Any extra notes -->

- The full install-date calculation lives outside `src/lib/calculation.ts` today (only `previewLeadTimeWeeks` exists). This step needs a real `calculateInstallDate` that returns a `Date` plus the per-component breakdown for the result cards.
- Surface approval triggers on the results: ≥ $80K size threshold, any selected modifier with `requiresApproval`, and `rushJob === true`.
- Pick a PDF approach: render-the-DOM (`html2canvas` + `jsPDF`) is quickest for matching the on-screen design; `@react-pdf/renderer` gives a cleaner native PDF but is a parallel layout to maintain. Confirm preference before adding the dep.
- Remove `capacityAdjustment` from `SchedulingConfig` + `previewLeadTimeWeeks` once base lead times absorb it.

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
