import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

/**
 * Tolerant conversation-transcript parser.
 * Handles:
 *  - JSONL transcripts (Codex/agent session traces) with arbitrary message shapes
 *  - Markdown/plain text logs
 * Extracts role + text pairs.
 */
function extractFromRecord(rec) {
  if (!rec || typeof rec !== 'object') return null;
  const role =
    rec.role ||
    rec.type ||
    rec.sender ||
    rec.author ||
    rec.kind ||
    (rec.payload && (rec.payload.role || rec.payload.type || rec.payload.sender)) ||
    'unknown';
  let content =
    rec.content ||
    rec.text ||
    rec.message ||
    (rec.payload && (rec.payload.content || rec.payload.text || rec.payload.message)) ||
    '';
  if (Array.isArray(content)) {
    content = content
      .map((c) => (typeof c === 'string' ? c : c?.text || c?.content || ''))
      .filter(Boolean)
      .join('\n');
  }
  if (typeof content !== 'string') content = JSON.stringify(content);
  if (!content.trim()) return null;
  return { role: String(role), text: content.trim() };
}

function parseJsonl(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    try {
      const rec = JSON.parse(t);
      const flat = extractFromRecord(rec);
      if (flat) out.push(flat);
      else if (Array.isArray(rec)) {
        for (const item of rec) {
          const f = extractFromRecord(item);
          if (f) out.push(f);
        }
      }
    } catch {
      out.push({ role: 'unknown', text: t });
    }
  }
  return out;
}

function parseMarkdown(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const h = t.match(/^(#{1,6})\s+(.*)$/);
    if (h) out.push({ role: 'heading', text: `${h[1]} ${h[2]}` });
    else out.push({ role: 'text', text: t });
  }
  return out;
}

export function ingestFile(filePath) {
  const raw = readFileSync(filePath, 'utf8');
  const ext = extname(filePath).toLowerCase();
  if (ext === '.jsonl' || ext === '.ndjson') return parseJsonl(raw);
  if (ext === '.md' || ext === '.markdown' || ext === '.txt') return parseMarkdown(raw);
  // Unknown: try JSONL, then lines.
  if (raw.trim().startsWith('{') || raw.trim().startsWith('[')) {
    const parsed = parseJsonl(raw);
    if (parsed.some((r) => r.role !== 'unknown')) return parsed;
  }
  return parseMarkdown(raw);
}

export function ingestText(text, sourceName = 'paste') {
  if (text.trim().startsWith('{')) return parseJsonl(text);
  return parseMarkdown(text);
}

export function summarizeTranscript(entries) {
  const roles = {};
  for (const e of entries) roles[e.role] = (roles[e.role] || 0) + 1;
  const totalChars = entries.reduce((n, e) => n + e.text.length, 0);
  return { entries: entries.length, roles, totalChars };
}

/** Pick the most information-dense excerpts for mining (bounded context). */
export function excerpt(entries, maxChars = 12000) {
  const chunks = [];
  let used = 0;
  for (const e of entries) {
    if (used >= maxChars) break;
    const s = `[${e.role}] ${e.text}`;
    chunks.push(s);
    used += s.length;
  }
  return chunks.join('\n\n');
}
