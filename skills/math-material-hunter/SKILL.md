---
name: math-material-hunter
description: Find the highest-quality learning and research materials for any mathematics topic — classic textbooks, free lecture notes, course pages, arXiv/preprint sources, and videos with transcripts — and convert them between LaTeX, Markdown, and HTML. Use when the user needs to study a concept from primary sources, needs a reading list for a research topic (e.g., K-theory Soergel bimodules, symplectic blob algebra, character sheaves), wants PDF/LaTeX/notes converted to another format, or wants materials matched to a specific rung of a concept ladder.
---

# Math Material Hunter

Locate the best open materials for a mathematics topic and normalize their formats.

## Resolve the app

Locate **MathLadder** (zero-dependency Node.js): `$env:MATHLADDER_DIR`, a `MathLadder/` dir in the workspace, or the current dir if `src/cli.js` exists.

## Core workflow

1. **Hunt materials**

   ```powershell
   node src/cli.js materials "<topic>" --limit 8
   ```

   The command merges the seeded textbook registry (`data/textbook_registry.json`) with live arXiv / OpenAlex search results. When a topic matches a seeded concept, registry entries are ordered by pedagogical efficiency first.

2. **Registry-only listing**

   ```powershell
   node src/cli.js textbooks
   ```

3. **Convert formats**

   ```powershell
   node src/cli.js convert paper.tex --to html
   node src/cli.js convert notes.md --to html
   ```

   Output goes to `out/` by default. LaTeX math is preserved as MathJax-compatible delimiters in HTML.

## Source hierarchy (prefer in this order)

1. Open-access lecture notes and course pages (Vakil FOAG, Hatcher, Weibel PDF, MIT OCW)
2. Classic textbooks (Springer GTM etc.) — cite chapters/sections
3. Surveys
4. Original research papers (arXiv / OpenAlex)
5. Videos — prefer ones with transcripts; note the lecturer and course

## Rules

- **Never fabricate URLs.** An empty URL with a search hint is better than a wrong link. Verify downloads before recommending.
- Distinguish `classic` (canonical), `standard`, `authoritative` (the research source), and `draft` materials.
- When using the Zotero MCP (`llm_for_zotero`), prefer importing found items into the user's Zotero library and cite from there.
- For frontier topics, also check the project's own `Papers/` and `Tex_Sources/` directories before downloading duplicates.
- Match materials to ladder rungs: for each recommended item say which rung it serves (frontier → foundations).

## Reference files

- `data/textbook_registry.json` — curated registry (extend it as you discover more sources)
- `prompts/material_hunt.md` — the hunt prompt used by the app
- `mcp/README.md` — recommended MCP servers (arXiv, Semantic Scholar, Zotero, YouTube transcripts)
