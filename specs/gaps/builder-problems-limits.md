# Limits found tying the Builder's problems to its controls

_Part of [Known gaps and limits](../gaps.md)._

Status: **Open**: to decide at the next review, as the register's other entries.

Found building the tie between a field's problem and its control in the
Builder's inspector
([the For each panel's accessible names](../ui/panels-builder-for-each-checks.md#keys-names-and-tokens)),
and announcing them. What was left simpler:

- **L564 · A problem only the Builder's own checks find is not announced.** The
  [announcement](../ui/panels-builder-logs-and-decisions.md#builder) compares
  what the server reports. The declare form's refusals under "New list" and
  "Item fields", and a model that names a driver other than the node's where the
  server reports nothing, are shown and tied to their control but not said when
  they appear. The For each "Most items" and "Most at once" counts are said by
  their own `role="alert"` region.
- **L565 · Renaming a node announces its problems again.** A problem is known by
  its code, message and path. A rename changes the path, and a message that
  names the node, so problems that were already there count as new. Nothing maps
  the old name to the new one.
- **L566 · An announced field name can differ from the label on screen.** The
  [announcement](../ui/panels-builder-logs-and-decisions.md#builder) makes the
  name from the problem's path, not from the control, so For each's "List from"
  is said as "From", and "Most items" as "Max items". One source of labels for
  the controls and the announcement would close it.
