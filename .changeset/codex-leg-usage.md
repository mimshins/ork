---
"@krapht/ork": patch
---

On `codex`, a resumed or forked session no longer counts earlier tokens again.
Codex reports a thread's running total, so Ork keeps each thread's total in
`~/.ork/codex/spent/` and counts only what a leg added. Usage already recorded
is not rewritten.
