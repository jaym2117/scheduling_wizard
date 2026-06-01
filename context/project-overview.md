# 🗓️ Scheduling Wizard

> An internal wizard-style application that helps designers generate accurate, project-specific install date estimates — replacing the current one-size-fits-all lead time approach.

---

## 📌 Problem & Core Idea

Today, the company communicates lead times to customers using a **single standard figure** that is updated every two weeks. This approach is too simplistic — it doesn't account for:

- 📐 **Project size** (small reno vs. full home build)
- 🪵 **Custom materials** (e.g. rift-cut white oak, curved cabinetry, oversized hoods)
- 🏗️ **Project type** (renovation, new build, retail, commercial)
- 📅 **Key milestone dates** (contract sign, site measure)

**The Scheduling Wizard solves this** by walking designers through a guided series of questions, applying configurable modifiers based on project specifics, and outputting a realistic estimated install date the designer can confidently communicate to the customer.

---

## 🔄 High-Level Flow

```mermaid
flowchart LR
    A[Designer Logs In] --> B[Enter Project Details]
    B --> C{Wizard Questions}
    C --> D[Material Modifiers]
    C --> E[Size Modifiers]
    C --> F[Project Type Modifiers]
    D --> G[Calculate Total Lead Time]
    E --> G
    F --> G
    G --> H[📅 Estimated Install Date]
    H --> I[Communicate to Customer]

    J[Admin] -.updates.-> K[(config.json)]
    K -.feeds.-> C
    K -.feeds.-> G
```

---

## 🧑‍💻 Users

| Persona         | Needs                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------- |
| 🎨 **Designer** | Everyday end user. Needs a fast, intuitive way to generate install date estimates per project. |
| ⚙️ **Admin**    | Maintains base lead times and material/modifier values via the in-app config editor.           |

---

## 📥 Project Inputs

The wizard collects the following before applying its calculation logic:

| Field              | Type         | Notes                                        |
| ------------------ | ------------ | -------------------------------------------- |
| Project Name       | Text         | Free-form identifier                         |
| Project Size       | Currency ($) | Drives size-based modifier                   |
| Contract Sign Date | Date         | Anchor for downstream timeline               |
| Site Measure Date  | Date         | Used in lead time calculation                |
| Project Type       | Select       | Renovation · New Build · Retail · Commercial |
| Special Materials  | Multi-select | Triggers additional lead-time modifiers      |

---

## 🧮 Calculation Logic

```
Estimated Install Date  =  Base Lead Time
                        +  Material Modifiers
                        +  Size Modifier
                        +  Project Type Modifier
                        ±  Capacity Adjustment
```

All modifier values live in a **`config.json`** file that admins can edit directly in the app — no code deploys required to update lead times every two weeks.

---

## ⚙️ Admin Configuration (`config.json`)

A single source of truth for all variable inputs to the calculation:

- Base lead times by project type
- Additional weeks per special material (rift-cut white oak, curved cabinetry, oversized hoods, etc.)
- Size threshold modifiers
- Capacity adjustments

Admin UI access follows the **standard cog icon in the corner** convention, with the settings screen navigating back to Main on exit.

---

## 🧱 Tech Stack

| Category     | Choice                                                           |
| ------------ | ---------------------------------------------------------------- |
| Framework    | **[Next.js](https://nextjs.org/)** (React 19)                    |
| Language     | **[TypeScript](https://www.typescriptlang.org/)**                |
| Auth         | **[NextAuth v5](https://authjs.dev/)** — email + Gmail providers |
| Config Store | `config.json` (admin-editable in-app)                            |

---

## 🎨 UI / UX Principles

- ☀️ **Light + cream design** — matches the company website aesthetic
- ✨ **Minimal, refined aesthetic** — clean lines, generous spacing
- 🚫 **No drop shadows** (per standing convention)
- 🎨 **Consistent background color** across all screens
- ⚙️ **Cog icon for admin settings** in the corner
- 🔙 Login and admin settings screens both navigate back to **Main**

### Screenshots

Refer to the screenshots below for the wizard UI. It does not have to be exact, use it as a reference.

- @context/screenshots/scheduling-wizard-project-details-ui.JPG
- @context/screenshots/scheduling-wizard-materials-ui.JPG
- @context/screenshots/scheduling-wizard-timeline-ui.JPG
- @context/screenshots/scheduling-wizard-results-ui.JPG

### Result Card Layout

Following the established convention from prior apps:

- First **three result cards** displayed in a grid
- **Total lead time** emphasized below the grid
- One **additional equal-size card** for added weeks for capacity

### 📱 Responsive

- **Primary target:** Desktop (designer workstations)
- **Secondary:** Mobile-friendly (designers occasionally use phones in the field)
- 👆 Touch-optimized icons and buttons throughout

---

## 🚀 Suggested Next Steps

1. **Define `config.json` schema** — lock in modifier categories and value ranges
2. **Wireframe the wizard flow** — confirm question order with a designer
3. **Identify base lead times** by project type for the initial config
4. **Build admin editor UI** before the calculator itself (the calculator depends on it)
5. **Estimate in focus points** (1 pt = 30 min) with measurable subtask outcomes

---

## 📂 Open Questions

- [ ] What's the full list of special materials that trigger modifiers?
- [ ] Should the wizard save project estimates for later reference, or is it stateless?
- [ ] Does the install date need to integrate with the existing Capacity-based Scheduling App?
- [ ] Who has admin access — Finance/Engineering only, or do production managers also need it?
