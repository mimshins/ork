---
"@krapht/ork": patch
---

Tools for a driver's gate run: `ork run` and `ork validate` take
`--allow-unproven <driver>` (kept by resumes and called runs, with a warning),
`ORK_FRAME_LOG=<folder>` logs the frames of `omp` and `codex-app-server` node
sessions, and `ORK_OMP_ASK=<tool,...>` makes `omp` ask for approval of those
tools. All are off unless set.
