# 📋 Business Context — Scheduling Wizard

> Domain knowledge, business rules, and operational background for the Scheduling Wizard. Sourced from internal lead time communications. This document explains **why** the application exists and **what rules it must encode**.

---

## 🎯 Why This Application Exists

Lead time communication at Casey's has evolved through three stages, and each stage exposed a problem the next was meant to solve:

```mermaid
flowchart LR
    A["📄 Static PDF<br/>+ bi-weekly email"] --> B["🔗 Live Lead Time Doc<br/>+ bi-weekly email"] --> C["🧙 Scheduling Wizard<br/>per-project estimates"]

    A -.->|Problem:<br/>Goes stale fast| B
    B -.->|Problem:<br/>One number for all projects| C
```

| Stage             | What It Did                                       | The Gap                                                                                       |
| ----------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 📄 **Static PDF** | Detailed lead times + material modifiers + rules  | Went stale between bi-weekly updates; designers had to manually add modifiers                 |
| 🔗 **Live Doc**   | Single source of truth, updated continuously      | Collapsed to **one number per segment** — lost material modifiers and project-specific nuance |
| 🧙 **Wizard**     | Asks questions, applies modifiers, returns a date | Brings back the precision of the PDF era with the live updatability of the doc                |

**The core insight:** designers need a **project-specific** estimated install date, not a generic segment lead time. The Live Lead Time Doc gives the base; the wizard adds back the modifiers and milestone calculations the PDF used to provide.

---

## 🏗️ The Manufacturing Pipeline

Every project flows through these stages. The wizard's calculation must account for **both halves** — the sales-process half before Job Won, and the manufacturing half after.

```mermaid
flowchart LR
    A[Contract<br/>Signed] --> B[Site<br/>Measure]
    B --> C[Site Measure<br/>Adjustment]
    C --> D[Job<br/>Check]
    D --> E[🏆 Job Won<br/>Submitted to<br/>Engineering]
    E --> F[Engineering]
    F --> G[Purchasing]
    G --> H[Production]
    H --> I[📅 Install]

    subgraph sales [Designer manages — 1–2+ weeks]
        A
        B
        C
        D
    end

    subgraph mfg [Manufacturing — base lead time]
        F
        G
        H
    end
```

> ⚠️ **Critical:** Lead times begin from **Job Won (Submission to Engineering)** — not from contract signing and not from site measure. Designers are responsible for estimating the pre-Job-Won portion themselves, similar to the Decor process.

---

## 📅 Current Lead Times (as of March 5, 2026)

From the most recent operations communication:

| Segment       | Lead Time from Job Won     |
| ------------- | -------------------------- |
| 🏗️ Builders   | **7 weeks**                |
| 🔨 Renovators | **7 weeks**                |
| 🛒 Retail     | **7 weeks**                |
| ⚡ Rush Jobs  | Open for review / approval |

These values **change every two weeks** and live in the [Live Lead Time Doc](#). The wizard's `config.json` is the source the application reads — admins update it to match the Live Doc.

> 💡 **Historical note:** Previous lead times distinguished Builder/Contractor (7 weeks) from Retail (9 weeks) and broke the time down by stage (Engineering / Purchasing / Production). The current model consolidates to a single number per segment. The wizard should support **per-segment base values** as the data model — even if all segments currently share the same number, that won't stay true.

---

## 🧱 Project Segments

The wizard must ask which segment a project falls into, because base lead times differ by segment:

| Segment                       | Definition                                                              |
| ----------------------------- | ----------------------------------------------------------------------- |
| 🏗️ **Builder**                | New builds via a builder relationship                                   |
| 🔨 **Contractor / Renovator** | Renovations via a contractor or directly with renovator                 |
| 🛒 **Retail**                 | Direct-to-consumer new build or renovation                              |
| 🏢 **Commercial**             | Commercial projects (per original spec, not in current email — confirm) |

> ❓ **Open question:** The current March 2026 email lists only Builders / Renovators / Retail. The original project notes mention Commercial as a fourth type. Confirm whether Commercial still applies and what its base lead time is.

---

## 🪵 Material & Custom-Item Modifiers

These are added to the base lead time per the historical PDF. The wizard must encode every one of these in `config.json`:

| Modifier                                                         | Additional Weeks                   |
| ---------------------------------------------------------------- | ---------------------------------- |
| Rift-cut white oak                                               | **+1**                             |
| Special finishes (glaze, burnish, or distressing)                | **+1**                             |
| Grain match                                                      | **+1**                             |
| Art for Everyday (tambour panels)                                | **+1**                             |
| Oversized hoods (50"W +)                                         | **+1**                             |
| Custom stains                                                    | **+1**                             |
| Curved cabinetry                                                 | **+1**                             |
| Non-stock material                                               | **+1**                             |
| Craftsman (faceframe)                                            | **+2**                             |
| Aluminum / metal doors                                           | **+2**                             |
| Special items (beds, tables, benches, furniture)                 | **+2**                             |
| Product / samples not on display in showrooms (Door Sample Wall) | **⚠️ Requires lead time approval** |

> ❓ **Open question:** Confirm with operations whether these material modifiers still apply on top of the new simplified 7-week base. The current email doesn't mention them, but they're operationally meaningful and shouldn't be silently dropped.

---

## 💰 Project Size Rules

| Project Value         | Rule                                                     |
| --------------------- | -------------------------------------------------------- |
| < $80,000             | Standard lead times apply                                |
| ≥ $80,000 (cabinetry) | **Requires lead time approval** from Project Coordinator |

> 💡 **Wizard behavior:** When a project crosses the $80K threshold, the wizard should flag the result as **"Lead Time Approval Required"** rather than just outputting a date.

---

## ⏱️ Pre-Job-Won Buffer

Designers must **add 1–2 weeks** on top of the base lead time to account for the sales-process stages between contract signing and Job Won:

1. Site measure
2. Site measure adjustment
3. Job check
4. Won (submission to engineering)

> 💡 **Wizard behavior:** Ask the designer to estimate this buffer (default 1–2 weeks), with the option to add more for large or complex site conditions. The original guidance explicitly notes some jobs need more.

---

## 🏆 Requirements to Reach "Job Won"

For context — the wizard doesn't enforce these, but designers should understand the gate before the manufacturing clock starts:

- ✅ All paperwork approved and signed by client and/or contractor
- ✅ Order submission checklist complete with all documents in the Job folder
- ✅ 50% deposit collected (if required)
- ✅ Successful site measure completed, drawings adjusted and approved
- ✅ Job check completed with all questions/changes addressed
- ✅ Custom colour samples signed and shipped to production facility

---

## ⚠️ When Lead Time Approval Is Required

The wizard should output a **"Requires Approval"** result (not just a date) in any of these cases:

- 🚨 Project value exceeds **$80,000** (cabinetry only)
- 🚨 A shorter-than-standard lead time is being requested
- 🚨 Product/samples **not on the Door Sample Wall** are involved
- 🚨 The project is flagged as a **Rush Job**

Approval requests go to the **Project Coordinator**.

---

## 🧮 The Calculation, Formalized

Combining everything above, the wizard's logic is:

```
Estimated Install Date =
    Contract Sign Date
  + Pre-Job-Won Buffer      (designer-estimated, default 1–2 weeks)
  + Base Lead Time          (from config.json, by segment)
  + Σ Material Modifiers    (sum of all applicable +N weeks)
  + Capacity Adjustment     (admin-set, can be negative or positive)

Then flag for approval if ANY of:
  - project value ≥ $80,000
  - rush job
  - non-stock-wall products
  - shorter-than-standard time requested
```

---

## 🗂️ Sources

- **Previous email** — Lead Times Manufactured (per-segment, with full modifier list and Job Won requirements)
- **Current email** — Lead Times as of March 5, 2026 (consolidated 7-week base across segments, points to Live Lead Time Doc)
- **Google Drive** — `Design + Sales — Casey's MFG — Lead Times` (PDF archive)
- **Live Lead Time Doc** — the bi-weekly-updated source of truth admins mirror into `config.json`

---

## 📋 Operational Open Questions

These should be resolved with the Operations Team before development begins:

- [ ] Do the material modifiers from the original PDF still apply on top of the new 7-week base?
- [ ] Is Commercial still a distinct segment? What is its base lead time?
- [ ] What defines a Rush Job, and what's the approval flow?
- [ ] Should the wizard pull base lead times directly from the Live Lead Time Doc, or stay with admin-edited `config.json`?
- [ ] Who owns updating `config.json` when Operations posts a new bi-weekly update — admin role definition needed
- [ ] Should the wizard record/log every estimate produced for later analysis (vs. actual install dates)?
