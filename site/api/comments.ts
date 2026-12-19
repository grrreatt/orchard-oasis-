import { del, get, list, put } from '@vercel/blob';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const PREFIX = 'comments/';
const KINDS = ['change', 'fix', 'idea', 'love'];

type Stored = Record<string, unknown> & { id: string; createdAt: string; status: string };

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 100) / 100 : 0);

function clean(body: any) {
  const c = body?.context ?? {};
  const el = c.element ?? {};
  return {
    name: str(body?.name, 40) || 'Guest',
    text: str(body?.text, 1200),
    kind: KINDS.includes(body?.kind) ? body.kind : 'change',
    context: {
      summary: str(c.summary, 300),
      section: { id: str(c.section?.id, 60), title: str(c.section?.title, 140), progress: num(c.section?.progress) },
      element: {
        tag: str(el.tag, 20),
        text: str(el.text, 200),
        alt: str(el.alt, 200),
        label: str(el.label, 200),
        href: str(el.href, 300),
        image: str(el.image, 120),
        selectedText: str(el.selectedText, 300),
        path: str(el.path, 400),
      },
      point: { xPct: num(c.point?.xPct), yPx: num(c.point?.yPx), pageX: num(c.point?.pageX), pageY: num(c.point?.pageY) },
      viewport: { w: num(c.viewport?.w), h: num(c.viewport?.h), scrollY: num(c.viewport?.scrollY), device: str(c.viewport?.device, 12) },
      region: c.region
        ? {
            wPct: num(c.region.wPct),
            hPx: num(c.region.hPx),
            items: (Array.isArray(c.region.items) ? c.region.items : []).slice(0, 30).map((i: any) => ({ kind: str(i?.kind, 12), text: str(i?.text, 120) })),
            sections: (Array.isArray(c.region.sections) ? c.region.sections : []).slice(0, 8).map((i: any) => ({ id: str(i?.id, 60), title: str(i?.title, 80) })),
          }
        : null,
      heroState: str(c.heroState, 12),
      url: str(c.url, 300),
    },
  };
}

async function readAll(): Promise<Stored[]> {
  const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
  const items = await Promise.all(
    blobs.map(async (b) => {
      try {
        const r = await get(b.pathname, { access: 'private', useCache: false });
        if (!r || r.statusCode !== 200) return null;
        return JSON.parse(await new Response(r.stream).text()) as Stored;
      } catch {
        return null;
      }
    }),
  );
  return (items.filter(Boolean) as Stored[]).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

function report(items: Stored[]) {
  const open = items.filter((i) => i.status !== 'done');
  const bySection = new Map<string, Stored[]>();
  for (const i of open) {
    const s = (i.context as any)?.section;
    const key = `${s?.id || 'page'}${s?.title ? ` — ${s.title}` : ''}`;
    bySection.set(key, [...(bySection.get(key) ?? []), i]);
  }
  let out = `# Orchard Oasis — comments (${open.length} open)\n`;
  for (const [key, list] of bySection) {
    out += `\n## ${key}\n`;
    list.forEach((i: any) => {
      const c = i.context, e = c.element;
      out += `\n- **[${i.kind}] ${i.name}** (${new Date(i.createdAt).toISOString().slice(0, 16).replace('T', ' ')}): ${i.text}\n`;
      out += `  - On: ${c.summary}\n`;
      if (e.selectedText) out += `  - Selected text: "${e.selectedText}"\n`;
      if (e.image) out += `  - Image: ${e.image}\n`;
      if (c.region) out += `  - Selected area (${c.region.hPx}px tall) contains:\n${c.region.items.map((x: any) => `    - ${x.kind}: ${x.text}`).join('\n')}\n`;
      out += `  - Path: \`${e.path}\`\n  - Device: ${c.viewport.device} ${c.viewport.w}x${c.viewport.h}${c.heroState ? `, hero: ${c.heroState}` : ''}\n  - id: ${i.id}\n`;
    });
  }
  return out;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const items = await readAll();
      if (req.query.format === 'md') {
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(report(items));
      }
      return res.status(200).json(items);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const data = clean(body);
      if (!data.text) return res.status(400).json({ error: 'Comment text is required' });
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      const item = { id, createdAt: new Date().toISOString(), status: 'open', ...data };
      await put(`${PREFIX}${id}.json`, JSON.stringify(item), { access: 'private', contentType: 'application/json', addRandomSuffix: false });
      return res.status(201).json(item);
    }

    if (req.method === 'PATCH' || req.method === 'DELETE') {
      const id = str(req.query.id, 40);
      if (!/^[a-z0-9]+$/.test(id)) return res.status(400).json({ error: 'Bad id' });
      if (req.method === 'DELETE') {
        await del(`${PREFIX}${id}.json`);
        return res.status(200).json({ ok: true });
      }
      const r = await get(`${PREFIX}${id}.json`, { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) return res.status(404).json({ error: 'Not found' });
      const item = JSON.parse(await new Response(r.stream).text());
      item.status = item.status === 'done' ? 'open' : 'done';
      await put(`${PREFIX}${id}.json`, JSON.stringify(item), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true });
      return res.status(200).json(item);
    }

    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e: any) {
    return res.status(500).json({ error: String(e?.message ?? e) });
  }
}
