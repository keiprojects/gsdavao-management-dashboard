# Church Dashboard Docs

This `docs` folder is the source of truth for how the church admin dashboard is designed, delivered, and handed off.

## Documents

- [architecture.md](./architecture.md): Application architecture, module boundaries, naming conventions, and Laravel Boost workflow expectations.
- [development-process.md](./development-process.md): Default execution process for building features from story selection through handoff.
- [epics-and-stories.md](./epics-and-stories.md): Sequential roadmap of epics and stories for the v1 church admin dashboard.
- [handoff-template.md](./handoff-template.md): Standard template for story and epic completion handoffs.
- [handoffs/README.md](./handoffs/README.md): Rules for storing completed handoff records.

## Repo-Level Guidance

This repository also includes a top-level [AGENTS.md](c:\Users\kgonz\Herd\gsdavao-management-dashboard\AGENTS.md) file. It should be treated as repo-level implementation guidance for:

- Laravel Boost workflow expectations
- search-docs requirements before code changes
- Laravel, Inertia, Wayfinder, Pint, and Pest usage rules
- structure and dependency constraints
- test enforcement expectations
- project-specific implementation conventions

## Local Agent Skills

This repository also includes local implementation guidance under [.agents](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents).

Available project skills:

- [fortify-development](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents\skills\fortify-development\SKILL.md)
- [inertia-react-development](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents\skills\inertia-react-development\SKILL.md)
- [laravel-best-practices](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents\skills\laravel-best-practices\SKILL.md)
- [pest-testing](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents\skills\pest-testing\SKILL.md)
- [tailwindcss-development](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents\skills\tailwindcss-development\SKILL.md)
- [wayfinder-development](c:\Users\kgonz\Herd\gsdavao-management-dashboard\.agents\skills\wayfinder-development\SKILL.md)

These skills should be treated as project-local implementation guidance alongside [AGENTS.md](c:\Users\kgonz\Herd\gsdavao-management-dashboard\AGENTS.md), Laravel Boost, and the docs in this folder.

## Working Rules

- Start work from an approved story, not from an idea or ad hoc task.
- Review [AGENTS.md](c:\Users\kgonz\Herd\gsdavao-management-dashboard\AGENTS.md) for repo-level implementation constraints.
- Review [architecture.md](./architecture.md) and the active story before implementation.
- Review relevant `.agents` skills before implementing framework-specific work.
- Use Laravel Boost guidance before making framework, schema, or structural decisions.
- Keep work aligned to the numbered roadmap in [epics-and-stories.md](./epics-and-stories.md).
- Every completed story or epic must produce a handoff document in `docs/handoffs/`.

## Recommended Reading Order

1. [architecture.md](./architecture.md)
2. [development-process.md](./development-process.md)
3. [AGENTS.md](c:\Users\kgonz\Herd\gsdavao-management-dashboard\AGENTS.md)
4. [epics-and-stories.md](./epics-and-stories.md)
5. [handoff-template.md](./handoff-template.md)

## Maintenance

- Update architecture when structural decisions change.
- Update the roadmap when scope, sequencing, or story definitions change.
- Keep handoffs append-only after work is completed.
