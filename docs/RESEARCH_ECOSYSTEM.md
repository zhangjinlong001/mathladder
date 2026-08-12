# Research ecosystem survey (2026-08)

Survey of skills, MCP servers, GitHub projects, and agents that can make long-horizon pure-mathematics research and learning dramatically more reliable. Everything below was found by live search on 2026-08; verify licenses and maintenance before adopting.

## 1. Codex configuration surfaces (official)

| Surface | Location | Status here |
|---------|----------|-------------|
| Skills | `~/.codex/skills/<name>/SKILL.md` | `.system` skills preinstalled; MathLadder adds 3 custom skills |
| MCP servers | `~/.codex/config.toml` `[mcp_servers.<name>]` | `llm_for_zotero` already configured |
| Custom agents | `~/.codex/agents/*.toml` | MathLadder adds 3 agents |
| Project instructions | `AGENTS.md` / `CLAUDE.md` | present in the research project root |
| Plugins | marketplace + `.codex-plugin/plugin.json` | optional future bundling |

Official docs anchors: `developers.openai.com/codex/mcp`, `developers.openai.com/codex/skills`, `developers.openai.com/codex/subagents`, `developers.openai.com/codex/config-reference`. (These pages returned HTTP 403 from this machine's network during setup; the formats were verified against the local `config.toml` and the openai/codex repository.)

## 2. Skills ecosystem

### Official curated skills (`github.com/openai/skills`, installable via the built-in `skill-installer`)

Relevant to this project:

- `pdf` — PDF extraction/processing (read papers)
- `transcribe` — audio/video → text (lecture videos)
- `jupyter-notebook` — computational notebooks (verify small computations)
- `notion-research-documentation` — research notes organization

Full curated list (45 skills): aspnet-core, chatgpt-apps, cli-creator, cloudflare-deploy, define-goal, figma-*, gh-address-comments, gh-fix-ci, hatch-pet, jupyter-notebook, linear, migrate-to-codex, netlify-deploy, notion-*, openai-docs, pdf, playwright-*, render-deploy, screenshot, security-*, sentry, speech, transcribe, vercel-deploy, winui-app, yeet.

### Community skill directories

- `philipbankier/awesome-agent-skills` — cross-platform directory (Claude/Codex/Cursor/Gemini)
- `neusse/awesome-codex-skills`, `composio-community/awesome-codex-skills` — practical Codex skill lists
- `RoggeOhta/awesome-codex-cli` — 150+ tools/skills/subagents/plugins for Codex CLI
- `Haibarakiku/awesome-skills` — 1000+ role skills (mostly non-math, useful for persona design)
- ClaudSkills catalog (`claudskills.com`) — 67,000+ indexed Agent Skills incl. math ones
- `aiskillstore/marketplace` — security-audited skills with `npx skillstore add` CLI

### Math-specific skills found

- `panpanc/math-skills` — cross-tool math skills (Claude Code/Codex/OpenCode/Cursor)
- `claude-math` (npm) — renders math as Unicode for terminals
- `math` unified skill (vibeeval/vibecosystem) — routes computation to the right tool
- `rohitg00/manim-video-generator/skills/math-visualizer` — **concept-decomposition DAG rules** (nodes=concepts, edges=requires; leaves=foundations) — same philosophy as MathLadder
- `vanderbilt-data-science/knowledge-spaces` — **10 skills implementing Knowledge Space Theory** (extract items → map concepts/competences → build surmise relations → construct knowledge space → validate → assess → generate materials → plan instruction). This is the pedagogical engine MathLadder's graph module is compatible with (MIT).

## 3. MCP servers (recommended set)

| Domain | Server | Notes |
|--------|--------|-------|
| Reference library | `llm_for_zotero` (already configured) | full Zotero read/write/search; highest value |
| Preprints | `Traves-Theberge/arxiv-mcp` (semantic discovery, citations, PDF downloads); `YounesBensafia/arxiv-reader-mcp`; `zlobste/arxiv-mcp` | Python/uvx |
| Scholarly graph | `leonjvr/semantic-scholar-mcp`; `semanticscholar-mcp-server` (npm) | citations, recommendations |
| Symbolic math | `amichae2/Math_MCP` (SymPy-based); `XBP-Europe/sagemath-mcp` (stateful Sage); `@yasogan/math-mcp` (mathjs/WASM, npm) | verify computations |
| Knowledge engine | `Garoth/wolframalpha-llm-mcp` | needs Wolfram App ID |
| Notes | `thinhnq3009/obsidian-local-rest-mcp` (npm) | read/write the Obsidian vault |
| Video lectures | `jkawamoto/mcp-youtube-transcript`; `@sinco-lab/mcp-youtube-transcript`; `umbertotancorre/youtube-mcp` | transcripts as Markdown |
| LaTeX | `TheTailorRetailored/latex-mcp`; `Yeok-c/latex-mcp-server`; `latexmk-mcp` (npm) | compile to PDF |
| Codex self-knowledge | `openaiDeveloperDocs` MCP (`developers.openai.com/mcp`) | official docs as tools |

Directories: `appcypher/awesome-mcp-servers`, `wong2/awesome-mcp-servers`, `HarperZ9/awesome-mcp-servers-2`, `Scottcjn/awesome-mcp-servers`.

## 4. GitHub projects / agents for frontier math research

| Project | What it gives | Adopt? |
|---------|---------------|--------|
| **DeepMathLLM/Moonshine** | autonomous math research agent: conjecture generation, persistent projects/sessions/memory, verification tools, typed research logs, provider slots, Tavily MCP | ★ strong candidate — configure as the project's research-mode agent (needs Python 3.9+) |
| **frenzymath/Danus** | orchestrates math reasoning agents with fact-graph memory (main agent steers worker swarm) | reference for agent orchestration design |
| **ZIB-IOL/The-Agentic-Researcher** | practical guide to AI-assisted research in math/ML with code | read as methodology |
| **IntelLabs/DeepMath** | lightweight math reasoning agent (Qwen3-4B + GRPO), Python executor | reference for reasoning-loop design |
| **MechMath/MechMath-agent-team** | general agent-based math research environment with specialist prompts | watch; young |
| **lean-dojo/LeanCopilot**, **frenzymath/mozi** | LLM-assisted theorem proving in Lean 4; formal verification gold standard | ★ install Lean 4 + mathlib for key-lemma verification |
| **vanderbilt-data-science/knowledge-spaces** | KST pipeline skills + JSON schema + `kst_utils.py` | ★ schema already interoperable; keep as companion |
| **ilonae/ArXiv-Paper-Digest** | daily arXiv digest with semantic filtering, local-LLM summaries, SQLite memory | ★ configure for frontier monitoring |
| **yukari502/Daily-Bio-Arxiv**, **DaizeDong/ChatGPT-ArXiv-Paper-Assistant** | arXiv daily scanners with LLM filtering | alternatives |
| **andyzengmath/Quiver-Math-Research-Agent** | VS Code extension: branching dialogue + RAG + paper writing | evaluate for writing phase |
| **ml1301215/research-math-assistant** | solve→verify→self-correct loop with LaTeX output | reference |
| **HenryNdubuaku/maths-cs-ai-compendium**, **brandonhimpfen/awesome-mathematics** | curated math learning resources | reference lists |
| **Clementio/PLRS** | SAKT knowledge tracing + DAG prerequisite constraints for personalized learning | reference for adaptive assessment |

## 5. Recommended configuration for THIS research project

### Layer A — foundations (installed now)

1. **MathLadder app + 3 skills + 3 agents** (this repo)
2. **Zotero MCP** (already active) — the paper library hub
3. **Obsidian vault** (existing) + optionally `obsidian-local-rest-mcp` for agent access

### Layer B — research power (next, after Python repair)

4. **Moonshine** research mode (`--mode research --project ktheory_soergel`) for conjecture generation and long-running exploration; feed it the project's feasibility report and roadmap
5. **ArXiv-Paper-Digest** monitoring `math.RT`, `math.AG`, `math.CO`, `math.QA` with keywords from `data/arxiv_topics.json`
6. **Lean 4 + mathlib** for formalizing key lemmas (e.g., the SB_n cellular structure, KL-polynomial identities)
7. **SageMath MCP** for symbolic checks (Kazhdan-Lusztig computations, q,t-Catalan data)

### Layer C — verification discipline

8. `math-verifier` agent + Moonshine's `verify_overall` for every project-level claim
9. Knowledge-space graph as the project's master prerequisite map, updated after every research conversation

## 6. Reliability notes

- The machine's Python install was broken at setup (`C:\Python314` missing); Node-based tooling works now, Python-based tooling (arXiv MCP variants, Sage, LaTeX MCP, Moonshine) requires repairing Python 3.10+.
- `developers.openai.com` and `raw.githubusercontent.com` were unreachable from this network (403/000); GitHub API and OpenAlex were reachable — MathLadder's materials module therefore falls back to OpenAlex automatically.
- Never commit API keys/tokens (the MCP installer inherits the Zotero token from the existing config instead of hard-coding it).
