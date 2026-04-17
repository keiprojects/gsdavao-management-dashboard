# Handoffs

This folder stores completion records for finished stories and epics. These files are part of the development process, not optional notes.

## Purpose

Handoffs exist so the next work session can continue without rediscovering:

- what was completed
- what changed
- how the work was verified
- what remains risky
- what should happen next

## Required Rule

- Every completed story must have a handoff file.
- Every completed epic must have a handoff file.
- A work item is not fully done until its handoff exists.

## Naming Convention

Use one file per completed item.

### Story Handoff

Format:

`E01-S03-member-directory.md`

Rules:

- prefix with the exact epic and story identifier
- use lowercase kebab-case for the short title
- keep the title concise and implementation-specific

### Epic Handoff

Format:

`E02-access-control-and-staff-roles.md`

Rules:

- prefix with the exact epic identifier
- use lowercase kebab-case for the short epic title

## Required Workflow Updates Alongside A Handoff

When a story is completed:

1. update the story status in `docs/epics-and-stories.md`
2. update `docs/architecture.md` if structural assumptions changed
3. create the handoff file in this folder

When an epic is completed:

1. confirm story statuses are accurate
2. update architecture if needed
3. create the epic handoff file in this folder

## Required Sections

Story handoffs should follow `docs/handoff-template.md` and include:

- metadata
- objective
- scope completed
- what changed
- acceptance criteria mapping
- files or areas changed
- data and migration impact
- verification
- API or UI behavior notes
- known issues or follow-ups
- next recommended item

Epic handoffs should include:

- metadata
- objective
- scope completed
- what changed
- epic outcome summary
- files or areas changed
- data and migration impact
- verification
- architecture or process updates
- known issues or follow-ups
- next recommended item

## Writing Rules

- be factual and implementation-specific
- use exact IDs and exact commands
- include concrete dates
- keep proof tied to files, tests, routes, or commands
- if work is partial, do not present it as complete

## Examples

- `E01-S01-establish-documentation-system.md`
- `E03-S04-member-household-detail-pages.md`
- `E06-S02-donation-create-and-review-flows.md`
- `E02-access-control-and-staff-roles.md`
