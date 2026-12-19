// Usage: node .10k/fal.mjs <endpoint> --cost 0.35 --out review/name --json '{"prompt":"..","image_url":"@photos/x.jpg"}'
// "@path" values are read from disk and sent as data URIs. The key is read from v2/.env.local and never printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CEILING = 7.5;
const env = Object.fromEntries(fs.readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/).filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const KEY = env.FAL_KEY;
if (!KEY) throw new Error('FAL_KEY missing in v2/.env.local');

const args = process.argv.slice(2);
const endpoint = args[0];
const opt = n => { const i = args.indexOf('--' + n); return i > -1 ? args[i + 1] : undefined; };
const cost = Number(opt('cost') ?? 0), out = opt('out'), body = JSON.parse(opt('json') || '{}');

const ledger = path.join(root, '.10k', 'spend.jsonl');
const spent = fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8').split('\n').filter(Boolean).reduce((a, l) => a + JSON.parse(l).cost, 0) : 0;
if (spent + cost > CEILING) { console.error(`Refusing: spent ${spent.toFixed(2)} + ${cost.toFixed(2)} would pass the ${CEILING} ceiling`); process.exit(2); }

const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
for (const [k, v] of Object.entries(body)) {
  const load = s => { const p = path.resolve(root, s.slice(1)); return `data:${mime[path.extname(p).toLowerCase()]};base64,${fs.readFileSync(p).toString('base64')}`; };
  if (typeof v === 'string' && v.startsWith('@')) body[k] = load(v);
  if (Array.isArray(v)) body[k] = v.map(x => typeof x === 'string' && x.startsWith('@') ? load(x) : x);
}

const headers = { Authorization: `Key ${KEY}`, 'Content-Type': 'application/json' };
const submit = await fetch(`https://queue.fal.run/${endpoint}`, { method: 'POST', headers, body: JSON.stringify(body) });
const sj = await submit.json();
if (!submit.ok) { console.error('Submit failed', submit.status, JSON.stringify(sj).slice(0, 400)); process.exit(1); }
console.log('queued', sj.request_id);
let status;
for (let i = 0; i < 240; i++) {
  await new Promise(r => setTimeout(r, 4000));
  status = await (await fetch(sj.status_url, { headers })).json();
  if (status.status === 'COMPLETED') break;
  if (status.status && !['IN_QUEUE', 'IN_PROGRESS'].includes(status.status)) { console.error('Status', JSON.stringify(status).slice(0, 300)); process.exit(1); }
}
if (status?.status !== 'COMPLETED') { console.error('Timed out (still running): request', sj.request_id); process.exit(1); }
const res = await (await fetch(sj.response_url, { headers })).json();
fs.appendFileSync(ledger, JSON.stringify({ t: new Date().toISOString(), endpoint, cost, id: sj.request_id }) + '\n');

const urls = [];
(function walk(o) { if (!o || typeof o !== 'object') return; if (typeof o.url === 'string' && /\.(png|jpe?g|webp|mp4|webm)(\?|$)/i.test(o.url)) urls.push(o.url); Object.values(o).forEach(walk); })(res);
fs.mkdirSync(path.dirname(path.resolve(root, out || 'review/out')), { recursive: true });
let n = 0;
for (const u of urls) {
  const ext = path.extname(new URL(u).pathname) || '.bin';
  const f = path.resolve(root, `${out || 'review/out'}${urls.length > 1 ? '-' + ++n : ''}${ext}`);
  fs.writeFileSync(f, Buffer.from(await (await fetch(u)).arrayBuffer()));
  console.log('saved', path.relative(root, f));
}
const { images, video, ...rest } = res;
console.log('meta', JSON.stringify(rest).slice(0, 300));
console.log(`spent so far: ${(spent + cost).toFixed(2)} of ${CEILING}`);
