# Current Feature

<!-- Feature Name -->

Project Details screen — first wizard step where the designer enters the primary project data.

Spec: @context/features/scheduling-wizard-project-details-spec.md

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- Build the Project Details screen (wizard step 1) per the spec and `scheduling-wizard-project-details-ui.JPG`.
- Fields (all mandatory): Project Name (text), Project Size ($), Project Type (select), Contract Sign Date (date).
- Block advancing to the next step until every field is filled in.
- When Project Size ≥ $80,000, show a "lead time approval required" warning.
- Persistent bottom summary bar carried forward to every wizard screen (project name, type, materials count, current estimate).
- 4-step progress indicator at top: Project Details · Materials · Timeline · Results.

## Notes

<!-- Any extra notes -->

- Project Type options come from `config.json` `baseLeadTimes` segments (`builder`, `contractor-renovator`, `retail`, `commercial`).
- The $80K threshold value lives in `config.json` (`sizeThresholds`) — read it rather than hard-coding.
- Site Measure Date is **not** on this screen; per the screenshot it belongs to a later step (Timeline). Confirm placement.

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
