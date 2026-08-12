import { loadPrompt } from './data.js';
import { buildOfflineChain, chainToLadder } from './ontology.js';
import { complete, isConfigured, parseJsonLoose } from './llm.js';

export async function decomposeConcept(conceptText, { llm = true } = {}) {
  const offline = buildOfflineChain(conceptText);
  if (!llm || !isConfigured()) {
    return {
      ...offline,
      ladder: chainToLadder(offline),
      exercises: [],
      counterexamples: [],
      llm: false,
    };
  }
  const system = loadPrompt('decompose_concept.md');
  try {
    const raw = await complete({
      system,
      user: `Decompose this concept completely:\n\n${conceptText}`,
      json: true,
    });
    const parsed = parseJsonLoose(raw);
    return {
      concept: parsed.concept || offline.concept,
      disciplines: parsed.disciplines || offline.disciplines,
      why: parsed.why || offline.why,
      chain: parsed.chain || offline.chain,
      foundational_root: parsed.foundational_root || offline.foundational_root,
      ladder: chainToLadder({ chain: parsed.chain || offline.chain }),
      exercises: parsed.exercises || [],
      counterexamples: parsed.counterexamples || [],
      llm: true,
    };
  } catch (err) {
    return { ...offline, ladder: chainToLadder(offline), llm: false, llm_error: String(err.message || err) };
  }
}

export async function decomposeExample(problemText, { llm = true } = {}) {
  if (!llm || !isConfigured()) {
    return {
      problem: problemText,
      steps: [
        {
          step: 'Restate the problem and identify the advanced concepts involved.',
          concept: 'Problem framing',
          discipline: 'logic',
          justification: 'Every mathematical resolution starts by isolating the definitions at play.',
          foundational_hint: 'Practice restating definitions precisely (Velleman, How to Prove It).',
        },
        {
          step: 'Map each advanced concept to its defining lower-level objects.',
          concept: 'Definition unpacking',
          discipline: 'category_theory',
          justification: 'Definitions are unpacked along the prerequisite chain built by decompose.',
          foundational_hint: 'Exercise: rewrite each definition of the chain in purely set-theoretic terms.',
        },
      ],
      conclusion: 'Offline mode produced a generic skeleton. Configure an LLM for a full worked decomposition.',
      pitfalls: ['Do not skip rungs of the chain; every justification must be named.'],
      llm: false,
    };
  }
  const system = loadPrompt('decompose_example.md');
  try {
    const raw = await complete({ system, user: problemText, json: true });
    return { ...parseJsonLoose(raw), llm: true };
  } catch (err) {
    return { problem: problemText, llm: false, llm_error: String(err.message || err) };
  }
}
