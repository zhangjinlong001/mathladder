# Installation

## 1. App (standalone)

Requirements: Node.js ≥ 18 (this project was developed and tested on Node 24).

```powershell
cd MathLadder
node src/cli.js selfcheck   # sanity
node src/cli.js demo        # offline end-to-end demo
```

Optional LLM config — create `config.json` (gitignored):

```json
{
  "llm": {
    "baseUrl": "https://api.deepseek.com",
    "apiKey": "sk-your-key",
    "model": "deepseek-chat",
    "wire": "responses"
  }
}
```

`wire` is `responses` (OpenAI Responses API) or `chat` (classic chat completions); works with OpenAI, DeepSeek, local Ollama-compatible servers, etc.

## 2. Codex skills

```powershell
powershell -ExecutionPolicy Bypass -File scripts/install-skills.ps1
```

Installs `math-foundations-ladder`, `math-material-hunter`, `research-log-miner` into `%USERPROFILE%\.codex\skills`. They become available on the next Codex turn.

## 3. Codex agents

```powershell
powershell -ExecutionPolicy Bypass -File scripts/install-agents.ps1
```

Installs `math-prerequisite-analyst`, `math-material-scout`, `math-verifier` into `%USERPROFILE%\.codex\agents` (custom agent TOML, per developers.openai.com/codex/subagents).

## 4. MCP servers

```powershell
powershell -ExecutionPolicy Bypass -File scripts/apply-codex-config.ps1
```

The script backs up `~/.codex/config.toml`, inherits any existing Zotero token, and appends only MCP server blocks that are not yet defined. Restart Codex afterward; verify with `codex mcp list`. See `mcp/README.md` for the recommended server list and per-server requirements.

## 5. Publish to GitHub

The app is a self-contained git repo:

```powershell
cd MathLadder
git init
git add .
git commit -m "MathLadder: frontier-math learning ladder app"
git branch -M main
git remote add origin https://github.com/<your-account>/mathladder.git
git push -u origin main
```

If you do not have a GitHub repo yet, create one at github.com/new named `mathladder` (public or private), then run the push above. Install the GitHub CLI (`winget install GitHub.cli`) for `gh repo create mathladder --public --source . --push`.

## 6. Companion research agents (recommended, optional)

- **Moonshine** (DeepMathLLM/Moonshine): autonomous mathematical research agent for conjecture generation and long-running project exploration. Requires Python 3.9+ (repair the machine's Python first).
- **ArXiv-Paper-Digest** (ilonae/ArXiv-Paper-Digest): daily arXiv monitoring with semantic filtering and local-LLM summaries.
- **Lean 4 + mathlib + LeanCopilot/Mozi**: formal verification of key lemmas — the gold-standard reliability layer for a long-horizon project.
