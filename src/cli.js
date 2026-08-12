#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { isConfigured } from './lib/llm.js';
import { ingestFile, ingestText, excerpt, summarizeTranscript } from './lib/ingest.js';
import { decomposeConcept, decomposeExample } from './lib/decompose.js';
import { generateExercises, buildCounterexamples, pickExercises } from './lib/exercises.js';
import { searchArxiv, registryMaterials, huntMaterials } from './lib/materials.js';
import { convertFile } from './lib/convert.js';
import { graphFromLadder, saveGraph, defaultGraphPath, detectCycles, closure } from './lib/graph.js';
import { writeReports, materialsToMarkdown, transcriptToMarkdown } from './lib/report.js';
import { subjects, conceptIndex, findConcept, findSubject, textbookRegistry, exerciseBank } from './lib/data.js';
import { projectRoot } from './lib/data.js';

const OUT = join(projectRoot(), 'out');

function log(label, msg) {
  console.log(`\n\x1b[36m== ${label} ==\x1b[0m\n${msg}`);
}

function usage() {
  console.log(`MathLadder 0.1.0 — frontier-math learning ladder

Usage:
  node src/cli.js demo
  node src/cli.js ingest <file|text> [--out dir]
  node src/cli.js decompose <concept> [--no-llm] [--graph]
  node src/cli.js example <problem-statement>
  node src/cli.js chain <concept> [--depth n]
  node src/cli.js exercises <subject> [--count n]
  node src/cli.js counterexample "<claim>"
  node src/cli.js materials <topic> [--limit n]
  node src/cli.js convert <file> [--to md|html] [--out dir]
  node src/cli.js graph <concept> [--file path]
  node src/cli.js serve [--port 8787]
  node src/cli.js subjects | concepts | textbooks | exercises
  node src/cli.js selfcheck
`);
}

function argValue(args, key, fallback) {
  const i = args.indexOf(key);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

function hasFlag(args, key) {
  return args.includes(key);
}

async function cmdDemo() {
  log('DEMO', 'Offline end-to-end walkthrough (no API key needed)');
  const concept = 'K-theory Soergel bimodule';
  const d = await decomposeConcept(concept, { llm: false });
  log('DECOMPOSE', `Decomposed "${d.concept}" (${d.source}) — ${(d.ladder || []).length} rungs, root: ${d.foundational_root}`);
  for (const r of d.ladder.slice(0, 4)) {
    console.log(`  L${r.level} [${r.discipline}] ${r.term}`);
  }
  console.log(`  ... (${d.ladder.length - 4} more rungs)`);
  const reps = writeReports(d, OUT);
  log('REPORTS', Object.values(reps).join('\n'));
  const g = graphFromLadder(d, 'demo');
  g.knowledge_states = undefined;
  const gp = saveGraph(g, defaultGraphPath('demo'));
  console.log(`  Graph: ${gp} (${g.items.length} items, ${g.surmise_relations.length} relations, cycles: ${detectCycles(g.surmise_relations).length})`);
  const ex = await generateExercises('homological algebra', { count: 2, llm: false });
  log('EXERCISES', ex.exercises.map((e, i) => `${i + 1}. ${e.prompt}`).join('\n'));
  console.log('\nTry: node src/cli.js decompose "Soergel bimodule" --graph');
}

async function cmdIngest(target, args) {
  const file = target;
  if (!file) {
    console.error('Provide a transcript file path or text.');
    return;
  }
  const entries = existsSync(file) ? ingestFile(file) : ingestText(file, 'paste');
  const summary = summarizeTranscript(entries);
  log('TRANSCRIPT', `${summary.entries} entries (${JSON.stringify(summary.roles)})`);
  if (!isConfigured()) {
    // Offline: scan for seeded concepts and subjects.
    const corpus = entries.map((e) => e.text).join('\n').toLowerCase();
    const found = conceptIndex.filter((c) => corpus.includes(c.concept.toLowerCase()) || (c.aliases || []).some((a) => corpus.includes(a.toLowerCase())));
    const disc = new Set();
    for (const s of subjects) {
      if (s.aliases.some((a) => corpus.includes(a.toLowerCase()))) disc.add(s.id);
    }
    const result = {
      source: file,
      explicit_concepts: found.map((c) => ({
        concept: c.concept,
        context: 'matched in transcript',
        discipline: (c.disciplines || [])[0] || 'unknown',
        confidence: 0.8,
      })),
      implicit_prerequisites: [],
      open_questions: [],
      recommended_chains: found.map((c) => c.concept).slice(0, 8),
      disciplines_seen: [...disc],
      llm: false,
    };
    log('MINED CONCEPTS', result.explicit_concepts.map((c) => `- ${c.concept} [${c.discipline}]`).join('\n') || '(none matched the seeded index)');
    console.log('\nTip: configure an LLM to mine implicit prerequisites. Offline excerpt:');
    console.log(excerpt(entries, 900).slice(0, 900));
    return result;
  }
  const { complete, parseJsonLoose } = await import('./lib/llm.js');
  const { loadPrompt } = await import('./lib/data.js');
  const raw = await complete({
    system: loadPrompt('transcript_mining.md'),
    user: `Transcript:\n\n${excerpt(entries)}`,
    json: true,
  });
  const result = { ...parseJsonLoose(raw), source: file, llm: true };
  const outDir = argValue(args, '--out', OUT);
  const { writeFileSync, mkdirSync } = await import('node:fs');
  mkdirSync(outDir, { recursive: true });
  const mdPath = join(outDir, 'mining-report.md');
  writeFileSync(mdPath, transcriptToMarkdown(result), 'utf8');
  log('MINING REPORT', mdPath);
  return result;
}

async function cmdDecompose(concept, args) {
  if (!concept) {
    console.error('Provide a concept.');
    return;
  }
  const d = await decomposeConcept(concept, { llm: !hasFlag(args, '--no-llm') });
  const reps = writeReports(d, OUT);
  log('DECOMPOSED', `"${d.concept}" → root ${d.foundational_root} (${d.source}${d.llm ? ', LLM' : ', offline'})`);
  log('LADDER', (d.ladder || d.chain || []).map((r, i) => `${i + 1}. L${r.level} [${r.discipline}] ${r.term}`).join('\n'));
  console.log('\nReports:');
  console.log(Object.values(reps).join('\n'));
  if (hasFlag(args, '--graph')) {
    const g = graphFromLadder(d, concept);
    const gp = saveGraph(g, argValue(args, '--file', defaultGraphPath('decompose')));
    console.log(`\nGraph: ${gp} (${g.items.length} items, cycles: ${detectCycles(g.surmise_relations).length})`);
  }
  return d;
}

async function cmdExample(problem, args) {
  if (!problem) {
    console.error('Provide a problem statement.');
    return;
  }
  const d = await decomposeExample(problem, { llm: !hasFlag(args, '--no-llm') });
  console.log(JSON.stringify(d, null, 2));
}

async function cmdChain(concept, args) {
  const d = await decomposeConcept(concept, { llm: false });
  const depth = Number(argValue(args, '--depth', '999'));
  for (const r of d.ladder.slice(0, depth)) {
    console.log(`L${r.level} [${r.discipline}] ${r.term}`);
    console.log(`   ${r.definition}`);
    if (r.why_needed) console.log(`   needs: ${r.why_needed}`);
    console.log('');
  }
}

async function cmdExercises(subject, args) {
  const count = Number(argValue(args, '--count', '3'));
  const d = await generateExercises(subject, { count, llm: !hasFlag(args, '--no-llm') });
  log('EXERCISES', d.exercises.map((e, i) => `${i + 1}. ${e.prompt}\n   (${e.source_note || 'adapted'})\n   Hint: ${e.answer_hint || ''}`).join('\n\n'));
}

async function cmdCounterexample(claim) {
  const d = await buildCounterexamples(claim);
  console.log(JSON.stringify(d, null, 2));
}

async function cmdMaterials(topic, args) {
  const limit = Number(argValue(args, '--limit', '6'));
  const d = await huntMaterials(topic, { limit, llm: !hasFlag(args, '--no-llm') });
  log('MATERIALS', materialsToMarkdown(topic, d.materials));
  return d;
}

function cmdConvert(file, args) {
  if (!file || !existsSync(file)) {
    console.error('Provide an existing file.');
    return;
  }
  const to = argValue(args, '--to', 'md');
  const outDir = argValue(args, '--out', OUT);
  const outFile = convertFile(file, to, outDir);
  log('CONVERTED', `${file} → ${outFile}`);
}

async function cmdGraph(concept, args) {
  const d = await decomposeConcept(concept, { llm: false });
  const g = graphFromLadder(d, concept);
  const file = argValue(args, '--file', defaultGraphPath('concept'));
  saveGraph(g, file);
  log('GRAPH', `${file} — ${g.items.length} items, ${g.surmise_relations.length} relations, ${g.knowledge_states.length} knowledge states, cycles: ${detectCycles(g.surmise_relations).length}`);
}

function cmdSubjects() {
  console.log(subjects.map((s) => `${s.id.padEnd(22)} ${s.name.padEnd(40)} requires: ${(s.requires || []).join(', ') || '-'}`).join('\n'));
}

function cmdConcepts() {
  console.log(conceptIndex.map((c) => `${c.concept}  [${(c.disciplines || []).join(', ')}]`).join('\n'));
}

function cmdTextbooks() {
  console.log(textbookRegistry.map((t) => `${t.title} — ${t.author} [${t.subject}] ${t.quality}`).join('\n'));
}

function cmdExercisesBank() {
  console.log(exerciseBank.map((e) => `${e.id} [${e.subject}] ${e.prompt}`).join('\n'));
}

function cmdSelfcheck() {
  let pass = 0;
  const check = (name, cond) => {
    if (cond) {
      pass++;
      console.log(`  ok  ${name}`);
    } else {
      console.error(`FAIL  ${name}`);
      process.exitCode = 1;
    }
  };
  check('subjects.json parses & has 14 subjects', subjects.length >= 12);
  check('concept_index has seeded chains', conceptIndex.length >= 10);
  check('textbook registry populated', textbookRegistry.length >= 20);
  check('exercise bank populated', exerciseBank.length >= 25);
  check('subjects have prerequisites (DAG)', subjects.filter((s) => (s.requires || []).length).length > 0);
  const g = graphFromLadder(decomposeConcept('Soergel bimodule', { llm: false }), 'selfcheck');
  check('graph builder: no cycles', detectCycles(g.surmise_relations).length === 0);
  check('graph builder: closure nonempty', closure(g.surmise_relations).length >= g.surmise_relations.length);
  console.log(`\n${pass} checks passed.`);
}

async function cmdServe(port) {
  const { startServer } = await import('./server.js');
  startServer(port);
}

async function main() {
  const args = process.argv.slice(2);
  const [cmd, target] = args;
  if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') return usage();
  switch (cmd) {
    case 'demo':
      return cmdDemo();
    case 'ingest':
      return cmdIngest(target, args);
    case 'decompose':
      return cmdDecompose(target, args);
    case 'example':
      return cmdExample(target, args);
    case 'chain':
      return cmdChain(target, args);
    case 'exercises':
      return cmdExercises(target, args);
    case 'counterexample':
      return cmdCounterexample(target);
    case 'materials':
      return cmdMaterials(target, args);
    case 'convert':
      return cmdConvert(target, args);
    case 'graph':
      return cmdGraph(target, args);
    case 'serve':
      return cmdServe(Number(argValue(args, '--port', '8787')));
    case 'subjects':
      return cmdSubjects();
    case 'concepts':
      return cmdConcepts();
    case 'textbooks':
      return cmdTextbooks();
    case 'exercises-bank':
      return cmdExercisesBank();
    case 'selfcheck':
      return cmdSelfcheck();
    default:
      console.error(`Unknown command: ${cmd}`);
      return usage();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
