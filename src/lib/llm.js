import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { projectRoot } from './data.js';

/**
 * Minimal OpenAI-compatible LLM client (no dependencies).
 * Supports wire protocols:
 *   "responses" – POST {baseUrl}/responses  (OpenAI Responses API shape)
 *   "chat"      – POST {baseUrl}/chat/completions (classic shape)
 * Returns the assistant text.
 */
export function loadConfig() {
  const env = process.env;
  const cfgPath = join(projectRoot(), 'config.json');
  let fileCfg = {};
  if (existsSync(cfgPath)) {
    try {
      fileCfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
    } catch {
      fileCfg = {};
    }
  }
  const llm = fileCfg.llm || {};
  return {
    baseUrl: env.MATHLADDER_LLM_BASE_URL || llm.baseUrl || '',
    apiKey: env.MATHLADDER_LLM_API_KEY || llm.apiKey || '',
    model: env.MATHLADDER_LLM_MODEL || llm.model || '',
    wire: env.MATHLADDER_LLM_WIRE || llm.wire || 'responses',
  };
}

export function isConfigured(cfg = loadConfig()) {
  return Boolean(cfg.baseUrl && cfg.apiKey && cfg.model);
}

export async function complete({ system, user, json = false, cfg = loadConfig() }) {
  if (!isConfigured(cfg)) {
    throw new Error('LLM not configured: set config.json or MATHLADDER_LLM_* env vars.');
  }
  const base = cfg.baseUrl.replace(/\/+$/, '');
  const url = cfg.wire === 'chat' ? `${base}/chat/completions` : `${base}/responses`;
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${cfg.apiKey}`,
  };
  let body;
  if (cfg.wire === 'chat') {
    body = {
      model: cfg.model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature: 0.2,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
    };
  } else {
    body = {
      model: cfg.model,
      input: [
        { role: 'system', content: [{ type: 'input_text', text: system }] },
        { role: 'user', content: [{ type: 'input_text', text: user }] },
      ],
      ...(json ? { text: { format: { type: 'json_object' } } } : {}),
    };
  }
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 500);
    throw new Error(`LLM request failed (${res.status}): ${detail}`);
  }
  const data = await res.json();
  if (cfg.wire === 'chat') {
    return data.choices?.[0]?.message?.content ?? '';
  }
  return data.output_text ?? data.output?.[0]?.content?.[0]?.text ?? '';
}

export function parseJsonLoose(text) {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (m) {
      try {
        return JSON.parse(m[1]);
      } catch {
        /* fallthrough */
      }
    }
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(text.slice(start, end + 1));
    }
    throw new Error('Could not parse JSON from LLM output.');
  }
}
