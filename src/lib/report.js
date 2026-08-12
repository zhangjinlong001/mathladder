import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { markdownToHtml, wrapHtml } from './convert.js';

const LEVEL_NAME = {
  1: 'research frontier',
  2: 'advanced graduate',
  3: 'graduate',
  4: 'undergraduate',
  5: 'foundational',
};

function rungMd(rung, i) {
  const lvl = LEVEL_NAME[rung.level] || `level ${rung.level}`;
  return `### ${i + 1}. ${rung.term}

**Discipline:** \`${rung.discipline}\` · **Level:** ${lvl}

**Definition:** ${rung.definition || rung.note || ''}

**Why needed:** ${rung.why_needed || ''}

${rung.prerequisites && rung.prerequisites.length ? `**Direct prerequisites:** ${rung.prerequisites.join(', ')}` : ''}
`;
}

export function decompositionToMarkdown(d) {
  const lines = [];
  lines.push(`# ${d.concept}`);
  lines.push('');
  lines.push(`> ${d.why || ''}`);
  lines.push('');
  lines.push(`**Foundational root:** \`${d.foundational_root || ''}\` · **Source:** ${d.source || (d.llm ? 'LLM' : 'seeded index')}`);
  lines.push('');
  lines.push('## Reasoning ladder (advanced → foundational)');
  lines.push('');
  const rungs = d.ladder || d.chain || [];
  for (let i = 0; i < rungs.length; i++) lines.push(rungMd(rungs[i], i));
  if (d.exercises && d.exercises.length) {
    lines.push('## Exercises');
    lines.push('');
    d.exercises.forEach((e, i) => {
      lines.push(`${i + 1}. **${typeof e === 'string' ? e : e.prompt}**`);
      if (e && e.answer_hint) lines.push(`   *Hint:* ${e.answer_hint}`);
    });
    lines.push('');
  }
  if (d.counterexamples && d.counterexamples.length) {
    lines.push('## Counterexamples');
    lines.push('');
    d.counterexamples.forEach((c, i) => {
      lines.push(`${i + 1}. ${typeof c === 'string' ? c : c.object || c.setting}`);
    });
    lines.push('');
  }
  return lines.join('\n');
}

export function writeReports(decomposition, outDir) {
  mkdirSync(outDir, { recursive: true });
  const slug = decomposition.concept.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'concept';
  const md = decompositionToMarkdown(decomposition);
  const mdPath = join(outDir, `${slug}.md`);
  writeFileSync(mdPath, md, 'utf8');
  const htmlPath = join(outDir, `${slug}.html`);
  writeFileSync(htmlPath, wrapHtml(decomposition.concept, markdownToHtml(md)), 'utf8');
  const obsidianPath = join(outDir, `${slug} - concept note.md`);
  const obsidian = `---
tags: [mathladder, concept, ${(decomposition.disciplines || []).slice(0, 4).join(', ')}]
---

# ${decomposition.concept}

${decomposition.why || ''}

## Ladder

${(decomposition.ladder || decomposition.chain || []).map((r, i) => `${i + 1}. **${r.term}** (${r.discipline}, level ${r.level})`).join('\n')}

## Next steps

- [ ] Work the exercises for each rung
- [ ] Find and read the materials for the frontier rung
- [ ] Add new concepts discovered while studying to \`data/concept_index.json\`
`;
  writeFileSync(obsidianPath, obsidian, 'utf8');
  return { md: mdPath, html: htmlPath, obsidian: obsidianPath };
}

export function materialsToMarkdown(concept, materials) {
  const lines = [`# Materials: ${concept}`, ''];
  for (const m of materials) {
    lines.push(`- **${m.title}** — ${m.author || ''} [${m.kind}] ${m.quality ? `(${m.quality})` : ''}`);
    if (m.url) lines.push(`  - ${m.url}`);
    if (m.note) lines.push(`  - ${m.note}`);
  }
  return lines.join('\n');
}

export function transcriptToMarkdown(result) {
  const lines = [`# Conversation mining: ${result.source}`, ''];
  if (result.explicit_concepts?.length) {
    lines.push('## Explicit concepts', '');
    for (const c of result.explicit_concepts) {
      lines.push(`- **${c.concept}** (${c.discipline}, confidence ${Math.round(c.confidence * 100)}%) — ${c.context}`);
    }
    lines.push('');
  }
  if (result.implicit_prerequisites?.length) {
    lines.push('## Implicit prerequisites', '');
    for (const c of result.implicit_prerequisites) {
      lines.push(`- **${c.concept}** (${c.discipline}, confidence ${Math.round(c.confidence * 100)}%) — inferred from: ${c.inferred_from}`);
    }
    lines.push('');
  }
  if (result.recommended_chains?.length) {
    lines.push('## Recommended chains', '');
    for (const c of result.recommended_chains) lines.push(`- ${c}`);
    lines.push('');
  }
  return lines.join('\n');
}
