---
"@krapht/ork": patch
---

Runs queue when too many are active: at most a third of your cores (at least 2)
top-level runs work at once, `ORK_MAX_RUNS` changes it, and the next shows
`waiting for a run slot` in `ork ps` and `ork logs`. A node that holds a lock
goes ahead for a check slot, and `pnpm test` retries any failure in up to 8
files once, alone.
