# OPERATING SYSTEMS SUITE (OSSim)
### Interactive Pedagogical Simulation Suite & Architecture Laboratory

[![Platform: Browser-Native](https://img.shields.io/badge/Platform-Browser--Native%20(Zero--CORS)-blue.svg)]()
[![License: Academic & Educational](https://img.shields.io/badge/License-Academic%20%26%20Educational-green.svg)](LICENSE)
[![Tests: 1,033 Checks Verified](https://img.shields.io/badge/Tests-1%2C033%20Checks%20Verified%20(v1.3.24)-brightgreen.svg)](TEST_GUIDE.md)
[![Test Pool: 100 Problems](https://img.shields.io/badge/Test%20Pool-100%20Tested%20Problems-blue.svg)](SOLUTIONS_MANUAL.md)
[![Core Baseline: 749/749 Assertions](https://img.shields.io/badge/Core%20Baseline-749%2F749%20Assertions-brightgreen.svg)](RELEASE_MANIFEST.json)

> **🚀 [Launch Live Interactive Simulator](https://sivrajp.github.io/OSSim-Operating-Systems-Learning-Simulation-Suite/)**  
> *Runs 100% in your browser with zero installation, zero server dependencies, and full offline capability.*

---

## 📖 Overview

**OSSim** is an integrated, browser-based educational operating systems simulation platform and architecture laboratory. Grounded in canonical academic literature (*Silberschatz, Galvin & Gagne; Tanenbaum & Bos; Stallings; Patterson & Hennessy; OSTEP*) and premier university curricula (*MIT xv6, Stanford Pintos, NITC eXpOS, ACM/IEEE CS2023*), OSSim provides students and instructors with transparent, step-by-step visual observability into invisible silicon and kernel datapaths.

From observing keyboard hardware interrupts traverse CPU registers to executing side-by-side algorithmic Gantt charts, exploring 18 structured conceptual workbenches, and solving 100 curricular exam problems, OSSim bridges theoretical abstraction and simulated hardware execution mechanisms and architectural state transitions.

---

## 📸 Visual UI Tour (Live Environment Screenshots)

### 1. The Playground — Living Operating System & Architectural Hardware Datapath
*Trace live application interaction (typing, saving) through the 8-stage interactive keyboard pipeline and 7-stage storage persistence I/O pipeline (ending in simulated I/O completion and user-interface acknowledgement), and observe process inception through the 8-stage application launch pipeline down to CPU architectural registers, simulated physical memory frames, and secondary storage controller.*

![The Playground](figures/screenshot_02_playground.png)

---

### 2. The Classroom — Inside the Machine & 18 Interactive Conceptual Workbenches
*Explore system initialization, dual-mode execution, process trees, multi-threading, and paging with live Tri-Pillar pedagogical feedback ("What / Why / Principle"), real-world analogies, animated Visual Demos, and the interactive Inside the Machine story.*

![The Classroom — 3-Tab Concept Layout](figures/screenshot_03_classroom.png)
*18 interactive concept workbenches organized into clean tabs (`v1.3.24`): **Real-World Analogy**, **Visual Demo** (`Simple View` & `Detailed View`), **Concept Lab** (Lab steps & learning goal → Interactive Simulator → What just happened), and **Worked Example**.*

#### Inside the Machine — Side-by-Side Interactive Computer + Hardware View (`v1.3.24`)
*Access from the top of **The Classroom** (or Home's "Watch Inside the Machine" link). Boot a virtual laptop on the left (`Power On → BOOT → ON`) and independently launch **Editor (App A)**, **Open "notes.txt"**, **Auto-Save & Index**, **Music (App B)**, and **Deploy to Cloud** to watch the exact OS mechanisms (**Rooms 1–17**) respond live on the right with a clickable **`CPU TAPE`** and **0 px layout shift**.*

![Inside the Machine — Side-by-Side Multitasking](figures/screenshot_itm_side_by_side.png)

![Inside the Machine — Synchronized Boot Screen](figures/screenshot_itm_boot_sync.png)

#### Multi-Algorithm Visual Demos (`Simple View` & `Detailed View`)
*All 18 concepts feature animated hardware cutaways with register/signal overlays — including full multi-algorithm walkthroughs for **Concept 9** (`FCFS`, `SRTF`, `RR`, `Priority`, `MLFQ`), **Concept 12** (`Banker's` safe matrix + unsafe rollback), **Concept 14** (`FIFO`, `LRU`, `OPT`, `Clock`), and **Concept 16** (`FCFS`, `SSTF`, `SCAN`, `LOOK`, `C-SCAN` + `NVMe SSD/FTL`).*

![Concept 9 SRTF Visual Demo](figures/screenshot_visual_demo_c9_srtf.png)
![Concept 14 LRU Page Replacement Visual Demo](figures/screenshot_visual_demo_c14_lru.png)

---

### 3. The Workshop — Side-by-Side Unified Algorithmic Comparisons
*Simulate and benchmark 19 algorithms across CPU scheduling, memory placement, page replacement, and disk seeking on identical workloads with millisecond Gantt rulers and percentage delta efficiency metrics.*

![The Workshop](figures/screenshot_04_workshop.png)

---

### 4. The Test Centre — 100 Tested Curricular Problems & Solutions Manual
*Self-assessment challenge mode featuring 100 verified examination problems across Units 1–4, instant diagnostic misconception feedback, cognitive Struggle Index tracking, and full mathematical derivation keys.*

![The Test Centre](figures/screenshot_05_test_centre.png)

---

### 5. Home Hub & Mastery Dashboard
*Central landing suite providing a recommended 4-step learning pathway, 5-pillar composite course readiness telemetry, and cross-room navigation.*

![Home Hub](figures/screenshot_01_home.png)

---

## 🎮 The 8 Interactive Simulated Environments

| # | Room / Environment | Core Pedagogical Focus |
| :-: | :--- | :--- |
| **0** | **Home Hub** | Central landing suite, mode launcher, progress sync manager, and in-app documentation reader. |
| **1** | **The Playground** | Living interactive desktop with dock applications. Trace keyboard input through the eight-stage input-processing pipeline, document saving through the seven-stage storage-persistence pipeline (ending in simulated I/O completion and user-interface acknowledgement), and application creation through the eight-stage launch and process-inception pipeline; dual execution models (With OS: kernel-supervised execution with user/kernel privilege transitions vs. Without OS – direct execution in the simulated hardware environment), CPU registers, simulated 64-frame physical RAM grid, and dual-storage continuum (HDD/SSD). |
| **2** | **The Classroom** | 18 ordered conceptual workbenches with textbook analogies, interactive SVG diagrams, step-by-step boot phase inspector, container cgroups, and live Tri-Pillar feedback. |
| **3** | **The Workshop** | Side-by-side comparative solvers across CPU scheduling, memory allocation, page replacement, disk schedulers, and NVMe SSD/FTL simulator with unified workload efficiency deltas ($\Delta \text{ WT vs FCFS}$). |
| **4** | **The Test Centre** | 100 tested curricular problems spanning Units 1–4 with instant evaluator grading, diagnostic misconception detection, and an exportable Master Solutions Manual. |
| **5** | **OS Builder Quest** | 10 milestone kernel engineering quests across 5 scaffolding levels (Level 0 blocks to Level 5 progressive kernel construction and architecture-specific bare-metal simulation). |
| **6** | **The Capstone Studio** | Full-stack application foundry co-evolving 4 interactive user-application models (`OSSimDoc`, `OSSimTune`, `MatrixCompiler`, `Print Spooler` [featuring the `DeadlockLab` concurrency scenario]) across 6 systems levels. |
| **7** | **The Capstone Playground** | Living simulated hardware stage running deployed user applications on top of the student's custom-built kernel. |

---

## 🏛️ Repository Architecture & Distribution Model

This repository (`sivrajp/OSSim-Operating-Systems-Learning-Simulation-Suite`) represents the **Official Standalone Distribution Release (`ossim_dist`)** of OSSim, engineered for zero-install, zero-CORS browser execution on GitHub Pages and offline university lab machines.

```
OSSim Engineering Architecture
├── 📦 Development Core (Modular ES2022 Visualizers)
│   ├── visualizers/ClassroomProtocols.js   (Tri-Pillar feedback & laboratory protocols)
│   ├── visualizers/ProcessWorkbenchView.js (18-concept interactive workbenches)
│   ├── visualizers/AlgorithmSimView.js     (Unified comparative solvers & delta metrics)
│   ├── visualizers/ChallengePoolData.js    (100 curricular problems & derivations)
│   └── visualizers/OSBuilderQuestView.js   (Levels 0–5 simulated kernel synthesis)
└── 🚀 Standalone Distribution (This Repository)
    ├── index.html                          (Zero-dependency standalone entry point)
    ├── js/ossim_bundle.js                  (Production protected runtime bundle)
    ├── css/                                (Responsive light & dark theme stylesheets)
    └── figures/                            (High-resolution UI visualizers)
```

---

## 🏫 Curricular Adoption & Classroom Guidelines

OSSim is specifically structured for undergraduate engineering courses in Operating Systems (e.g., **23ELC211 Operating Systems**).

* **For Professors & Instructors:** You may freely project OSSim during lectures, utilize its real-world analogies, and assign lab experiments from The Workshop and Test Centre.
* **For Lab Administrators:** Place `index.html` on desktop machines in computer laboratories. It requires zero Node.js, Python, or local web server dependencies and functions with 100% fidelity without an internet connection.
* **Academic Citation:** If you adopt OSSim in your course or research, please cite:
  > Sivraj P. (2026). *OSSim: Operating Systems Simulation Suite*. Department of Electrical and Electronics Engineering, Amrita Vishwa Vidyapeetham.

---

## 🤝 Community Feedback & Contribution Guidelines

While the core simulation engine is released as a compiled distribution to protect author novelty and intellectual property, academic contributions are warmly welcomed:

1. **Submit Challenge Problems:** Propose new university end-semester questions or GATE problems with derivations via [GitHub Issues](https://github.com/sivrajp/OSSim-Operating-Systems-Learning-Simulation-Suite/issues) for inclusion in the Test Centre pool.
2. **Report Edge Cases & Anomalies:** If you discover a mathematical corner case or browser rendering discrepancy, please submit an issue with the specific input dataset.
3. **Curriculum Integration Inquiries:** Universities seeking customized syllabus mapping, joint pedagogical studies, or institutional adoption may contact the author directly.

---

## 📚 Complete Technical Documentation

All official guides are included directly in this repository and are accessible inside the application via the built-in reader:

1. [**User Manual (USER_GUIDE.md)**](USER_GUIDE.md) — 16 chapters covering full architecture, all 18 concepts, dual-storage continuum, and curricular lineage.
2. [**Test & Validation Guide (TEST_GUIDE.md)**](TEST_GUIDE.md) — 25 feature-level verification sections detailing formal domain invariants, testing methodologies, and 18 automated suites.
3. [**Step-by-Step Learner Workflow Playbook (LEARNER_WORKFLOW_GUIDE.md)**](LEARNER_WORKFLOW_GUIDE.md) — Exhaustive hands-on action run-book with 3-column matrices (*What To Click $\to$ Where To Look $\to$ How To Understand What Happened*).
4. [**Master Solutions Manual & Key (SOLUTIONS_MANUAL.md)**](SOLUTIONS_MANUAL.md) — 100 tested and verified curricular problems across Units 1–4 with full mathematical derivations and cognitive misconception analyses.

---

## 💻 Running Offline (Local Machine)

1. Clone or download this repository.
2. Double-click **`index.html`** in any modern web browser (Edge, Chrome, Firefox, Safari).
3. The suite runs immediately via its self-contained, pre-compiled standalone bundle (`js/ossim_bundle.js`) with zero CORS restrictions.

---

## 🧪 Continuous Integration & Verification Status

OSSim maintains an automated, headless browser integration test harness executing on GitHub Actions (`ossim-test-harness`). All 749 domain-invariant assertions run against the standalone distribution release on clean virtual machines to guarantee regression-free reliability.

| Parameter | Official CI Verification Record |
| :--- | :--- |
| **CI Orchestrator** | GitHub Actions ([`regression.yml`](https://github.com/sivrajp/ossim-test-harness/actions/workflows/regression.yml)) |
| **Execution Date & Timestamp** | `2027-01-02 11:57:00 UTC` (`v1.3.24` Local Verification Sweep) • `2026-11-25 08:45:00 UTC` (Baseline 18-Suite CI Sweep) |
| **Baseline CI Verified SHA** | [`a7d2130`](https://github.com/sivrajp/OSSim-Operating-Systems-Learning-Simulation-Suite/commit/a7d2130) (Full 18-Suite Headless CI Battery • 749 Assertions) |
| **Latest Feature Release SHA (`v1.3.24`)** | [`71cba9f`](https://github.com/sivrajp/OSSim-Operating-Systems-Learning-Simulation-Suite/commit/71cba9f) (Inside the Machine + 18 Visual Demos + C9/C12/C14/C16) |
| **Test Harness SHA (`v1.3.24`)** | [`3c6b9ba`](https://github.com/sivrajp/ossim-test-harness/commit/3c6b9ba) (`test_visual_demos_and_itm.py` 78/78 + Consistency 102/102 + PWA 17/17) |
| **EduKernel Companion Repo SHA** | [`14e23b7`](https://github.com/sivrajp/ossim-kernel-labs/commit/14e23b7) (RISC-V RV64GC QEMU/GDB Labs Q1–Q10 • 62/62 Integrity Checks) |
| **Runner Environment** | `windows-latest` (Windows Server 2022 Datacenter, x86_64) & local Windows 11 |
| **Browser Engine** | Microsoft Edge Headless 131.0+ (`--headless=new --disable-gpu`) |
| **Runtime & Encoding** | Python 3.10+, `PYTHONUTF8=1`, `PYTHONIOENCODING=utf-8` |
| **Canonical Baseline Assertions** | **18 / 18 Suites Passed (100.0% Pass Rate, 749 Atomic Assertions)** |
| **Extended Permutation Sweep** | **810 / 810 Passed (0 Failed, 0 Skipped, 100.0% Pass Rate)** |
| **Release Consistency Audit** | **102 / 102 Passed (`v1.3.24`; 100 / 100 Baseline)** |
| **Node.js Algorithmic & Audit Suites** | **29 / 29 Passed (`test_algorithms.mjs`: 19 + `test_independent_audit_regression.mjs`: 10)** |
| **Browser E2E & Live HTTP PWA Suite** | **16 / 16 Baseline (17 / 17 in `v1.3.24` with `ossim-pwa-v1.3.24`)** |
| **Visual Demos & Inside the Machine Suite** | **78 / 78 Passed (`test_visual_demos_and_itm.py` — all 18 demos, math & gating)** |
| **Total Automated System Checks** | **1,033 / 1,033 Passed (810 CI + 100 Consistency + 29 Node + 16 Browser/PWA + 78 Visual Demo & Inside the Machine)** *(author-reported from private harness `sivrajp/ossim-test-harness`, plus +62 EduKernel & +6 metadata checks)* |
| **Automated Cadence** | Daily Nightly Regression (00:00 UTC) & On Every Push |

> **Note on Exact Test Counts:** The core release baseline comprises **749 atomic assertions** across 18 automated CI suites ($\sum_{i=1}^{6} A_i = 233$, $\sum_{i=7}^{12} A_i = 310$, $\sum_{i=13}^{18} A_i = 206 \implies 233 + 310 + 206 = 749$). Extended combinatorial sweeps in the private test harness (evaluating Suite 10 across all 4 dock application mode-switch matrices `BM_01`–`BM_86`) execute **exactly 810 atomic assertions**, all passing at 100.0% ($749 + 61 = 810$). When including the automated release consistency audit (`verify_release_consistency.py`, 100 baseline / 102 latest checks), the Node.js algorithmic & independent audit regression suites (`test_algorithms.mjs`, 19 assertions + `test_independent_audit_regression.mjs`, 10 assertions = 29 checks), the Browser E2E / Live HTTP PWA acceptance suite (`test_browser_acceptance_and_pwa.py`, 16 baseline / 17 latest checks), and the Visual Demo & Inside the Machine suite (`test_visual_demos_and_itm.py`, 78 checks), the codebase passes **1,033 automated checks**.
>
> **Provenance & CI Lineage Note:** Commit [`a7d2130`](https://github.com/sivrajp/OSSim-Operating-Systems-Learning-Simulation-Suite/commit/a7d2130) represents the formal automated 18-suite baseline CI run (749 baseline atomic assertions + 61 extended combinatorial checks = 810). Release `v1.3.24` ([`71cba9f`](https://github.com/sivrajp/OSSim-Operating-Systems-Learning-Simulation-Suite/commit/71cba9f)) adds **Inside the Machine**, **18 Classroom Visual Demos**, and the `ossim-clean.js` loop fix, verified via `ossim-test-harness` ([`3c6b9ba`](https://github.com/sivrajp/ossim-test-harness/commit/3c6b9ba)): `verify_release_consistency.py` (**102/102**), `test_visual_demos_and_itm.py` (**78/78**), `test_browser_acceptance_and_pwa.py` (**17/17**), `test_edukernel_integrity.py` (**62/62**), and `test_challenge_misconceptions.py` (**6/6**). *(Note: GitHub Actions `regression.yml` runs on the private `ossim-test-harness` repo and does not include the local `documents/` `.docx` folder required by `verify_release_consistency.py` parity checks; all suites pass 100% locally against the full workspace.)*

### 📱 Progressive Web App (PWA) & Offline Suite Verification
In addition to the 18 core domain suites, the release candidate validates 7 explicit PWA lifecycle and offline scenarios:
1. **Service Worker Registration:** `navigator.serviceWorker.register('./sw.js')` succeeds cleanly with active scope `./`.
2. **Precache Asset Integrity:** All 27 precached assets (root `./` and `./index.html` entry points, `manifest.json`, `ossim_bundle.js`, `pwa-register.js`, 5 redesign JS modules, 7 stylesheets, 4 self-hosted Atkinson Hyperlegible `.woff2` fonts, and 6 application icons) resolve successfully with HTTP 200 responses.
3. **Standalone Application Launch:** Validates web app manifest standalone display mode and orientation configurations.
4. **Offline Reload & Execution:** When network access is severed (`navigator.onLine = false` / Airplane mode), the suite reloads and renders all 8 environments entirely from Cache Storage.
5. **Offline Environment Navigation:** Seamless offline switching across all eight environments—(1) Home Hub, (2) Playground, (3) Classroom, (4) Workshop, (5) Test Centre, (6) OS Builder Quest, (7) Capstone Studio, and (8) Capstone Playground—operates without network fetch requests.
6. **Cache Lifecycle & Version Upgrade:** Publishing an updated cache version (`ossim-pwa-v1.3.24`) activates via `skipWaiting()` and purges obsolete versions.
7. **Origin-Level Cache Namespace Isolation:** Confirms that cache deletion exclusively purges caches matching the `ossim-pwa-` prefix, safeguarding unrelated applications hosted on the same domain/origin.

8. **Independent Model-Level Regression Suite (`test_independent_audit_regression.mjs`):** 10/10 targeted edge-case checks (`OS-01` through `OS-13`) verifying MMU read-only protection faults, masked IRQ retention, idle CPU wakeup, trap register restoration, MLFQ higher-queue preemption, two-step Dining Philosophers deadlock/prevention, Producer-Consumer auto-wakeup, Banker's negative request rejection, process reparenting/reaping validation, async disk-write dirty bit clearing, and 100/100 Test Centre question completeness.

### 🔒 Analytics, Privacy & Offline Modes
- **Google Analytics Disclosure:** The hosted GitHub Pages deployment includes Google Analytics 4 (`G-VQWQGPP29T`) for aggregate visit counting only. Simulation workloads, answers, and saved progress remain strictly in browser `localStorage` and are never transmitted to analytics.
- **Three Execution / Offline Modes:**
  1. **Local `file://` Standalone:** Opens without a web server; service workers do not register under `file://`.
  2. **HTTPS / `localhost` Offline Cache:** After one online load, `sw.js` (`ossim-pwa-v1.3.24`) caches all 27 assets for offline reload and switching across all 8 environments.
  3. **Installable PWA:** Supported desktop/mobile browsers over HTTPS/`localhost` can install OSSim as a standalone app.
- **Release Traceability:** See [`RELEASE_MANIFEST.json`](RELEASE_MANIFEST.json) for version, commit SHA, release date, ZIP SHA-256, and verified suite totals.

---

## 🏛️ Academic Foundation & Authorship

- **Author, Creator & Designer:** **Sivraj P.** — Concept, pedagogical architecture, eight-environment design (Living OS Desktop Playground, 18-Concept Classroom with `Real-World Analogy | Visual Demo | Concept Lab | Worked Example` tabs, **Inside the Machine** side-by-side interactive computer + hardware story covering Rooms 1–17, **18 Classroom Visual Demos** in `Simple View` & `Detailed View`, 19-Solver Algorithmic Workshop, 100-Problem Test Centre, OS Builder Quest Levels 0–5, Capstone Studio, and Capstone Playground), the companion **EduKernel** RISC-V QEMU/GDB lab repository (`ossim-kernel-labs`), syllabus problem sets, interactive hardware-pipeline model, and UX direction (Light/Dark theme switch, `A− / A / A+` text scaling, collapsible panels, Workshop step-by-step plot controls, Test Centre `Hint` & `Reasoning`, and keyboard shortcuts).
- **AI Assistant & Co-Developer:** **Antigravity (Google DeepMind)** — Software engineering, reactive virtual hardware & kernel models, **Inside the Machine** (`InsideTheMachineView.js` + `InsideTheMachineScenes.js`, independent `Set` gating, synchronized boot/app states, `CPU TAPE`, `0–1 px` layout stability), **18 Classroom Visual Demos** (`VisualDemoPlayer.js` + multi-algorithm walkthroughs on Concepts 9/12/14/16), 19 algorithmic solvers with step-by-step plot controls, 18-concept Classroom sandboxes, 100-problem Test Centre with `Show Hint`/`Show Reasoning`, OS Builder Quest & Capstone Studio integration, **EduKernel** RISC-V companion lab scaffold & Codespaces setup, native Light/Dark theme switch, `A− / A / A+` text scaling, collapsible panels, keyboard shortcuts, `ossim-clean.js` `MutationObserver` idempotency fix, source-level fixes (Q12/Q28/Q64/Q91/Q93 in `ChallengePoolData.js`, disk head-at-`0` in `AlgorithmSimView.js`, Sync/Deadlocks protocol cards in `ClassroomProtocols.js`), 27-asset offline PWA packaging, zero-CORS bundling, and automated CI verification (`test_visual_demos_and_itm.py` 78/78, `test_edukernel_integrity.py` 62/62).
- **Visual Theme Design & Layout Credits:** **L. K. M. Prem Chand & Claude Code** — Light high-contrast academic visual theme (`redesign.css`, `shell.css`, `clean.css`), Atkinson Hyperlegible Next/Mono typography, left sidebar navigation shell, Workshop timing diagram & comparison tables, focused Test Centre layout, frontend input validation guardrails, `pwa-register.js` `.scope`/mobile drawer fixes, WCAG AA readability improvements, and independent audit/documentation of Q12/Q28/Q64/Q91/Q93 in `SOLUTIONS_MANUAL.md`, the disk head-at-`0` bug, and the Sync/Deadlocks protocol mismatch.
- **Curricular Foundation:** The syllabus of **23ELC211 Operating Systems**, B.Tech. Electrical and Computer Engineering, Department of Electrical and Electronics Engineering, Amrita Vishwa Vidyapeetham was used as the basic course to set the structure.
- **Software Classification:** Publicly available, source-protected educational software distribution.
- **License & Permitted Rights:** Licensed under the [OSSim Academic & Educational Evaluation License](LICENSE). Free for academic instruction, laboratory coursework, and self-study. Faculty may freely distribute unmodified offline bundles to enrolled students; institutions may host internal LMS/intranet mirrors; researchers may reproduce simulation metrics and figures with scholarly attribution.


---

## 🛠️ Real-Kernel Companion Labs (`EduKernel` — RISC-V RV64GC)

To bridge browser-based conceptual mastery with real compiler, ELF, QEMU, and GDB skills **without bloating OSSim**, OS Builder Quest (`Q1`–`Q10`) links directly to the companion repository:

- **Repository:** [github.com/sivrajp/ossim-kernel-labs](https://github.com/sivrajp/ossim-kernel-labs)
- **1-Click Cloud Environment:** [Launch in GitHub Codespaces](https://codespaces.new/sivrajp/ossim-kernel-labs) *(zero local setup; each student uses their own free Codespaces quota)*
- **What's inside:** A real, minimal **RISC-V RV64GC** kernel (`kernel/entry.S`, `start.c`, `trapvec.S`, `trap.c`, `uart.c`, `printf.c`, `spinlock.c`, `main.c`), linker script, `Makefile` (`build`, `run`, `debug`, `objdump`, `readelf`, `grade`), 10 Quest lab guides (`labs/q01`–`labs/q10`) with real **GDB** debugging exercises, and `tests/grade.py` running inside real **QEMU (`-smp 4`)**.
- **Grading integrity:** `q01` (boot & trap vector) compiles, boots, and passes out of the box; `q02`–`q10` intentionally start `FAIL` until the learner implements working C/Assembly that passes inside QEMU.
