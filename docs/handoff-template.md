# Handoff Template

Use this template for every completed story or epic. Save the final handoff in `docs/handoffs/` using the naming rules from `docs/handoffs/README.md`.

## Story Handoff Template

```md
# Handoff

## Metadata

- Item: `E00-S00 Story Title`
- Status: `Done`
- Date: April 15, 2026
- Owner:

## Objective

State the intended outcome of the story in one short paragraph.

## Scope Completed

- Summarize the exact story scope that was completed.
- Note any intentionally excluded work that remained out of scope.

## What Changed

- Describe the implemented behavior.
- Note important backend, frontend, routing, authorization, or schema changes.
- Mention related documentation changes.

## Acceptance Criteria Mapping

- `<criterion text>` -> **Implemented** (`proof: file/test/route`)
- `<criterion text>` -> **Implemented** (`proof: file/test/route`)
- `<criterion text>` -> **Not Implemented** (`reason + next step`)

## Files Or Areas Changed

- `path/to/file`
- `path/to/other/file`

## Data And Migration Impact

- State whether database changes were included.
- Mention migrations, factories, seeders, or data implications.
- If none, write `None`.

## Verification

- `<exact command>` -> passed
- `<exact command>` -> passed
- `<exact command>` -> not run (`reason`)

## API Or UI Behavior Notes

- Note route, page-prop, authorization, validation, or response behavior that the next developer should know.
- If not relevant, write `None`.

## Known Issues Or Follow-Ups

- List remaining gaps, risks, or deferred items.
- If none, write `None`.

## Next Recommended Item

- `E00-S00 Next Story Title`
- Note any dependency or setup reminder for that next item.
```

## Epic Handoff Template

```md
# Handoff

## Metadata

- Item: `E00 Epic Title`
- Status: `Done`
- Date: April 15, 2026
- Owner:

## Objective

Summarize the purpose of the epic.

## Scope Completed

- List the stories completed in the epic.
- Note any removed, deferred, or intentionally incomplete items.

## What Changed

- Summarize the major implementation outcomes across the epic.
- Capture cross-cutting conventions or reusable patterns established by the epic.

## Epic Outcome Summary

- `Story E00-S01` -> **Completed**
- `Story E00-S02` -> **Completed**
- `Story E00-S03` -> **Deferred** (`reason`)

## Files Or Areas Changed

- `module/or/path`

## Data And Migration Impact

- Summarize schema, seed, or data implications across the epic.
- If none, write `None`.

## Verification

- List the major verification commands or test categories run during epic completion.

## Architecture Or Process Updates

- Note architecture, route, data, or process conventions updated because of this epic.
- If none, write `None`.

## Known Issues Or Follow-Ups

- List remaining risks, debt, or deferred work.
- If none, write `None`.

## Next Recommended Item

- `E00 Next Epic Or Story`
```

## Writing Rules

- Be factual and implementation-specific.
- Use exact story or epic IDs.
- Use concrete dates.
- Use exact command strings in verification.
- Map acceptance criteria one by one for story handoffs.
- If something is incomplete, say so directly.
