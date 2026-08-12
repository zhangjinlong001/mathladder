import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Knowledge graph in the style of Knowledge Space Theory (KST):
 * items, prerequisite (surmise) relations, competences, learning paths.
 * Schema deliberately compatible with the open knowledge-spaces format
 * (vanderbilt-data-science/knowledge-spaces) so graphs can be exchanged.
 */
export function emptyGraph(domainName) {
  return {
    metadata: {
      domain: domainName,
      version: '0.1.0',
      provenance: 'mathladder',
      created: new Date().toISOString(),
      changelog: [],
    },
    items: [],
    surmise_relations: [],
    competences: [],
    competence_relations: [],
    knowledge_states: [],
    learning_paths: [],
    student_states: {},
  };
}

export function addItem(graph, { id, label, description = '', competences = [] }) {
  if (graph.items.some((i) => i.id === id)) return graph;
  graph.items.push({
    id,
    label,
    description,
    bloom_level: 'understand',
    knowledge_type: 'conceptual',
    required_competences: competences,
    source_objectives: [],
    assessment_criteria: '',
    tags: [],
  });
  return graph;
}

export function addRelation(graph, { prereq, target, confidence = 0.8, rationale = '' }) {
  const existing = graph.surmise_relations.find((r) => r.prereq === prereq && r.target === target);
  if (existing) return graph;
  graph.surmise_relations.push({ prereq, target, confidence, rationale });
  return graph;
}

/** Transitive closure of the surmise relation (quasi-order). */
export function closure(relations) {
  const adj = new Map();
  for (const r of relations) {
    if (!adj.has(r.prereq)) adj.set(r.prereq, new Set());
    adj.get(r.prereq).add(r.target);
  }
  const result = [];
  const visit = (start) => {
    const seen = new Set();
    const stack = [...(adj.get(start) || [])];
    while (stack.length) {
      const n = stack.pop();
      if (seen.has(n)) continue;
      seen.add(n);
      result.push({ prereq: start, target: n });
      for (const m of adj.get(n) || []) if (!seen.has(m)) stack.push(m);
    }
  };
  for (const k of adj.keys()) visit(k);
  return result;
}

function isDownwardClosed(state, relations) {
  const s = new Set(state);
  for (const r of relations) {
    if (s.has(r.target) && !s.has(r.prereq)) return false;
  }
  return true;
}

/** Enumerate all feasible knowledge states (downward-closed subsets). */
export function enumerateStates(items, relations) {
  const ids = items.map((i) => i.id);
  const states = [];
  const n = ids.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    const state = ids.filter((_, i) => mask & (1 << i));
    if (isDownwardClosed(state, relations)) states.push(state);
  }
  return states;
}

export function fringes(state, relations) {
  const s = new Set(state);
  const candidates = new Set();
  for (const r of relations) {
    if (s.has(r.prereq) && !s.has(r.target)) candidates.add(r.target);
  }
  const outer = [...candidates].filter((c) => {
    const test = new Set(s);
    test.add(c);
    for (const r of relations) {
      if (test.has(r.target) && !test.has(r.prereq)) return false;
    }
    return true;
  });
  const inner = state.filter((x) => {
    const test = new Set(state);
    test.delete(x);
    for (const r of relations) {
      if (test.has(r.target) && !test.has(r.prereq)) return false;
    }
    return true;
  });
  return { inner, outer };
}

export function detectCycles(relations) {
  const adj = new Map();
  for (const r of relations) {
    if (!adj.has(r.prereq)) adj.set(r.prereq, []);
    adj.get(r.prereq).push(r.target);
  }
  const visiting = new Set();
  const done = new Set();
  const cycles = [];
  const dfs = (node, path) => {
    if (visiting.has(node)) {
      const cut = path.indexOf(node);
      cycles.push(path.slice(cut).concat(node));
      return;
    }
    if (done.has(node)) return;
    visiting.add(node);
    for (const next of adj.get(node) || []) dfs(next, [...path, node]);
    visiting.delete(node);
    done.add(node);
  };
  for (const k of adj.keys()) dfs(k, []);
  return cycles;
}

export function loadGraph(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function saveGraph(graph, path) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(graph, null, 2), 'utf8');
  return path;
}

export function defaultGraphPath(name) {
  return join(process.cwd(), 'graphs', 'generated', `${name}.json`);
}

export function graphFromLadder(decomposition, domainName = 'mathladder') {
  const g = emptyGraph(domainName);
  const rungs = decomposition.ladder || decomposition.chain || [];
  for (let i = rungs.length - 1; i >= 0; i--) {
    const rung = rungs[i];
    addItem(g, {
      id: `c${i}`,
      label: rung.term,
      description: rung.definition || rung.note || '',
      competences: [rung.discipline],
    });
    if (i > 0) {
      addRelation(g, { prereq: `c${i}`, target: `c${i - 1}`, confidence: 0.85, rationale: rung.why_needed || '' });
    }
  }
  const comps = [...new Set(rungs.map((r) => r.discipline))];
  g.competences = comps.map((c, i) => ({ id: `comp-${i}`, label: c, description: '' }));
  g.knowledge_states = enumerateStates(g.items, g.surmise_relations);
  return g;
}
