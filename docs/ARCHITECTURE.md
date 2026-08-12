# MathLadder architecture

## Design goals

- **Zero dependencies**: a working Node.js ≥ 18 runtime is the only requirement. Every subsystem is standard library.
- **Domain-agnostic**: nothing is hard-coded to one research direction. The K-theory/Soergel seeds are *examples*; any frontier topic is supported by adding entries to `data/concept_index.json` (and optionally `data/arxiv_topics.json`).
- **Offline-first**: seeded knowledge (subject ontology, concept chains, textbook registry, exercise bank) makes the app useful immediately; an LLM is an additive enhancement, never a requirement.
- **Traceable**: every output keeps the full advanced→foundational chain with definitions and "why needed"; reports are versioned files, not chat.

## Pipeline

```
ingest ──► mine ──► decompose ──► ladder ──► reports ──► knowledge graph
   │           │          │
   │           └─► concepts + implicit prerequisites (LLM or offline scan)
   │                      │
   │                      └─► chain: advanced → foundational (LLM or seeded index)
   │
   └─► materials: textbook registry + arXiv/OpenAlex ──► convert (tex/md/html)
```

## Modules

| Module | File | Responsibility |
|--------|------|----------------|
| Data | `src/lib/data.js` | loads JSON data; subject/concept lookup |
| Ontology | `src/lib/ontology.js` | discipline map, prerequisite closure, offline chain builder |
| LLM | `src/lib/llm.js` | OpenAI-compatible `responses`/`chat` client; loose JSON parsing |
| Ingest | `src/lib/ingest.js` | transcript parsing (JSONL any-shape, MD, text); excerpting |
| Decompose | `src/lib/decompose.js` | concept/example decomposition (LLM with offline fallback) |
| Exercises | `src/lib/exercises.js` | classic exercise selection + counterexample drills |
| Materials | `src/lib/materials.js` | arXiv Atom client, OpenAlex fallback, textbook registry |
| Convert | `src/lib/convert.js` | LaTeX→Markdown→HTML, MathJax-ready HTML wrapper (dark mode) |
| Graph | `src/lib/graph.js` | KST-style knowledge graph: items, relations, closure, states, fringes, cycles |
| Report | `src/lib/report.js` | Markdown/HTML/Obsidian report writers |
| CLI | `src/cli.js` | `demo/ingest/decompose/chain/exercises/counterexample/materials/convert/graph/serve/subjects/...` |
| Server | `src/server.js` | zero-dependency local dashboard (`http://127.0.0.1:8787`) |

## Data model

### Subject ontology (`data/subjects.json`)

14 foundational disciplines, each with aliases, description, prerequisite subject ids, and canonical texts. The prerequisite relation is a DAG:

```
logic ─┬─► calculus ──► topology ──► algebraic_topology
       ├─► linear_algebra ──► abstract_algebra ──► homological_algebra ──► ...
       └─► category_theory ──► (homological_algebra, representation_theory)
```

### Concept index (`data/concept_index.json`)

Each entry: `concept`, `aliases`, `disciplines`, `why`, `chain` (array of rungs with `term`, `discipline`, `level` 1–5, `note`), optional `example_chain`. Rungs must descend monotonically to level 5.

### Knowledge graph (`src/lib/graph.js`)

Schema-compatible with the open **knowledge-spaces** project (vanderbilt-data-science): `items[]`, `surmise_relations[]`, `competences[]`, `knowledge_states[]`, `learning_paths[]`, `student_states{}`. Utilities: transitive closure, state enumeration (downward-closed subsets), inner/outer fringes, cycle detection.

## Extending to a new research direction

1. Add the direction's core concepts to `data/concept_index.json` (with chains — the LLM can draft them, you verify).
2. Add arXiv topic seeds to `data/arxiv_topics.json` for frontier monitoring.
3. Add textbooks/lecture notes to `data/textbook_registry.json`.
4. Run `node src/cli.js ingest` on real project conversations and decompose the extracted concepts.
5. Maintain the generated knowledge graph as the study backlog; outer fringe = next topics.

## Reliability properties

- Offline fallbacks never fabricate; they clearly mark source as `seeded-index` / `subject-fallback` / `llm`.
- LLM JSON output is parsed tolerantly (fenced blocks, trimmed braces) and failures degrade to offline skeletons.
- URLs in the textbook registry are curated; the material scout must verify live links before recommending (never fabricate).
- Claim discipline (definition/theorem/conjecture/...) is enforced in prompts and skills.
