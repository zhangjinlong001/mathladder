---
name: research-log-miner
description: Mine research-project conversations and transcripts (Codex .agents JSONL session traces, Markdown logs, pasted excerpts) to extract explicit mathematics concepts, implicit prerequisites, open questions, and recommended learning chains. Use when the user wants to understand what mathematics a research conversation depends on, turn project dialogue into a study backlog, or verify that the research team's claims are backed by established foundations.
---

# Research Log Miner

Turn research conversation logs into a structured mathematics requirement report, then feed it into the foundations ladder.

## Resolve the app

Locate **MathLadder** (zero-dependency Node.js): `$env:MATHLADDER_DIR`, a `MathLadder/` dir in the workspace, or the current dir if `src/cli.js` exists.

## Core workflow

1. **Mine a transcript**

   ```powershell
   node src/cli.js ingest <transcript.jsonl|notes.md|text>
   ```

   The parser handles JSONL session traces (any message shape), Markdown, and plain text. Offline mode scans the seeded concept index; with an LLM configured it also infers implicit prerequisites and open questions.

2. **Decompose the requirements**

   ```powershell
   node src/cli.js decompose "<concept from the report>" --graph
   ```

3. **Track mastery** — the generated knowledge graph (`graphs/generated/*.json`) records items, prerequisite relations, feasible knowledge states, and fringes; use it as a study backlog:

   - outer fringe = what to study next
   - inner fringe = what was just mastered

## Mining rules

- Preserve verbatim quotes in `context`; never put words in the user's mouth.
- `explicit_concepts` = terms actually used; `implicit_prerequisites` = concepts silently presupposed (e.g., "derived tensor product" presupposes triangulated categories).
- Confidence reflects how certain the concept is genuinely required, not familiarity with it.
- `recommended_chains` should prioritize concepts whose absence blocks the project's next step.
- After mining, cross-check each claim in the conversation against the ladder: any research-level assertion should sit on rungs whose foundations are either mastered or scheduled.

## Reference files

- `prompts/transcript_mining.md` — the mining prompt
- `src/lib/ingest.js` — parser behavior and accepted formats
- `src/lib/graph.js` — knowledge-graph schema (KST-style, interoperable with vanderbilt-data-science/knowledge-spaces)
