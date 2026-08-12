# MathLadder

**MathLadder** is a research-grade, dependency-free (Node.js ≥ 18) app for learning *any* frontier pure-mathematics direction with a solid foundation. It is built for long-horizon mathematical research: every advanced claim made during a research conversation is traced down, step by step, to the foundational disciplines (algebraic geometry, commutative algebra, algebraic topology, homological algebra, differential geometry, low-dimensional topology, Lie theory, representation theory, linear algebra, calculus, ...), with the full reasoning chain preserved, textbook-level exercises and counterexamples supplied, and high-quality source material located and converted on demand.

## What it does

```
research conversation / selected text / arXiv id / concept
        │
        ▼
┌────────────────── INGEST ──────────────────┐
│ .agents JSONL transcripts, Markdown notes,  │
│ plain text, arXiv abstracts                │
└──────────────────┬─────────────────────────┘
        │ extract advanced concepts + implicit prerequisites
        ▼
┌────────────────── DECOMPOSE ───────────────┐
│ advanced concept → discipline map          │
│ prerequisite DAG down to foundational      │
│ subjects; each rung: definition, why it is │
│ needed, source discipline, exercises       │
└──────────────────┬─────────────────────────┘
        │
        ▼
┌────────────── MATERIALS & VERIFY ──────────┐
│ arXiv search / textbook registry / lecture │
│ notes; LaTeX ⇄ Markdown ⇄ HTML conversion; │
│ classic exercises + counterexamples        │
└──────────────────┬─────────────────────────┘
        ▼
   report: Markdown / HTML / Obsidian note / JSON graph
```

The app ships with:

- **Subject ontology** — 12 foundational disciplines with prerequisite structure (`data/subjects.json`).
- **Concept index** — seeded advanced concepts with hand-written prerequisite chains (extensible: add any concept).
- **Textbook registry** — classic textbooks, lecture notes, and course pages per subject (`data/textbook_registry.json`).
- **Exercise bank** — classic textbook-level exercises and counterexamples per subject (`data/exercise_bank.json`).
- **arXiv client** — search/fetch metadata for any topic, no API key required.
- **Format conversion** — LaTeX → Markdown → HTML (lightweight, self-contained), Markdown → HTML reports.
- **LLM backends** — OpenAI-compatible `Responses` and `Chat Completions` APIs (works with OpenAI, DeepSeek, local Ollama, ...). In offline mode it uses the built-in knowledge to produce a valid skeleton.
- **Local web dashboard** — zero-dependency HTML UI (`mathladder serve`).
- **Codex integration** — bundled skills, custom agents (TOML), and MCP server recipes so the app plugs into Codex/Claude-style agent workflows.

## Quick start

```bash
node src/cli.js demo                 # offline end-to-end demo (no API key needed)
node src/cli.js ingest path/to/transcript.jsonl
node src/cli.js decompose "K-theoretic Kazhdan-Lusztig polynomials"
node src/cli.js chain "Soergel bimodule" --depth 6
node src/cli.js exercises "homological algebra" --count 3
node src/cli.js materials "K-theory Soergel bimodules" --limit 5
node src/cli.js convert paper.tex --to md
node src/cli.js serve                # http://127.0.0.1:8787
```

### LLM configuration (optional but recommended)

Create `config.json` (gitignored) or set environment variables:

```json
{
  "llm": {
    "baseUrl": "https://api.deepseek.com",
    "apiKey": "sk-...",
    "model": "deepseek-chat",
    "wire": "responses"
  }
}
```

Environment variables: `MATHLADDER_LLM_BASE_URL`, `MATHLADDER_LLM_API_KEY`, `MATHLADDER_LLM_MODEL`, `MATHLADDER_LLM_WIRE` (`responses` | `chat`).

## Repository layout

```
MathLadder/
├── data/          subject ontology, concept index, textbook registry, exercise bank
├── prompts/       decomposition / exercise / material-hunt / transcript-mining prompts
├── src/           CLI, web server, libraries (ingest, ontology, decompose, materials, convert, llm, graph)
├── skills/        Codex skills (math-foundations-ladder, math-material-hunter, research-log-miner)
├── agents/        Codex custom agent TOML definitions
├── mcp/           MCP server recipes and installer
├── scripts/       installers for skills/agents/Codex config
└── docs/          architecture, ecosystem research report, usage, installation
```

## Learning loop (how to use it daily)

1. **Mine the research conversation**: `mathladder ingest <transcript>` extracts the math requirements that appeared while the project advanced.
2. **Trace foundations**: for any extracted concept, `mathladder chain <concept>` returns the full advanced → foundational chain with definitions and "why needed" at every rung.
3. **Work examples and counterexamples**: `mathladder exercises <discipline>` provides classic textbook-level problems; `mathladder counterexample <claim>` builds counterexample drills.
4. **Get the material**: `mathladder materials <topic>` searches arXiv and consults the textbook registry; `mathladder convert` normalizes any format.
5. **Persist**: reports are written to `out/` as Markdown, HTML, and Obsidian notes, plus a KST-style knowledge graph JSON that accumulates your mastered items.

## License

MIT.
