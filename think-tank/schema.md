# Idea file format

Each idea is a single Markdown file in `ideas/`, named `idea-NNN-short-slug.md`.
It has **YAML front-matter** (machine-readable metadata) followed by a
**Markdown body** (the human pitch). The scoring engine reads both.

## Front-matter fields

```yaml
---
id: idea-001                 # required, unique, stable
title: Short descriptive title   # required
author: name or email        # required
created: 2026-05-29          # required, ISO date
status: proposed             # proposed | evaluating | scored | in-development | archived
tags: [research, tooling]    # optional, freeform
---
```

`status` is owned by humans/process; the scoring engine never changes it (it
only emits evaluations). A typical lifecycle:

`proposed → evaluating → scored → in-development` (or `archived`).

## Body sections

The body is free Markdown, but the engine scores best when these sections are
present (use these exact headings):

```markdown
## Problem
What problem or opportunity does this address? Who has it?

## Proposed solution
What is the idea, concretely?

## Why now
What makes this timely or newly possible?

## Risks & unknowns
What could make this fail or what's still uncertain?
```

Missing sections won't break scoring — the engine scores whatever is provided —
but sparse ideas will (rightly) score lower on criteria like feasibility.
