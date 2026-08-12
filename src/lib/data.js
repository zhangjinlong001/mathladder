import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function loadJson(name) {
  return JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));
}

export function loadPrompt(name) {
  return readFileSync(join(root, 'prompts', name), 'utf8');
}

export const subjects = loadJson('subjects.json');
export const conceptIndex = loadJson('concept_index.json');
export const textbookRegistry = loadJson('textbook_registry.json');
export const exerciseBank = loadJson('exercise_bank.json');
export const arxivTopics = loadJson('arxiv_topics.json');

export function subjectById(id) {
  return subjects.find((s) => s.id === id);
}

export function findSubject(text) {
  const t = text.toLowerCase();
  for (const s of subjects) {
    if (s.id === t) return s;
    if (s.aliases.some((a) => a.toLowerCase() === t)) return s;
  }
  for (const s of subjects) {
    if (s.aliases.some((a) => t.includes(a.toLowerCase()))) return s;
  }
  return null;
}

export function findConcept(text) {
  const t = text.toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const c of conceptIndex) {
    const terms = [c.concept, ...(c.aliases || [])].map((x) => x.toLowerCase());
    for (const term of terms) {
      if (t.includes(term)) {
        const score = term.length;
        if (score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
    }
  }
  return best;
}

export function projectRoot() {
  return root;
}
