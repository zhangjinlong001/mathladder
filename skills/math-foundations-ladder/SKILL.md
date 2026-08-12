---
name: math-foundations-ladder
description: Decompose advanced pure-mathematics concepts into complete reasoning chains down to foundational disciplines (logic, calculus, linear algebra, abstract algebra, topology, category theory, homological algebra, algebraic geometry, commutative algebra, representation theory, Lie theory, differential geometry, low-dimensional topology). Use when the user asks to understand an advanced concept from the ground up, to build a prerequisite chain for a research conversation's math requirements, to generate textbook-level exercises or counterexamples, or to study a specific frontier topic such as K-theory Soergel bimodules, Hecke algebras, blob algebras, LLT/Kostka/Macdonald polynomials, or derived categories.
---

# Math Foundations Ladder

Turn any advanced mathematics concept into a full ladder: research frontier → advanced graduate → graduate → undergraduate → foundational, with definitions and "why needed" at every rung, plus classic exercises and counterexamples.

## Resolve the app

The companion app is **MathLadder** (zero-dependency Node.js). Locate it in this order:

1. `$env:MATHLADDER_DIR` (or `MATHLADDER_DIR` on POSIX)
2. A `MathLadder/` directory in the workspace with `src/cli.js`
3. The current directory if `src/cli.js` exists

## Core workflow

1. **Decompose a concept**

   ```powershell
   node src/cli.js decompose "<concept>" --graph
   ```

   Reports are written to `out/` (Markdown, HTML, Obsidian note) and a KST-style knowledge graph to `graphs/generated/`. Review the ladder and correct any rung that is not genuinely required by the rung above it.

2. **Build a chain quickly**

   ```powershell
   node src/cli.js chain "<concept>" --depth 6
   ```

3. **Get exercises / counterexamples**

   ```powershell
   node src/cli.js exercises "<discipline>" --count 3
   node src/cli.js counterexample "<claim-or-intuition>"
   ```

4. **Use the LLM for deeper output** (recommended): create `config.json` next to `package.json`:

   ```json
   { "llm": { "baseUrl": "https://api.deepseek.com", "apiKey": "sk-...", "model": "deepseek-chat", "wire": "responses" } }
   ```

   Offline mode still works and always produces a valid skeleton from `data/concept_index.json`.

## Quality rules

- **Preserve the full chain**: never jump from a level-2 term to a level-5 term; insert missing rungs.
- **Definitions must be precise statements**, not motivations. If a definition needs a caveat, state it.
- **Distinguish statuses**: known fact, definition, proposition, theorem, lemma, example, computation, conjecture, working hypothesis, open problem. Never present a conjecture as a theorem.
- **Exercises must be classic textbook-style** problems with named references (e.g., "Weibel 1.3.1"). Prefer the seeded bank in `data/exercise_bank.json`; mark adapted problems.
- **Counterexamples must be minimal**: say exactly which hypothesis is dropped.
- If the user's concept is not in `data/concept_index.json`, add it (concept, disciplines, why, chain) so the seed index accumulates the project's knowledge.

## Reference files

- `prompts/decompose_concept.md` — the full decomposition prompt (also used by the app)
- `prompts/decompose_example.md` — worked-example resolution ladder
- `prompts/exercises.md`, `prompts/counterexamples.md` — exercise generation rules
- `data/subjects.json` — foundational disciplines and prerequisite structure
