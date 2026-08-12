import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { projectRoot } from './lib/data.js';

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MathLadder</title>
<style>
:root{color-scheme:dark}
body{background:#0f1117;color:#e6e6e6;font-family:'Segoe UI',system-ui,sans-serif;max-width:960px;margin:0 auto;padding:1.5rem}
h1,h2{color:#8ab4f8}
textarea,input[type=text]{width:100%;box-sizing:border-box;background:#1b1f29;color:#e6e6e6;border:1px solid #333a4a;border-radius:8px;padding:.6rem;font:inherit}
button{background:#2b3a67;color:#fff;border:none;border-radius:8px;padding:.55rem 1rem;cursor:pointer;margin-top:.5rem}
button:hover{background:#3b4f8f}
.card{background:#161a24;border:1px solid #262d3d;border-radius:10px;padding:1rem;margin:1rem 0}
.rung{border-left:3px solid #4a7bd0;padding:.4rem .8rem;margin:.5rem 0;background:#191f2c}
.lvl{color:#f2c94c;font-size:.8rem}
.disc{color:#7fd0a0;font-size:.8rem}
pre{background:#10131c;padding:.8rem;border-radius:8px;overflow-x:auto}
code{background:#232a38;padding:.1em .35em;border-radius:4px}
.error{color:#ff8080}
a{color:#8ab4f8}
</style>
</head>
<body>
<h1>MathLadder</h1>
<p>Mine research conversations → decompose concepts to foundations → exercises, counterexamples, materials.</p>
<div class="card">
  <h2>Decompose a concept</h2>
  <input id="concept" type="text" placeholder="e.g. K-theoretic Kazhdan-Lusztig polynomials">
  <button onclick="run('decompose')">Decompose</button>
</div>
<div class="card">
  <h2>Exercises</h2>
  <input id="subject" type="text" placeholder="e.g. homological algebra">
  <button onclick="run('exercises')">Get exercises</button>
</div>
<div class="card">
  <h2>Materials</h2>
  <input id="topic" type="text" placeholder="e.g. Soergel bimodules">
  <button onclick="run('materials')">Find materials</button>
</div>
<div class="card">
  <h2>Mine a conversation excerpt</h2>
  <textarea id="transcript" rows="6" placeholder="Paste a research conversation excerpt..."></textarea>
  <button onclick="run('ingest')">Mine</button>
</div>
<div id="out"></div>
<script>
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function rung(r,i){return '<div class="rung"><strong>'+(i+1)+'. '+esc(r.term)+'</strong> <span class="disc">['+esc(r.discipline)+']</span> <span class="lvl">L'+r.level+'</span><br>'+esc(r.definition||r.note||'')+'</div>'}
async function run(kind){
  const out=document.getElementById('out');
  out.innerHTML='<p>Working…</p>';
  const body={};
  if(kind==='decompose')body.concept=document.getElementById('concept').value;
  if(kind==='exercises')body.subject=document.getElementById('subject').value;
  if(kind==='materials')body.topic=document.getElementById('topic').value;
  if(kind==='ingest')body.text=document.getElementById('transcript').value;
  try{
    const res=await fetch('/api/'+kind,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await res.json();
    if(kind==='decompose'){
      out.innerHTML='<h2>'+esc(data.concept||'')+'</h2><p>Root: '+esc(data.foundational_root||'')+'</p>'+(data.ladder||data.chain||[]).map(rung).join('');
    } else if(kind==='exercises'){
      out.innerHTML='<h2>Exercises</h2>'+(data.exercises||[]).map((e,i)=>'<div class="rung"><strong>'+(i+1)+'. '+esc(e.prompt||'')+'</strong><br>Hint: '+esc(e.answer_hint||'')+'<br><code>'+esc(e.source_note||'')+'</code></div>').join('');
    } else if(kind==='materials'){
      out.innerHTML='<h2>Materials</h2>'+(data.materials||[]).map(m=>'<div class="rung"><strong>'+esc(m.title)+'</strong> — '+esc(m.author||'')+' ['+esc(m.kind)+']'+(m.url?'<br><a href="'+esc(m.url)+'">'+esc(m.url)+'</a>':'')+'<br>'+esc(m.note||'')+'</div>').join('');
    } else {
      out.innerHTML='<h2>Mined</h2><pre>'+esc(JSON.stringify(data,null,2))+'</pre>';
    }
  }catch(e){out.innerHTML='<p class="error">'+esc(String(e))+'</p>'}
}
</script>
</body>
</html>`;

async function handle(kind, body) {
  const { decomposeConcept } = await import('./lib/decompose.js');
  const { generateExercises } = await import('./lib/exercises.js');
  const { huntMaterials } = await import('./lib/materials.js');
  const { ingestText } = await import('./lib/ingest.js');
  if (kind === 'decompose') return decomposeConcept(body.concept || 'category theory');
  if (kind === 'exercises') return generateExercises(body.subject || 'linear algebra', { count: 3 });
  if (kind === 'materials') return huntMaterials(body.topic || 'Soergel bimodule', { limit: 6 });
  if (kind === 'ingest') {
    const entries = ingestText(body.text || '');
    return { entries: entries.length, text: entries.slice(0, 50) };
  }
  throw new Error('unknown endpoint');
}

export function startServer(port = 8787) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(HTML);
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      let body = '';
      for await (const chunk of req) body += chunk;
      try {
        const parsed = body ? JSON.parse(body) : {};
        const kind = url.pathname.slice('/api/'.length);
        const data = await handle(kind, parsed);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data, null, 2));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(err.message || err) }));
      }
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });
  server.listen(port, () => {
    console.log(`MathLadder dashboard: http://127.0.0.1:${port}`);
  });
  return server;
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer(Number(process.argv[2] || 8787));
}
