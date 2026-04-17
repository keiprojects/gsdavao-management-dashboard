# Development Process

**Version:** 1.1  
**Last Updated:** April 15, 2026

---

## Table Of Contents

1. [Purpose](#purpose)
2. [Operating Model](#operating-model)
3. [Required Documents](#required-documents)
4. [Repo-Level Agent Guidance](#repo-level-agent-guidance)
5. [Local Agent Skills](#local-agent-skills)
6. [Default Workflow](#default-workflow)
7. [Story Readiness Standard](#story-readiness-standard)
8. [Implementation Rules](#implementation-rules)
9. [Verification Rules](#verification-rules)
10. [Done Criteria](#done-criteria)
11. [Handoff Rules](#handoff-rules)
12. [Epic Completion Rules](#epic-completion-rules)
13. [Documentation Update Rules](#documentation-update-rules)
14. [CI Alignment](#ci-alignment)
15. [Practical Examples](#practical-examples)

---

## Purpose

This guide defines how work moves from roadmap planning to completed code and then to a reusable handoff record. The goal is to make progress predictable, reduce re-discovery, and keep architecture, implementation, and documentation in sync.

This process is optimized for a solo builder, but it is also intended to be safe for future collaboration.

---

## Operating Model

### Primary Rule

All implementation starts from a story in `docs/epics-and-stories.md`.

### Default Assumptions

- roadmap order is the default delivery order
- architecture is the source of truth for structural decisions
- handoffs are mandatory
- incomplete or vague stories must be clarified before coding
- verification happens before a story is marked done

### Anti-Patterns To Avoid

- starting work from a vague idea without updating the roadmap
- spreading one story across multiple unrelated branches of work
- implementing hidden scope that is not reflected in the story
- finishing code without updating documentation or writing a handoff

---

## Required Documents

The following docs are part of the working system, not optional references.

- `docs/README.md`
- `docs/architecture.md`
- `docs/epics-and-stories.md`
- `docs/handoff-template.md`
- `docs/handoffs/README.md`

The top-level `AGENTS.md` file is also part of the required implementation context for this repository.
The repository-local `.agents` directory is also part of the implementation context for active development.

### During Active Work

At minimum, an implementer should read:

1. `AGENTS.md`
2. `docs/architecture.md`
3. the current story in `docs/epics-and-stories.md`
4. the last relevant handoff in `docs/handoffs/`, if one exists

---

## Repo-Level Agent Guidance

The repository-level [AGENTS.md](c:\Users\kgonz\Herd\gsdavao-management-dashboard\AGENTS.md) file should be treated as the top-level implementation rules file for active development.

### Key Rules Currently Relevant To This Project

- use `search-docs` before code changes
- follow Laravel Boost workflow expectations
- respect existing directory structure
- do not change dependencies without approval
- prefer Wayfinder for frontend route usage
- use Pest for testing
- run the minimum relevant tests for changed behavior
- run Pint when PHP files change

### Precedence Rule

- `AGENTS.md` is repo-level workflow guidance
- `.agents` skills are domain- or tool-specific implementation guidance
- `docs/architecture.md` and `docs/epics-and-stories.md` define project structure and roadmap
- when these overlap, follow repo constraints from `AGENTS.md` and keep the docs aligned with them

---

## Local Agent Skills

Use the local [.agents](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents) skills as project-level implementation guidance when a story touches their area.

### Available Skills

- `fortify-development`
- `inertia-react-development`
- `laravel-best-practices`
- `pest-testing`
- `tailwindcss-development`
- `wayfinder-development`

### Default Mapping

- auth, login, password, verification, 2FA -> `fortify-development`
- Inertia pages, React forms, navigation, deferred props -> `inertia-react-development`
- controllers, requests, actions, models, policies, queries -> `laravel-best-practices`
- feature tests, unit tests, refactoring tests -> `pest-testing`
- Tailwind layout and component styling -> `tailwindcss-development`
- frontend-to-backend route wiring -> `wayfinder-development`

### Usage Rule

- review `AGENTS.md` before relying on local skill guidance
- review the relevant `.agents` skill before implementation when the story clearly falls into that area
- use `.agents` skills with Laravel Boost, not instead of Laravel Boost
- if a local skill and existing repo convention conflict, follow established repo convention and update docs if the convention is intended

---

## Default Workflow

### 1. Select The Next Story

- choose the next planned story in sequence
- if the order must change, update the roadmap first
- confirm all story dependencies are already done

### 2. Review The Story And Architecture

Before coding:

- review `AGENTS.md` for repo-level constraints and required workflow
- read the story objective
- read the in-scope and out-of-scope boundaries
- read the acceptance criteria
- review architecture sections relevant to the module
- review any relevant `.agents` skill files for the implementation area

### 3. Confirm Readiness

A story is ready when:

- the desired outcome is clear
- dependencies are complete
- the scope is small enough to finish coherently
- verification is obvious
- the story does not leave major implementation decisions unstated

If one of those is false, update the roadmap before implementation.

### 4. Consult Laravel Boost

Before making framework or schema decisions:

- search docs for the relevant Laravel, Inertia, Fortify, or Wayfinder pattern
- inspect schema or database direction before assuming model shapes
- inspect data needs before writing aggregates or reports

Boost is required when the implementer is relying on framework behavior rather than obvious repo-local code. Relevant `.agents` skills should be used alongside that step so implementation decisions match both framework guidance and project-local expectations, and `AGENTS.md` should be treated as the repo-level constraint set during that work.

### 5. Implement The Story

- build the smallest complete slice that satisfies the story
- follow current repo conventions
- keep structural changes aligned with `docs/architecture.md`
- avoid pulling in future-story scope

### 6. Verify The Story

- run the minimum relevant checks for the work
- add or update tests for changed behavior
- confirm the acceptance criteria are actually met

### 7. Update Documentation

Before closing the work:

- update story status in `docs/epics-and-stories.md`
- update `docs/architecture.md` if structural assumptions changed
- write the handoff file immediately

### 8. Recommend The Next Item

The handoff should always point to the next recommended story or epic.

---

## Story Readiness Standard

Every story should define:

- identifier
- title
- objective
- scope
- out-of-scope guardrails
- dependencies
- acceptance criteria
- deliverables
- required verification

### If A Story Is Not Ready

Do not code around missing decisions. Instead:

- tighten the acceptance criteria
- split the story
- add dependency notes
- update architectural assumptions if needed

---

## Implementation Rules

### Backend Rules

- keep controllers thin
- use form requests for validation and action-level authorization
- move reusable or multi-step operations into actions
- add policies when module access rules are introduced
- avoid large aggregation queries directly in controllers when they are reusable

### Frontend Rules

- keep pages composition-focused
- move reusable admin UI into `components/admin/...`
- use stable TypeScript contracts
- prefer server-driven props over duplicated client-only business state
- keep empty states and access states intentional

### Scope Control Rules

- one story should produce one coherent change set
- if a new need appears that belongs to another story, document it and stop widening scope silently
- if a story becomes too large during implementation, split it in the roadmap before continuing

### Naming Rules

- use reserved route names and URL patterns from `docs/architecture.md`
- keep module terminology consistent across models, controllers, pages, and handoffs
- use exact story IDs in handoff documents

---

## Verification Rules

### Default Verification Menu

- `php artisan test --compact --filter=...`
- `npm run lint:check`
- `npm run format:check`
- `npm run build`
- `vendor/bin/pint --dirty --format agent`

### Verification Expectations By Change Type

#### Backend behavior change

- targeted Pest feature tests
- Pint if PHP changed

#### Frontend page or layout change

- `npm run build`
- frontend lint or format checks as needed
- feature tests if routing or auth behavior changed

#### Authorization change

- authorized and unauthorized feature tests
- navigation visibility verification if applicable

#### Aggregation or reporting change

- feature tests and unit tests where calculation logic deserves isolation

### Verification Recording Rule

The handoff must state the exact commands that were run, or explicitly say they were not run and why.

---

## Done Criteria

A story is done only when all of the following are true:

- acceptance criteria are satisfied
- implementation matches current architecture direction
- tests were added or updated when behavior changed
- relevant verification commands were run
- documentation reflects the new reality
- story status is updated
- handoff file is written

### Not Done Examples

- code works but no handoff exists
- architecture changed but the architecture doc still says otherwise
- a role-sensitive flow was added without authorization tests
- the roadmap still says `Planned` after the story was implemented

---

## Handoff Rules

### Required Output Per Completed Story

1. update the story status in `docs/epics-and-stories.md`
2. update `docs/architecture.md` if structural decisions changed
3. create a handoff file in `docs/handoffs/`

### Required Output Per Completed Epic

1. ensure all relevant story statuses are final
2. write an epic handoff in `docs/handoffs/`
3. update architecture if the epic introduced durable structural changes
4. identify the entry condition for the next epic

### What Every Handoff Must Include

- exact item completed
- completion status and date
- objective summary
- what changed
- acceptance criteria mapping
- tests and commands run
- files or areas changed
- known issues or follow-ups
- next recommended item

### Writing Rules

- be factual, not promotional
- use exact story IDs
- use concrete dates
- use exact command strings where possible
- make it easy for the next work session to resume without re-discovery

---

## Epic Completion Rules

An epic is complete when:

- its required stories are done or intentionally removed with documentation
- architecture and roadmap are updated to reflect the implemented state
- cross-cutting decisions are captured
- an epic handoff has been written

### Epic Handoff Should Summarize

- completed scope
- reusable patterns established
- unresolved risks or debt
- deferred work
- next epic recommendation

---

## Documentation Update Rules

### Update `docs/architecture.md` When

- module boundaries change
- route strategy changes
- role model direction changes
- frontend structure conventions change
- data model assumptions materially change

### Update `docs/epics-and-stories.md` When

- story status changes
- sequencing changes
- dependencies change
- acceptance criteria change
- a story is split or merged

### Update `docs/README.md` When

- a new core document is introduced
- document responsibilities change

### Update `AGENTS.md` References In Docs When

- repo-level workflow expectations from `AGENTS.md` materially change
- new mandatory repo-level implementation rules are added

### Update `.agents` References In Docs When

- new project-local skills are added
- skill responsibilities materially change
- workflow expectations around `.agents` usage are updated

### Handoff Files Are Append-Only

After completion, a handoff should only be revised to correct factual mistakes or missing verification details.

---

## CI Alignment

The current repository CI workflows expect:

- Pint
- Prettier formatting
- ESLint
- frontend asset build
- Pest tests

Local completion should aim to match those categories so CI is not the first meaningful validation step.

---

## Practical Examples

### Example: Story With UI And Backend Changes

If a story adds member creation:

- update the member story status
- add feature tests for create access and validation
- run the targeted tests
- run Pint if PHP changed
- run `npm run build` if page wiring changed
- write the handoff with exact commands and changed files

### Example: Story That Changes Architecture

If a story introduces `/admin/members` route grouping:

- update the story status
- update route strategy in `docs/architecture.md`
- document the new convention in the handoff

### Example: Story That Is Partially Complete

If the story is not fully complete:

- do not mark it `Done`
- record what is complete
- identify the remaining gap in the roadmap or handoff
- keep the next step explicit
