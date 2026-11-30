# Keys, accessibility, and what it does not do yet

_Part of [The browser view](../browser-view.md)._

## Keys

Everything works from the keyboard. These are the Mac's keys; elsewhere ⌘ is
Ctrl, ⌥ is Alt, ⇧ is Shift and ⌃ is Ctrl.

| Keys                | What it does                                 |
| ------------------- | -------------------------------------------- |
| `⌘K`                | The command palette                          |
| `⌥⇧1` to `⌥⇧9`      | Go to a panel, in the Window menu's order    |
| `⌥⇧M`, `⌥⇧X`, `⌥⇧F` | Minimize, maximize or float the active panel |
| `⌥⇧W`               | Close it                                     |
| `⌥⇧` + arrows       | Resize its group                             |
| `⌃⌥⇧` + arrows      | Move it                                      |
| `⌥⇧]`, `⌥⇧[`        | Focus the next or previous group             |

On the graph, the arrow keys move the view, and on a node they follow its edges.
`Enter` selects a node, `Shift+F10` goes to its controls and `Escape` comes
back; `+` and `-` zoom, and `0` fits the graph. The keyboard button beside the
zoom buttons, **Keys on the graph**, lists them. The node table under the graph,
with what each node is doing now, has the same nodes and actions as a list,
which is often quicker with a screen reader.

## Accessibility

The UI is built to WCAG 2.2 AA: every action works by keyboard, status is never
color alone, and text and focus rings meet its contrast in both themes. It
follows your system's reduced-motion, more-contrast and forced-colors settings,
and **Motion: Reduce** in the command palette stops what blinks or moves
whatever the system says. Changes are announced through one polite live region.

In the Builder, a field the checks refuse is read with its control: when you
focus it, a screen reader says it is invalid, then its hint and the problem in
words. When the problem belongs to a whole group of fields, such as a list or
For each, it is read as the description of the group's heading, the line that
opens and closes it. The Model hint lists what a template may read once; Effort
only points to it.

A new error or warning is also announced after your own edit or undo, once, with
its node and field: "New problem on build, Model: …". Several arrive as one
message, errors first, which names up to three and counts the rest. Opening,
creating, saving or discarding a workflow announces no problems. The field's
name comes from the workflow file's key, so it can differ from the label on
screen (For each's "List from" is announced as "From").

Two things behave differently. What only the Builder checks itself, such as the
form that declares a new list, is not announced this way, though a bad "Most
items" or "Most at once" count is still announced by its own alert. Renaming a
node announces its existing problems again.

It has been audited with axe and by keyboard in Chrome, but not yet with a real
screen reader or by touch. If something does not work for you, please
[open an issue](https://github.com/mimshins/ork/issues).

## What it does not do yet

- **Runs older than the newest 50** are in `ork ps`.
- **Merging feedback** items is only in the terminal, with
  `ork feedback triage`.

The known limits in full: [the UI's limits](../../../specs/ui/limits.md).
