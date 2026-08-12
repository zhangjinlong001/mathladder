import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, extname, basename, join } from 'node:path';

/** Escape HTML text. */
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Convert LaTeX math snippets into HTML-safe placeholders. */
export function texToHtmlMath(text) {
  let out = text;
  const blocks = [];
  out = out.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => {
    blocks.push(`<div class="math display">\\[${m.trim()}\\]</div>`);
    return `%%MATHBLOCK${blocks.length - 1}%%`;
  });
  out = out.replace(/\$([^$\n]+?)\$/g, (_, m) => {
    blocks.push(`<span class="math inline">\\(${m.trim()}\\)</span>`);
    return `%%MATHBLOCK${blocks.length - 1}%%`;
  });
  out = esc(out);
  out = out.replace(/%%MATHBLOCK(\d+)%%/g, (_, i) => blocks[Number(i)]);
  return out;
}

/** Very small LaTeX→Markdown text converter (covers common commands only). */
export function texToMarkdown(text) {
  let out = text;
  const replacements = [
    [/\\mathbb\{([A-Za-z])\}/g, '\\$1'],
    [/\\mathcal\{([A-Za-z])\}/g, '\\mathcal{$1}'],
    [/\\operatorname\{([^}]+)\}/g, '$1'],
    [/\\mathrm\{([^}]+)\}/g, '$1'],
    [/\\text\{([^}]+)\}/g, '$1'],
    [/\\left/g, ''],
    [/\\right/g, ''],
    [/\\,|\\;|\\quad|\\qquad/g, ' '],
    [/\\to/g, '\\to'],
    [/\\rightarrow/g, '\\to'],
    [/\\Rightarrow/g, '\\implies'],
    [/\\times/g, '\\times'],
    [/\\cdots|\\ldots/g, '\\ldots'],
    [/\\in/g, '\\in'],
    [/\\subset/g, '\\subset'],
    [/\\subseteq/g, '\\subseteq'],
    [/\\cong/g, '\\cong'],
    [/\\simeq/g, '\\simeq'],
    [/\\otimes/g, '\\otimes'],
    [/\\oplus/g, '\\oplus'],
    [/\\otimes/g, '\\otimes'],
    [/\\mathbb\{Z\}/g, '\\mathbb{Z}'],
  ];
  for (const [re, rep] of replacements) out = out.replace(re, rep);
  // Keep math delimiters; they render fine in MathJax-enabled Markdown/HTML.
  return out;
}

export function markdownToHtml(md) {
  let out = texToHtmlMath(md);
  const lines = out.split(/\r?\n/);
  const html = [];
  let inList = false;
  for (const line of lines) {
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      const lvl = h[1].length;
      html.push(`<h${lvl}>${h[2]}</h${lvl}>`);
      continue;
    }
    const li = line.match(/^\s*[-*]\s+(.*)$/);
    if (li) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${li[1]}</li>`);
      continue;
    }
    const num = line.match(/^\s*\d+\.\s+(.*)$/);
    if (num) {
      if (!inList) {
        html.push('<ol>');
        inList = true;
      }
      html.push(`<li>${num[1]}</li>`);
      continue;
    }
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
    if (line.trim() === '') {
      html.push('');
      continue;
    }
    const hr = line.match(/^---+$/);
    if (hr) {
      html.push('<hr>');
      continue;
    }
    html.push(`<p>${line}</p>`);
  }
  if (inList) html.push('</ul>');
  return html.join('\n');
}

export function wrapHtml(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
:root{color-scheme:dark}
body{font-family:Georgia,'Times New Roman',serif;max-width:900px;margin:2rem auto;padding:0 1rem;background:#0f1117;color:#e6e6e6;line-height:1.6}
h1,h2,h3{font-family:'Segoe UI',sans-serif;color:#8ab4f8}
.math{overflow-x:auto}
pre{background:#161a24;padding:.8rem;border-radius:8px;overflow-x:auto;border:1px solid #262d3d}
code{background:#232a38;padding:.1em .35em;border-radius:4px}
table{border-collapse:collapse;margin:1rem 0}
th,td{border:1px solid #333a4a;padding:.4rem .7rem;text-align:left}
.claim-known{color:#4cc38a}.claim-conj{color:#f2c94c}.claim-open{color:#ff8b8b}
</style>
<script>
window.MathJax={tex:{inlineMath:[['\\\\(','\\\\)']],displayMath:[['\\\\[','\\\\]']]}};
</script>
<script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js" async></script>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

export function convertFile(inputPath, to = 'md', outDir) {
  const raw = readFileSync(inputPath, 'utf8');
  const ext = extname(inputPath).toLowerCase();
  const base = basename(inputPath, ext);
  let result;
  if (ext === '.tex') result = to === 'html' ? texToMarkdown(raw) : texToMarkdown(raw);
  else if (ext === '.md' || ext === '.markdown') result = raw;
  else result = raw;
  if (to === 'html') result = wrapHtml(base, markdownToHtml(result));
  const outFile = join(outDir || dirname(inputPath), `${base}.${to === 'html' ? 'html' : 'md'}`);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, result, 'utf8');
  return outFile;
}
