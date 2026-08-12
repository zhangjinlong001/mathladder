# MCP servers for mathematical research & learning

The Model Context Protocol lets Codex call external tools. MathLadder works without any MCP server (arXiv/OpenAlex are built in), but these servers make research dramatically more reliable:

| Server | Purpose | Run | Key |
|--------|---------|-----|-----|
| `llm_for_zotero` | read/write your Zotero library (papers, notes, collections) | HTTP (already configured) | Zotero + LLM for Zotero plugin |
| `arxiv` (arxiv-reader-mcp) | arXiv search + full-text extraction + PDF download | `uvx arxiv-reader-mcp` | none |
| `semantic_scholar` | citation graph, recommendations, 200M+ papers | `npx semanticscholar-mcp-server` | none (higher rate w/ key) |
| `obsidian` | read/write your Obsidian vault (study notes) | `npx obsidian-local-rest-mcp` | Obsidian Local REST API key |
| `math` (mathjs) | exact arithmetic, matrices, unit conversion | `npx @yasogan/math-mcp` | none |
| `wolframalpha` | symbolic answers, step-by-step knowledge | `npx wolfram-alpha-mcp-server` | Wolfram App ID |
| `youtube_transcript` | transcripts of math lecture videos | `npx @sinco-lab/mcp-youtube-transcript` | none |
| `latex` | compile LaTeX to PDF | `uvx latex-mcp-server` | local TeX install |

## Install

1. Edit `mcp/mcp-servers.example.toml`, fill in the tokens, and run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/apply-codex-config.ps1
   ```

   The script backs up `~/.codex/config.toml` and only adds servers that are not already defined (idempotent).

2. Restart Codex so the new servers register.

3. Verify with `codex mcp list` (CLI) or the IDE extension's MCP settings.

## Notes

- `llm_for_zotero` is **already configured** on this machine; it is the highest-value server for a paper-heavy project.
- If your Python install is broken (as on this machine at setup time), Python-based servers (`arxiv`, `latex`) will fail until Python is repaired; the Node-based ones (`semantic_scholar`, `obsidian`, `math`, `youtube_transcript`) work out of the box.
- The MathLadder app itself never depends on these servers; they are additive conveniences.
