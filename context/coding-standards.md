# 📐 Coding Standards — Scheduling Wizard

> Conventions and standards for building the Scheduling Wizard internal application. These rules apply across all features: the designer-facing wizard, the admin config editor, and the calculation engine.

---

## 🔷 TypeScript

- ✅ **Strict mode enabled**
- 🚫 **No `any` types** — use proper typing or `unknown`
- 📋 Define interfaces for all props, API responses, and data models
- 🎯 Use type inference where obvious, **explicit types where helpful**

### Project-Specific Types

Critical domain types live in `src/types/` and should be the single source of truth:

```ts
// src/types/project.ts
export type ProjectType =
  | "builder"
  | "contractor-renovator"
  | "retail"
  | "commercial";

export interface ProjectInput {
  name: string;
  size: number; // dollars
  contractSignDate: Date;
  siteMeasureDate: Date;
  projectType: ProjectType;
  specialMaterials: SpecialMaterial[];
}

// src/types/config.ts
export interface MaterialModifier {
  id: SpecialMaterial;
  label: string;
  addedWeeks: number;
  requiresApproval: boolean;
}

export interface SchedulingConfig {
  baseLeadTimes: Record<ProjectType, number>; // in weeks
  materialModifiers: MaterialModifier[];
  sizeThresholds: SizeThreshold[];
  capacityAdjustment: number;
}
```

---

## ⚛️ React

- 🔧 **Functional components only** (no class components)
- 🪝 Use hooks for state and side effects
- 🎯 Keep components focused — **one job per component**
- ♻️ Extract reusable logic into custom hooks

### Project-Specific Hook Patterns

Custom hooks live in `src/hooks/` and are prefixed with `use`:

- `useWizardState()` — manages the multi-step wizard flow and answers
- `useSchedulingConfig()` — reads `config.json` and exposes modifier lookups
- `useInstallDateCalculation()` — derives the estimated install date from inputs

---

## ▲ Next.js

- 🖥️ **Server components by default**
- 🌐 Only use `'use client'` when needed (interactivity, hooks, browser APIs)
- ⚡ Use **Server Actions** for form submissions and simple mutations (the wizard's primary path)
- 🔌 Use **API routes** when you need:
  - Webhooks (Stripe, GitHub, etc.)
  - File uploads with progress tracking
  - Long-running operations
  - Specific HTTP status codes or headers
  - Endpoints for future mobile/CLI clients
  - Third-party integrations
- 📦 Otherwise, fetch data directly in server components
- 🔀 Dynamic routes for item/collection pages

### Wizard-Specific Guidance

The wizard itself is **highly interactive** (multi-step state, dynamic question paths), so the wizard shell will be a client component. **Admin config reads/writes** should use Server Actions to keep `config.json` access server-side.

---

## 🎨 Tailwind CSS v4

> **⚠️ CRITICAL**: We are using Tailwind CSS v4, which uses CSS-based configuration.

- 🚫 **DO NOT** create `tailwind.config.ts` or `tailwind.config.js` files (those are for v3)
- ✅ All theme configuration must be done in CSS using the `@theme` directive in `src/app/globals.css`
- 🎨 Use CSS custom properties for colors, spacing, etc.
- 🚫 No JavaScript-based config allowed

### Example v4 configuration

```css
@import "tailwindcss";

@theme {
  --color-primary: oklch(0.78 0.09 80); /* gold/tan brand accent */
  --color-background: oklch(0.97 0.006 80); /* light + cream, matches company site */
  --color-surface: oklch(0.995 0.003 80); /* white cards, consistent across all screens */
}
```

> 💡 **Project convention**: The `--color-background` value must be consistent across every screen (login, wizard, admin, results) per the established UI standard.

---

## 📂 File Organization

```
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── wizard/page.tsx
│   ├── admin/page.tsx              # cog-icon target
│   └── globals.css                 # Tailwind v4 @theme lives here
├── components/
│   ├── wizard/                     # WizardStep, QuestionCard, ResultGrid
│   ├── admin/                      # ConfigEditor, ModifierRow
│   └── ui/                         # shadcn/ui primitives
├── actions/
│   ├── config.ts                   # read/write config.json
│   └── calculation.ts              # install date calculation
├── lib/
│   ├── calculation.ts              # pure calc logic (unit-testable)
│   └── config-store.ts             # config.json read/write helpers
├── hooks/                          # useWizardState, etc.
└── types/                          # ProjectInput, SchedulingConfig, etc.
```

| Type           | Location                                     |
| -------------- | -------------------------------------------- |
| Components     | `src/components/[feature]/ComponentName.tsx` |
| Pages          | `src/app/[route]/page.tsx`                   |
| Server Actions | `src/actions/[feature].ts`                   |
| Types          | `src/types/[feature].ts`                     |
| Lib / Utils    | `src/lib/[utility].ts`                       |
| Custom Hooks   | `src/hooks/[hookName].ts`                    |

---

## 🏷️ Naming

| Item               | Convention                     | Example                   |
| ------------------ | ------------------------------ | ------------------------- |
| Components         | PascalCase                     | `WizardStep.tsx`          |
| Files              | Match component, or kebab-case | `install-date-calc.ts`    |
| Functions          | camelCase                      | `calculateInstallDate()`  |
| Constants          | SCREAMING_SNAKE_CASE           | `DEFAULT_LEAD_TIME_WEEKS` |
| Types / Interfaces | PascalCase (no prefix)         | `ProjectInput`            |
| Custom Hooks       | camelCase, `use` prefix        | `useWizardState`          |

---

## 💅 Styling

- 🎨 **Tailwind CSS** for all styling
- 🧩 Use **[shadcn/ui](https://ui.shadcn.com/)** components where applicable
- 🚫 No inline styles
- ☀️ **Light + cream design first** — match the company website aesthetic (cream/off-white background, white cards, gold/tan accent)

### Project UI Conventions

These apply across **every** screen in the Scheduling Wizard:

- 🚫 **No drop shadows** anywhere
- 🎨 **Consistent background color** across the entire app
- ⚙️ **Admin settings** accessed via a cog icon in the corner
- 🔙 Login and admin screens both navigate back to **Main**
- 📊 **Result cards**: first three in a grid, total lead time emphasized below, plus an equal-size card for added capacity weeks

---

## ⚠️ Error Handling

- 🔒 Use **try/catch** in Server Actions
- 📤 Return `{ success, data, error }` pattern from actions
- 🍞 Display user-friendly error messages via **toast**

### Standard Action Return Shape

```ts
type ActionResult<T> =
  | { success: true; data: T; error?: never }
  | { success: false; data?: never; error: string };
```

### Wizard-Specific Cases to Handle

- 🛑 `config.json` is missing or malformed → fall back to safe defaults and surface an admin warning
- 📅 Site measure date is before contract sign date → validation error
- 💰 Negative or zero project size → validation error
- 🪵 Selected special material doesn't exist in config → ignore gracefully, log warning

---

## ✨ Code Quality

- 🧹 **No commented-out code** unless specified
- 🚫 No unused imports or variables
- 📏 Keep functions under **50 lines** when possible
- 🧪 The calculation engine in `src/lib/calculation.ts` should be **pure and unit-testable** — no I/O, no dates from `new Date()` inside the calc itself (pass them in)

---

## 📊 Task Estimation Convention

When breaking down work for this project:

- 🎯 **1 focus point = 30 minutes**
- ✂️ Break tasks into subtasks with **measurable outcomes**
- 📝 Use a progressive checklist-style approach for tracking
