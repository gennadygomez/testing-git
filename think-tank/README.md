# AI Think Tank — Idea Repository (Prototype)

A structured repository where ideas are **submitted**, **evaluated by an AI on
a fixed set of criteria**, and **ranked** for collective development.

This is a *structure prototype*: the data model and the AI scoring layer are
real and runnable; the front-end / collaboration surface (web app, Notion, etc.)
is intentionally left open so it can be layered on later.

## How it works

```
ideas/*.md                    scripts/score_ideas.py            evaluations/*.md
┌────────────────┐            ┌──────────────────────┐          ┌────────────────┐
│ one file per   │            │ Claude scores each   │          │ per-idea score │
│ idea (YAML     │  ───────▶  │ idea against the     │  ─────▶  │ + rationale    │
│ front-matter + │            │ rubric (criteria)    │          │                │
│ markdown body) │            │ → structured JSON    │          │ LEADERBOARD.md │
└────────────────┘            └──────────────────────┘          └────────────────┘
```

1. **Submit** — drop a Markdown file in `ideas/` following `schema.md`.
2. **Evaluate** — run `scripts/score_ideas.py`. Claude scores every idea on the
   criteria defined in `rubric.yaml`, with a 1–10 score and written rationale
   per criterion.
3. **Rank** — the script computes a weighted total and writes a ranked
   `LEADERBOARD.md`, plus a detailed evaluation file per idea.

The git history *is* the audit trail: ideas, rubric changes, and evaluation
runs are all version-controlled, and pull requests can serve as the human
"collective evaluation" layer on top of the AI scoring.

## Quick start

```bash
cd think-tank
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

export ANTHROPIC_API_KEY=sk-ant-...      # required for a real scoring run
python scripts/score_ideas.py            # score every idea in ideas/
python scripts/score_ideas.py --dry-run  # parse + validate only, no API calls
```

Outputs land in `evaluations/` and `LEADERBOARD.md`.

## The scoring criteria

Defined in `rubric.yaml` and editable without touching code. Defaults:

| Criterion        | Weight | 10 means…                                     |
|------------------|:------:|-----------------------------------------------|
| `novelty`        |  0.20  | genuinely original / non-obvious              |
| `feasibility`    |  0.20  | clearly buildable with known means            |
| `impact`         |  0.30  | large, broad, durable upside                  |
| `effort`         |  0.15  | minimal effort to a first useful version      |
| `strategic_fit`  |  0.15  | strongly aligned with the think tank's mission|

> `effort` is scored so that **higher = less effort** — it folds into the
> weighted total the same direction as every other criterion.

## What's deliberately not here (yet)

- **Front-end / collaboration surface.** Today the "collective" layer is git +
  PRs. Swappable for a web app or a Notion-backed flow later.
- **Notion sync.** Not wired up — this environment has no Notion integration
  connected. The scoring engine is platform-agnostic, so a Notion adapter would
  read/write ideas via the Notion API and call the same scoring functions.
- **Clustering / dedupe / discussion summarization.** The AI layer is scoped to
  *scoring on criteria* for this prototype.

## Files

| Path                     | Purpose                                             |
|--------------------------|-----------------------------------------------------|
| `schema.md`              | The idea file format (front-matter fields + body).  |
| `rubric.yaml`            | Scoring criteria, weights, and the 1–10 anchors.    |
| `ideas/`                 | One Markdown file per idea (sample ideas included). |
| `scripts/models.py`      | Idea parsing + Pydantic schema for the AI output.   |
| `scripts/score_ideas.py` | The scoring engine (Claude API).                    |
| `evaluations/`           | Generated per-idea evaluations (created on run).    |
| `LEADERBOARD.md`         | Generated ranking (created on run).                 |
