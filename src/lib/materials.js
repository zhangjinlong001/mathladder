import { textbookRegistry, arxivTopics, findConcept, findSubject } from './data.js';
import { loadPrompt } from './data.js';
import { complete, isConfigured, parseJsonLoose } from './llm.js';

const ARXIV_API = 'https://export.arxiv.org/api/query';
const OPENALEX_API = 'https://api.openalex.org/works';

function q(s) {
  return encodeURIComponent(s);
}

function buildQuery(topic) {
  const term = topic.query || topic.label || topicTextFallback(topic);
  const all = `all:${JSON.stringify(term)}`;
  if (topic.categories?.length) {
    return `(${topic.categories.map((c) => `cat:${c}`).join(' OR ')}) AND ${all}`;
  }
  return all;
}

function topicTextFallback(topic) {
  return topic.label || topic.id || 'mathematics';
}

function parseArxivAtom(xml) {
  const entries = [];
  const re = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const e = m[1];
    const get = (tag) => {
      const mm = e.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
      return mm ? mm[1].trim() : '';
    };
    const idm = e.match(/<id>([^<]+)<\/id>/);
    const id = idm ? idm[1].trim().split('/abs/').pop() : '';
    const authors = [...e.matchAll(/<name>([^<]+)<\/name>/g)].map((a) => a[1].trim());
    entries.push({
      id,
      title: get('title').replace(/\s+/g, ' '),
      summary: get('summary').replace(/\s+/g, ' ').slice(0, 400),
      authors: authors.slice(0, 8),
      published: get('published'),
      url: id ? `https://arxiv.org/abs/${id}` : '',
    });
  }
  return entries;
}

export async function searchArxiv(topicText, { limit = 5 } = {}) {
  const topic =
    arxivTopics.find((t) => topicText.toLowerCase().includes(t.label.toLowerCase())) ||
    arxivTopics.find((t) => t.id === topicText.toLowerCase()) || {
      id: 'custom',
      label: topicText,
      query: topicText,
      categories: [],
      keywords: [topicText],
    };
  const url = `${ARXIV_API}?search_query=${q(buildQuery(topic))}&start=0&max_results=${limit}&sortBy=relevance`;
  const res = await fetch(url, {
    headers: { Accept: 'application/atom+xml', 'User-Agent': 'MathLadder/0.1 (research-learning app)' },
  });
  if (!res.ok) throw new Error(`arXiv request failed (${res.status})`);
  const xml = await res.text();
  return parseArxivAtom(xml);
}

export async function searchOpenAlex(topicText, { limit = 3 } = {}) {
  const url = `${OPENALEX_API}?search=${q(topicText)}&per-page=${limit}&select=id,display_name,publication_year,doi,open_access,primary_location,authorships`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'MathLadder/0.1 (research-learning app; mailto:research@example.com)' },
  });
  if (!res.ok) throw new Error(`OpenAlex request failed (${res.status})`);
  const data = await res.json();
  return (data.results || []).map((w) => ({
    id: w.doi ? w.doi.replace('https://doi.org/', '') : w.id,
    title: w.display_name || '',
    summary: '',
    authors: (w.authorships || []).slice(0, 8).map((a) => a.author?.display_name || ''),
    published: w.publication_year ? String(w.publication_year) : '',
    url: w.open_access?.oa_url || w.primary_location?.landing_page_url || (w.doi ? `https://doi.org/${w.doi}` : w.id),
  }));
}

export function registryMaterials(subjectIdOrText) {
  const subject = findSubject(subjectIdOrText);
  const sid = subject ? subject.id : subjectIdOrText;
  return textbookRegistry.filter((t) => t.subject === sid);
}

export function registryMaterialsForConcept(conceptText) {
  const concept = findConcept(conceptText);
  if (!concept) return [];
  const disciplines = new Set(concept.disciplines || []);
  const seen = new Set();
  const out = [];
  for (const d of disciplines) {
    for (const t of registryMaterials(d)) {
      if (seen.has(t.title)) continue;
      seen.add(t.title);
      out.push(t);
    }
  }
  return out;
}

export async function huntMaterials(conceptText, { limit = 6, llm = true } = {}) {
  const registry = registryMaterialsForConcept(conceptText);
  let arxiv = [];
  const errors = [];
  try {
    arxiv = await searchArxiv(conceptText, { limit: 3 });
  } catch (err) {
    errors.push(`arXiv: ${err.message}`);
    try {
      arxiv = await searchOpenAlex(conceptText, { limit: 3 });
    } catch (err2) {
      errors.push(`OpenAlex: ${err2.message}`);
    }
  }
  const registryBudget = Math.max(0, limit - Math.min(arxiv.length, 2));
  const offline = {
    concept: conceptText,
    errors,
    materials: [
      ...registry.slice(0, registryBudget).map((t) => ({
        title: t.title,
        author: t.author,
        kind: t.kind,
        url: t.url,
        quality: t.quality,
        rung: 'see chain',
        note: t.note,
      })),
      ...arxiv.slice(0, Math.min(arxiv.length, Math.max(0, limit - registryBudget))).map((p) => ({
        title: p.title,
        author: p.authors.join(', '),
        kind: 'arxiv-paper',
        url: p.url,
        quality: 'draft',
        rung: 'frontier',
        note: p.summary.slice(0, 200),
      })),
    ],
    llm: false,
  };
  if (!llm || !isConfigured()) return offline;
  try {
    const raw = await complete({ system: loadPrompt('material_hunt.md'), user: conceptText, json: true });
    const parsed = parseJsonLoose(raw);
    return { ...parsed, materials: parsed.materials || offline.materials, llm: true };
  } catch (err) {
    return { ...offline, llm: false, llm_error: String(err.message || err) };
  }
}
