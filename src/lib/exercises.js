import { loadPrompt } from './data.js';
import { findSubject } from './ontology.js';
import { complete, isConfigured, parseJsonLoose } from './llm.js';
import { exerciseBank } from './data.js';

export function pickExercises(subjectId, count = 3) {
  const bank = exerciseBank.filter((e) => e.subject === subjectId);
  const out = [];
  for (let i = 0; i < count; i++) out.push(bank[i % Math.max(bank.length, 1)]);
  return out;
}

export async function generateExercises(subjectText, { count = 3, llm = true } = {}) {
  const subject = findSubject(subjectText);
  const subjectId = subject ? subject.id : subjectText;
  const fallback = pickExercises(subjectId, count).map((e) => ({
    prompt: e.prompt,
    source_note: e.source_note,
    answer_hint: e.answer_hint,
    difficulty: 3,
    skills: [e.kind],
  }));
  if (!llm || !isConfigured()) {
    return { discipline: subjectId, target_level: 4, exercises: fallback, llm: false };
  }
  try {
    const raw = await complete({
      system: loadPrompt('exercises.md'),
      user: `Generate ${count} exercises for discipline: ${subjectText}`,
      json: true,
    });
    const parsed = parseJsonLoose(raw);
    return { ...parsed, discipline: parsed.discipline || subjectId, exercises: parsed.exercises || fallback, llm: true };
  } catch (err) {
    return { discipline: subjectId, target_level: 4, exercises: fallback, llm: false, llm_error: String(err.message || err) };
  }
}

export async function buildCounterexamples(claimText, { llm = true } = {}) {
  if (!llm || !isConfigured()) {
    return {
      claim: claimText,
      counterexamples: [
        {
          setting: 'Generic',
          object: 'The claim as stated omits hypotheses; test each hypothesis by dropping it.',
          why_it_fails: 'A hypothesis is necessary, and the dropped version fails.',
          lesson: 'Always identify which hypothesis supports the conclusion before proving.',
          source_note: 'Methodology, not a specific result.',
        },
      ],
      llm: false,
    };
  }
  try {
    const raw = await complete({ system: loadPrompt('counterexamples.md'), user: claimText, json: true });
    return { ...parseJsonLoose(raw), llm: true };
  } catch (err) {
    return { claim: claimText, llm: false, llm_error: String(err.message || err) };
  }
}
