---
"@krapht/ork": patch
---

On `omp`, a call held past the window is refused with "Ork ended this turn
before this call ran, so it did not run. Do nothing else.", which is true for a
pause and a `heavy` slot wait alike; the resumed leg's message still names the
cause.
