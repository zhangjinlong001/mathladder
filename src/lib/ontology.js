import { subjects, subjectById, findSubject, findConcept, conceptIndex } from './data.js';

export { subjects, subjectById, findSubject, findConcept, conceptIndex };

/** Return all prerequisite subject ids of a subject (transitive, excluding self). */
export function prerequisiteClosure(id, seen = new Set()) {
  const out = [];
  const visit = (sid) => {
    if (seen.has(sid)) return;
    seen.add(sid);
    const s = subjectById(sid);
    if (!s) return;
    for (const p of s.requires || []) {
      if (!seen.has(p)) out.push(p);
      visit(p);
    }
  };
  visit(id);
  return out;
}

/**
 * Build an offline decomposition chain for a concept using the seeded index,
 * falling back to a subject-rooted generic chain. Returns { concept, chain, ... }.
 */
export function buildOfflineChain(conceptText) {
  const entry = findConcept(conceptText);
  if (entry) {
    return {
      concept: entry.concept,
      disciplines: entry.disciplines,
      why: entry.why,
      chain: entry.chain.map((rung, i) => ({
        ...rung,
        definition: rung.definition || rung.note,
        why_needed: i === 0 ? 'The target research-level concept under study.' : entry.chain[i - 1].note,
        prerequisites: i === 0 ? [] : [entry.chain[i - 1].term],
      })),
      foundational_root: entry.chain[entry.chain.length - 1].discipline,
      source: 'seeded-index',
    };
  }

  const subject = findSubject(conceptText) || subjectById('representation_theory');
  const prereqs = prerequisiteClosure(subject.id);
  const chain = [
    {
      term: conceptText.trim(),
      discipline: subject.id,
      level: 2,
      definition: `Advanced topic ${conceptText.trim()} situated in ${subject.name}.`,
      why_needed: 'Target concept requested by the user.',
      prerequisites: [],
    },
  ];
  let level = 3;
  for (const pid of prereqs) {
    const p = subjectById(pid);
    chain.push({
      term: p.name,
      discipline: pid,
      level: Math.min(level, 5),
      definition: p.description,
      why_needed: `Required foundation for ${chain[chain.length - 1].term}.`,
      prerequisites: [chain[chain.length - 1].term],
    });
    level += 1;
  }
  const root = chain[chain.length - 1];
  chain.push({
    term: 'Logic & proof fundamentals',
    discipline: 'logic',
    level: 5,
    definition: subjectById('logic').description,
    why_needed: `Universal substrate of every mathematical argument, including ${root.term}.`,
    prerequisites: [root.term],
  });
  return {
    concept: conceptText.trim(),
    disciplines: [subject.id, ...prereqs],
    why: `Generic offline chain: ${conceptText} requires ${subject.name}, whose prerequisites are ${prereqs.join(', ') || 'none (foundational)'}.`,
    chain,
    foundational_root: 'logic',
    source: 'subject-fallback',
  };
}

/** Build a full ladder report from an offline chain. */
export function chainToLadder(decomposition) {
  return decomposition.chain.map((rung) => ({
    term: rung.term,
    discipline: rung.discipline,
    level: rung.level,
    definition: rung.definition || rung.note,
    why_needed: rung.why_needed || '',
    prerequisites: rung.prerequisites || [],
  }));
}
