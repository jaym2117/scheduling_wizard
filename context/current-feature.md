# Current Feature

<!-- Feature Name -->

Materials screen — second wizard step where the designer selects special materials that add lead time to the project.

Spec: @context/features/scheduling-wizard-materials-spec.md

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- Build the Materials screen (wizard step 2) per the spec and `scheduling-wizard-materials-ui.JPG`.
- Dynamically render the material options from `config.json` `materialModifiers`.
- Selecting a material adds its `addedWeeks` to the running lead-time estimate.
- Selected materials should be visually highlighted so the designer can see what's chosen.
- The persistent bottom summary bar must continue to display and update "Materials: N selected" and the current estimate.

## Notes

<!-- Any extra notes -->

- Multi-select behavior — designers can pick zero or more materials.
- Materials flagged `requiresApproval` should surface an approval indicator (consistent with the $80K approval pattern from step 1).
- Reuse the existing wizard shell (header + cog, 4-step indicator, persistent summary bar) from the Project Details screen.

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
