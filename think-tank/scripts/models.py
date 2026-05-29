"""Data model for the AI think tank: idea parsing + the AI evaluation schema.

Two responsibilities:
  1. Parse idea Markdown files (YAML front-matter + body) into `Idea` objects.
  2. Define the Pydantic schema Claude must fill in when scoring an idea.

The criteria are NOT hard-coded here — they're loaded from rubric.yaml and the
evaluation is validated dynamically against whatever criteria that file defines.
"""

from __future__ import annotations

import datetime as _dt
from dataclasses import dataclass
from pathlib import Path

import yaml
from pydantic import BaseModel, Field, create_model


# --------------------------------------------------------------------------- #
# Rubric                                                                       #
# --------------------------------------------------------------------------- #
@dataclass
class Criterion:
    key: str
    weight: float
    description: str
    anchors: dict[str, str]


@dataclass
class Rubric:
    mission: str
    criteria: list[Criterion]

    @classmethod
    def load(cls, path: Path) -> "Rubric":
        data = yaml.safe_load(path.read_text())
        criteria = [
            Criterion(
                key=c["key"],
                weight=float(c["weight"]),
                description=c["description"],
                anchors={str(k): v for k, v in c.get("anchors", {}).items()},
            )
            for c in data["criteria"]
        ]
        return cls(mission=data["mission"].strip(), criteria=criteria)

    def weight_for(self, key: str) -> float:
        return next(c.weight for c in self.criteria if c.key == key)


# --------------------------------------------------------------------------- #
# Ideas                                                                        #
# --------------------------------------------------------------------------- #
@dataclass
class Idea:
    id: str
    title: str
    author: str
    created: str
    status: str
    tags: list[str]
    body: str
    path: Path

    @classmethod
    def from_file(cls, path: Path) -> "Idea":
        text = path.read_text()
        meta, body = _split_front_matter(text)
        missing = [k for k in ("id", "title", "author", "created") if k not in meta]
        if missing:
            raise ValueError(f"{path.name}: missing front-matter field(s): {missing}")
        created = meta["created"]
        if isinstance(created, (_dt.date, _dt.datetime)):
            created = created.isoformat()
        return cls(
            id=str(meta["id"]),
            title=str(meta["title"]),
            author=str(meta["author"]),
            created=str(created),
            status=str(meta.get("status", "proposed")),
            tags=list(meta.get("tags") or []),
            body=body.strip(),
            path=path,
        )


def _split_front_matter(text: str) -> tuple[dict, str]:
    """Split a `--- ... ---` YAML front-matter block from the Markdown body."""
    if not text.lstrip().startswith("---"):
        raise ValueError("file does not start with a YAML front-matter block")
    # Tolerate leading blank lines before the first fence.
    text = text.lstrip()
    parts = text.split("---", 2)
    # parts[0] is empty (before first ---), parts[1] is YAML, parts[2] is body.
    if len(parts) < 3:
        raise ValueError("front-matter block is not closed with a second '---'")
    meta = yaml.safe_load(parts[1]) or {}
    return meta, parts[2]


# --------------------------------------------------------------------------- #
# AI evaluation schema (dynamic, built from the rubric)                        #
# --------------------------------------------------------------------------- #
class CriterionScore(BaseModel):
    score: int = Field(ge=1, le=10, description="1-10, where 10 is best.")
    rationale: str = Field(description="One or two sentences justifying the score.")


def build_evaluation_model(rubric: Rubric) -> type[BaseModel]:
    """Create a Pydantic model with one CriterionScore field per rubric criterion,
    plus a summary and a recommendation. Used as the structured-output schema."""
    from typing import Literal

    fields: dict[str, tuple] = {
        c.key: (CriterionScore, Field(description=c.description))
        for c in rubric.criteria
    }
    fields["summary"] = (
        str,
        Field(description="A 2-3 sentence overall assessment of the idea."),
    )
    fields["recommendation"] = (
        Literal["develop", "refine", "park", "reject"],
        Field(description="develop = pursue now; refine = promising, needs work; "
                          "park = revisit later; reject = not worth pursuing."),
    )
    return create_model("IdeaEvaluation", **fields)


def weighted_total(evaluation: BaseModel, rubric: Rubric) -> float:
    """Weighted sum of criterion scores, on the same 1-10 scale."""
    total = 0.0
    for c in rubric.criteria:
        cs: CriterionScore = getattr(evaluation, c.key)
        total += cs.score * c.weight
    return round(total, 2)
