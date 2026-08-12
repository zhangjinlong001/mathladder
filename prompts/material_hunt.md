# High-quality material hunt

Given a concept (with its decomposition chain), find the **best learning materials** in order of pedagogical efficiency.

## Output format (JSON)

```json
{
  "concept": "<concept>",
  "materials": [
    {
      "title": "<title>",
      "author": "<author(s)>",
      "kind": "textbook | lecture-notes | course-page | arxiv-paper | video | survey",
      "url": "<stable URL, may be empty>",
      "quality": "classic | standard | authoritative | draft",
      "rung": "<which rung of the chain this material serves>",
      "note": "<why this is the right material, what chapters/sections>"
    }
  ]
}
```

## Rules

1. Order by pedagogical efficiency for a self-studying researcher (notes → textbook → survey → original paper).
2. Prefer **open access**: arXiv, author homepages, university course pages, MIT OCW.
3. For videos, note the channel/lecturer and whether transcripts are available.
4. Distinguish `classic` (canonical, stable for decades) from `authoritative` (the research source) from `draft` (possibly unreliable).
5. Never fabricate URLs; an empty URL with a search hint is better than a wrong link.
