# Next release

_Part of [What's new](../whats-new.md)._

What lands on `main` is listed here until it ships.

- **A node's `claim` and `release` calls with `path` now work.** Models often
  named the file or folder `path` instead of `resource`, and Ork refused the
  call, costing the node a round trip. Both names are taken now; a call that
  names neither is still refused, and says what to give
  ([claims](../guides/leaders-and-delegation/messages-questions-and-budget.md)).
