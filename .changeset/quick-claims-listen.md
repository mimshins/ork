---
"@krapht/ork": patch
---

`claim` and `release` now take `path` as well as `resource`, the name models
sent in most of the calls Ork refused, and a call that names neither is refused
with what to give.
