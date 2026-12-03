---
"@krapht/ork": patch
---

A node that reaches its `maxTurns` is now resumed once, asked only for its
report (what is done and what is not), so its round ends with that account
instead of a bare turn-limit failure.
