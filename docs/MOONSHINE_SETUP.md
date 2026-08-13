# Moonshine setup (as performed on 2026-08-13)

**Moonshine** (github.com/DeepMathLLM/Moonshine) is the autonomous mathematical-research agent configured alongside MathLadder: conjecture generation, persistent projects/sessions/memory, typed research logs, and built-in verification tools.

## 1. Fix Python with uv (no admin needed)

The machine's Python was broken (`C:\Python314` missing while the `py` launcher pointed at it). `uv` was already installed; uv installs standalone Pythons at user level:

```powershell
uv python install 3.11
uv run --python 3.11 python --version   # verify
```

## 2. Clone and install Moonshine

```powershell
git clone https://github.com/DeepMathLLM/Moonshine.git "D:\K_Theory_Soergel_Bimodule\Tools\Moonshine"
cd "D:\K_Theory_Soergel_Bimodule\Tools\Moonshine"
uv venv --python 3.11 .venv
uv pip install -e ".[all]"
.\.venv\Scripts\python.exe -m moonshine --help
```

## 3. Initialize runtime home and provider

```powershell
$HOME_RUNTIME = "D:\K_Theory_Soergel_Bimodule\Tools\moonshine-home"
.\.venv\Scripts\python.exe -m moonshine --home $HOME_RUNTIME init

# DeepSeek (OpenAI-compatible chat completions); key stored locally, not echoed
$k = [regex]::Match((Get-Content -Raw "$env:USERPROFILE\.codex\config.toml"), 'experimental_bearer_token\s*=\s*"([^"]+)"').Groups[1].Value
.\.venv\Scripts\python.exe -m moonshine --home $HOME_RUNTIME provider --target main `
  --openai-compatible --base-url "https://api.deepseek.com" --model "deepseek-chat" `
  --api-key-env "DEEPSEEK_API_KEY" --set-api-key $k

.\.venv\Scripts\python.exe -m moonshine --home $HOME_RUNTIME provider --show
```

Verify with a live call:

```powershell
.\.venv\Scripts\python.exe -m moonshine --home $HOME_RUNTIME ask --mode chat --project test "Reply with exactly: Moonshine OK"
```

## 4. Research project

The project workspace was pre-seeded at:

```
moonshine-home/projects/ktheory_soergel/workspace/problem.md
moonshine-home/projects/ktheory_soergel/rules.md
```

Start research mode:

```powershell
.\.venv\Scripts\python.exe -m moonshine --home $HOME_RUNTIME shell --mode research --project ktheory_soergel
```

One-shot continuation:

```powershell
.\.venv\Scripts\python.exe -m moonshine --home $HOME_RUNTIME ask --mode research --project ktheory_soergel --max-iterations 20 "Continue from the current project memory and advance the research."
```

## 5. Optional extras

- **Tavily web search** (recommended for literature checks): `python -m moonshine mcp --set-tavily-key`, then `--enable-tavily`; needs an API key from app.tavily.com.
- **Verification provider**: `provider --target verification --dedicated` with a stronger model for `verify_overall` calls (currently inherits `main`).
- **Formal verification**: install Lean 4 + mathlib and use LeanCopilot/Mozi to machine-check key lemmas.
