# The Builder: what the checks say for each, and its names

_Part of [The panels](./panels.md)._

Status: **Built** (RFC-013, run 2). Continues
[the Builder: running a node once per item](./panels-builder-for-each.md).

## Contents

- [What the checks say, and where](#what-the-checks-say-and-where)
- [Keys, names and tokens](#keys-names-and-tokens)

## What the checks say, and where

The checks are the compiler's ([for each](../scheduler/for-each.md)). The
Builder adds no checks of its own; it shows each where its path points, as it
does now (`context.problems`), and counts it on the card ("1 error", "1
warning").

| Code                  | Shown under                       | Is                                                                        |
| --------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| `forEach.from-path`   | List from                         | error                                                                     |
| `forEach.order`       | List from                         | error                                                                     |
| `forEach.not-list`    | List from                         | error                                                                     |
| `forEach.undeclared`  | List from                         | warning                                                                   |
| `item.outside`        | the field that reads it           | error                                                                     |
| `item.field`          | the field that reads it           | error                                                                     |
| `model.template`      | Model                             | error                                                                     |
| `effort.template`     | Effort                            | error                                                                     |
| `ref.*`, `template.*` | Model or Effort, if it reads them | error (`template.not-upstream` and `ref.field` on an agent node: warning) |
| `model.item`          | the node's card only              | error                                                                     |
| `effort.item`         | the node's card only              | error                                                                     |
| `forEach.continue`    | Isolation                         | error                                                                     |
| `forEach.unreached`   | Owner                             | error                                                                     |
| `forEach.owner-order` | Owner                             | error                                                                     |
| `forEach.notify`      | the rule's To, on the notifier    | error                                                                     |
| `forEach.channel`     | Messages, with the workflow's own | error                                                                     |

`model.template` and `effort.template` now mean `item` or `index` read off a
fanned node, or a template in `defaults`. An unknown input, node or field
(`ref.input`, `ref.node`, `ref.field`) or a node that does not run first
(`template.not-upstream`) shows under the field at `nodes.<id>.model` or
`.effort`, as it does under a prompt.

`forEach.channel` has the channel's path, not the node's, so no card counts it.
`model.item` and `effort.item` have the item's path
(`nodes.<id>.forEach.items.<n>`), so no field shows them: only the node's card
counts them. Each problem keeps its icon and words; color is not the signal.
With the Builder's choices, `forEach.order`, `forEach.not-list` and
`forEach.undeclared` can occur only for a path written outside the Builder; an
empty `from` shows `forEach.from-path` until a list is chosen.

## Keys, names and tokens

- **Keys:** nothing custom. Every control is a select, text field or button from
  the [component set](./design-components-and-copy.md), so Tab, arrows,
  type-ahead, `Enter`, `Space` and `Escape` are theirs; Tab follows page order.
- **Accessible names:** the group is "For each"; controls are "Run this node",
  "Items", "List from", "Most items" (required), "Most at once", "When an item
  fails", "Add a list, for build", "On node", "New list", "Item fields", "Add
  tasks", "Cancel". A problem is tied to its control: while a field has one, its
  control has `aria-invalid="true"` and an `aria-describedby` that lists the
  control's hint, then the problem's lines, so a screen reader reads why a value
  is refused when the control is focused (the tie itself is not a live
  announcement, and the problem's icon stays `aria-hidden`). A field makes one
  id for its problem and wraps the lines in one element; each hand-drawn control
  spreads `problemProps(field)` to get both attributes. This holds for every
  control a field draws: the generated text, number, free and choice controls,
  the Builder's own (owner, join count, a gate's answers, the notify target,
  agent, the skills picker, `watch.until`), "List from", "Most items", "Most at
  once", and the declare form's "New list" and "Item fields". A group's own
  problem (an object, a list, a record, or For each at `nodes.<id>.forEach`) is
  tied to its `summary`, which takes focus: the `summary` gets an
  `aria-describedby` pointing at the problem's lines. Neither it nor its
  `details` gets `aria-invalid`, `details` gets no new attribute, and the
  problem is not repeated on a group or control inside. A key in an object that
  no field draws (`output: {bogus: 1}`) has its problem drawn as lines after the
  group's fields, where the Fix list names it too. Removing a row of a list or
  of named values moves the focus to the outermost open group's summary, which
  stays when an emptied group closes. The lines are drawn after the group, so
  they show while it's closed. A variant field draws a nested field for the same
  path, and only that one draws the problem's lines, once, tied to what the
  variant draws: a single control, or a group's `summary`. Its "… as" select is
  not tied. Where a custom control takes the variant's path, that field draws
  the lines itself. A new problem is also
  [announced](./panels-builder-logs-and-decisions.md#builder) after the person's
  own change; no field is a live region. A bad "Most items" or "Most at once"
  count is the Builder's own check, and only its `role="alert"` region says it:
  it is announced when it appears and read again on focus. The select's "(not
  offered)" is part of its option name.
- **Tokens:** none new. The group, hints, problems and form reuse the Builder's
  existing classes and components, so no pairing is added to
  [pairings.ts](../../packages/ui/test/pairings.ts).
