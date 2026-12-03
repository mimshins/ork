# Next release

_Part of [What's new](../whats-new.md)._

What lands on `main` is listed here until it ships.

- **An input's default is checked against its type.** `ork validate` now refuses
  `default: five` on `type: number`, or a number on an input with no `type`
  (string), naming the type the input takes at the default's line. A default
  that is a list or a map says an input's default is a string, a number or a
  boolean, in place of `Invalid input`. Upgrade: a workflow whose default has
  the wrong type now fails to load; write the default as the type the input
  declares, or fix the `type`.
- **`ork format` writes a workflow file in canonical form.** Until now only
  `ork onboard` could. `ork format [file…]` (every workflow in `.ork/workflows/`
  with no file) rewrites keys and style the way Ork writes them, and `--check`
  writes nothing and exits 1 when a file would change
  ([checking](../guides/writing-workflows/checking.md#writing-a-file-in-canonical-form)).
