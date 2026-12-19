import { Check, MessageSquarePlus, Trash2, X } from 'lucide-react';
import { Fragment, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type Kind = 'change' | 'fix' | 'idea' | 'love';

type Ctx = {
  summary: string;
  section: { id: string; title: string; progress: number };
  element: { tag: string; text: string; alt: string; label: string; href: string; image: string; selectedText: string; path: string };
  point: { xPct: number; yPx: number; pageX: number; pageY: number };
  viewport: { w: number; h: number; scrollY: number; device: string };
  heroState: string;
  url: string;
  region?: { wPct: number; hPx: number; items: { kind: string; text: string }[]; sections: { id: string; title: string }[] };
};

type Comment = { id: string; createdAt: string; status: string; name: string; text: string; kind: Kind; context: Ctx };
type Draft = { ctx: Ctx; clientY: number; anchorX: number; anchorY: number };
type Box = { x0: number; y0: number; x1: number; y1: number };

const KINDS: { id: Kind; label: string; dot: string }[] = [
  { id: 'change', label: 'Change', dot: '#BC5A33' },
  { id: 'fix', label: 'Fix', dot: '#C0392B' },
  { id: 'idea', label: 'Idea', dot: '#3b6a4a' },
  { id: 'love', label: 'Love it', dot: '#B8893E' },
];

const LS = 'oa-comments-local';
const NAME = 'oa-comment-name';

const readLocal = (): Comment[] => {
  try {
    return JSON.parse(localStorage.getItem(LS) || '[]');
  } catch {
    return [];
  }
};
const writeLocal = (c: Comment[]) => localStorage.setItem(LS, JSON.stringify(c));

let cloud = true;

async function call<T>(method: string, query = '', body?: unknown): Promise<T> {
  if (cloud) {
    try {
      const r = await fetch(`/api/comments${query}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const type = r.headers.get('content-type') || '';
      if (type.includes('application/json')) {
        const data = await r.json();
        if (!r.ok) throw new Error(data?.error || `Request failed (${r.status})`);
        return data as T;
      }
      cloud = false;
    } catch (e) {
      if (e instanceof TypeError) cloud = false;
      else throw e;
    }
  }
  const items = readLocal();
  if (method === 'GET') return items as T;
  if (method === 'POST') {
    const b = body as Omit<Comment, 'id' | 'createdAt' | 'status'>;
    const item: Comment = { ...b, id: Math.random().toString(36).slice(2, 10), createdAt: new Date().toISOString(), status: 'open' };
    writeLocal([...items, item]);
    return item as T;
  }
  const id = new URLSearchParams(query.replace('?', '')).get('id');
  if (method === 'DELETE') {
    writeLocal(items.filter((i) => i.id !== id));
    return { ok: true } as T;
  }
  const next = items.map((i) => (i.id === id ? { ...i, status: i.status === 'done' ? 'open' : 'done' } : i));
  writeLocal(next);
  return next.find((i) => i.id === id) as T;
}

const clean = (s: string | null | undefined, n: number) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

function cssPath(el: Element) {
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && cur !== document.body && parts.length < 8) {
    let part = cur.tagName.toLowerCase();
    if (cur.id) {
      parts.unshift(`${part}#${cur.id}`);
      break;
    }
    const parent: Element | null = cur.parentElement;
    if (parent && parent.children.length > 1) part += `:nth-child(${[...parent.children].indexOf(cur) + 1})`;
    parts.unshift(part);
    cur = parent;
  }
  return parts.join(' > ');
}

function describe(target: Element, x: number, y: number): Ctx {
  const section = target.closest('section[id], footer[id]');
  const sRect = section?.getBoundingClientRect();
  const sTop = sRect ? sRect.top + scrollY : 0;
  const sLeft = sRect ? sRect.left + scrollX : 0;
  const sWidth = sRect?.width || document.documentElement.clientWidth;
  const title = clean(section?.querySelector('h1, h2')?.textContent, 140);
  const pageX = x + scrollX;
  const pageY = y + scrollY;

  const img = target.closest('img') as HTMLImageElement | null;
  const link = target.closest('a, button') as HTMLElement | null;
  const canvas = target.closest('canvas');
  const video = target.closest('video');
  const heading = target.closest('h1, h2, h3');
  const alt = clean(img?.alt, 200);
  const imageFile = img ? decodeURIComponent((img.currentSrc || img.src).split('?')[0].split('/').pop() || '') : '';
  const label = clean(link?.getAttribute('aria-label') || link?.innerText, 200);
  const own = target instanceof HTMLElement ? clean(target.innerText, 200) : '';
  const text = own.length <= 160 ? own : '';

  let what = 'this area';
  if (canvas && section?.id === 'rooms') what = 'the 3D rooms gallery';
  else if (img) what = `image${alt ? ` "${alt}"` : ''}${imageFile ? ` (${imageFile})` : ''}`;
  else if (video) what = 'the background video';
  else if (link) what = `${link.tagName === 'A' ? 'link' : 'button'} "${label}"`;
  else if (heading) what = `heading "${clean(heading.textContent, 100)}"`;
  else if (text) what = `text "${text.slice(0, 100)}"`;

  let progress = 0;
  if (section && sRect) {
    const span = Math.max(1, (section as HTMLElement).offsetHeight - innerHeight);
    progress = Math.min(1, Math.max(0, -sRect.top / span));
  }
  const w = innerWidth;
  return {
    summary: `${title || section?.id || 'Page'} › ${what}`,
    section: { id: section?.id ?? '', title, progress: Math.round(progress * 100) / 100 },
    element: {
      tag: target.tagName.toLowerCase(),
      text,
      alt,
      label,
      href: link instanceof HTMLAnchorElement ? link.href : '',
      image: imageFile,
      selectedText: clean(getSelection()?.toString(), 300),
      path: cssPath(target),
    },
    point: { xPct: Math.round(((pageX - sLeft) / sWidth) * 10000) / 100, yPx: Math.round(pageY - sTop), pageX: Math.round(pageX), pageY: Math.round(pageY) },
    viewport: { w, h: innerHeight, scrollY: Math.round(scrollY), device: w < 768 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop' },
    heroState: document.getElementById('tod-n')?.getAttribute('aria-pressed') === 'true' ? 'night' : 'morning',
    url: location.pathname + location.search,
  };
}

const fname = (src: string) => decodeURIComponent(src.split('?')[0].split('/').pop() || '');

function describeRegion(box: Box): { ctx: Ctx; bottom: number; right: number } {
  const L = Math.min(box.x0, box.x1), T = Math.min(box.y0, box.y1);
  const R = Math.max(box.x0, box.x1), B = Math.max(box.y0, box.y1);
  const w = R - L, h = B - T;
  const cl = L - scrollX, ct = T - scrollY;
  const overlap = (r: DOMRect) => Math.max(0, Math.min(r.right, cl + w) - Math.max(r.left, cl)) * Math.max(0, Math.min(r.bottom, ct + h) - Math.max(r.top, ct));
  const inUi = (e: Element) => e.closest('[data-oa-comments]');

  const secs = [...document.querySelectorAll<HTMLElement>('section[id], footer[id]')]
    .map((el) => ({ el, a: overlap(el.getBoundingClientRect()) }))
    .filter((x) => x.a > 0)
    .sort((a, b) => b.a - a.a);
  const main = secs[0]?.el;
  const sRect = main?.getBoundingClientRect();
  const sTop = sRect ? sRect.top + scrollY : 0;
  const sLeft = sRect ? sRect.left + scrollX : 0;
  const sWidth = sRect?.width || document.documentElement.clientWidth;
  const title = clean(main?.querySelector('h1, h2')?.textContent, 140);

  const items: { kind: string; text: string }[] = [];
  const seen = new Set<string>();
  const add = (kind: string, text: string) => {
    const k = `${kind}:${text}`;
    if (text && !seen.has(k) && items.length < 24) {
      seen.add(k);
      items.push({ kind, text: text.slice(0, 120) });
    }
  };
  document.querySelectorAll('img, video, canvas, h1, h2, h3, a, button, p, li').forEach((el) => {
    if (inUi(el)) return;
    const r = el.getBoundingClientRect();
    const area = r.width * r.height;
    if (!area || overlap(r) / area < 0.35) return;
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') add('image', `${clean((el as HTMLImageElement).alt, 80)} (${fname((el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src)})`);
    else if (tag === 'video') add('video', 'background video');
    else if (tag === 'canvas') add('3d', main?.id === 'rooms' ? '3D rooms gallery' : 'canvas');
    else if (/^h[1-3]$/.test(tag)) add('heading', clean(el.textContent, 100));
    else if (tag === 'a' || tag === 'button') add('button', clean(el.getAttribute('aria-label') || (el as HTMLElement).innerText, 80));
    else if (tag === 'p' && area < 60000) add('text', clean((el as HTMLElement).innerText, 100));
  });

  const count = (k: string) => items.filter((i) => i.kind === k).length;
  const bits: string[] = [];
  if (count('image')) bits.push(`${count('image')} image${count('image') > 1 ? 's' : ''}`);
  const head = items.find((i) => i.kind === 'heading');
  if (head) bits.push(`heading "${head.text}"`);
  if (count('button')) bits.push(`${count('button')} button${count('button') > 1 ? 's' : ''}`);
  if (count('video')) bits.push('video');
  if (count('3d')) bits.push('3D gallery');
  if (count('text')) bits.push(`${count('text')} text block${count('text') > 1 ? 's' : ''}`);
  const names = secs.slice(0, 4).map((x) => clean(x.el.querySelector('h1, h2')?.textContent, 40) || x.el.id);
  const summary = `${names.join(' + ') || 'Page'} › selected area${bits.length ? ` with ${bits.join(', ')}` : ''}`;

  const w2 = innerWidth;
  return {
    bottom: B,
    right: R,
    ctx: {
      summary,
      section: { id: main?.id ?? '', title, progress: 0 },
      element: { tag: 'region', text: '', alt: '', label: '', href: '', image: '', selectedText: '', path: main ? cssPath(main) : '' },
      point: { xPct: Math.round(((L - sLeft) / sWidth) * 10000) / 100, yPx: Math.round(T - sTop), pageX: Math.round(L), pageY: Math.round(T) },
      viewport: { w: w2, h: innerHeight, scrollY: Math.round(scrollY), device: w2 < 768 ? 'mobile' : w2 < 1100 ? 'tablet' : 'desktop' },
      heroState: document.getElementById('tod-n')?.getAttribute('aria-pressed') === 'true' ? 'night' : 'morning',
      url: location.pathname + location.search,
      region: {
        wPct: Math.round((w / sWidth) * 10000) / 100,
        hPx: Math.round(h),
        items,
        sections: secs.slice(0, 8).map((x) => ({ id: x.el.id, title: clean(x.el.querySelector('h1, h2')?.textContent, 80) })),
      },
    },
  };
}

function place(c: Comment) {
  const id = c.context.section.id;
  const sec = id ? document.getElementById(id) : null;
  if (sec) {
    const r = sec.getBoundingClientRect();
    return { left: r.left + scrollX + (c.context.point.xPct / 100) * r.width, top: r.top + scrollY + c.context.point.yPx, w: c.context.region ? (c.context.region.wPct / 100) * r.width : 0, h: c.context.region?.hPx ?? 0 };
  }
  return { left: c.context.point.pageX, top: c.context.point.pageY, w: 0, h: 0 };
}

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

function Chip({ ctx }: { ctx: Ctx }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-[#F1E6D3] px-3 py-2 text-[12.5px] leading-snug text-[#5C4A3E]">
      <span className="mt-[5px] h-1.5 w-1.5 flex-none rounded-full bg-[#BC5A33]" />
      <span className="min-w-0 break-words">{ctx.summary}</span>
    </p>
  );
}

export default function Comments() {
  const [on, setOn] = useState(() => new URLSearchParams(location.search).has('comment'));
  const [items, setItems] = useState<Comment[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [kind, setKind] = useState<Kind>('change');
  const [name, setName] = useState(() => localStorage.getItem(NAME) || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [local, setLocal] = useState(false);
  const [drag, setDrag] = useState<Box | null>(null);
  const dragState = useRef<{ start: { x: number; y: number; px: number; py: number; mouse: boolean } | null; last: { x: number; y: number }; active: boolean; suppress: boolean }>({
    start: null,
    last: { x: 0, y: 0 },
    active: false,
    suppress: false,
  });
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const area = useRef<HTMLTextAreaElement>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await call<Comment[]>('GET');
      if (Array.isArray(data)) setItems(data);
      setLocal(!cloud);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(refresh, 5000);
    return () => clearTimeout(t);
  }, [refresh]);

  useEffect(() => {
    if (!on || document.getElementById('oa-figtree')) return;
    const l = document.createElement('link');
    l.id = 'oa-figtree';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&display=swap';
    document.head.appendChild(l);
  }, [on]);

  useEffect(() => {
    document.documentElement.classList.toggle('oa-commenting', on);
    if (!on) {
      setDraft(null);
      setOpenId(null);
      return;
    }
    refresh();
    const poll = window.setInterval(refresh, 20000);
    const layout = window.setInterval(tick, 800);
    const ro = new ResizeObserver(tick);
    ro.observe(document.body);
    addEventListener('resize', tick);
    return () => {
      clearInterval(poll);
      clearInterval(layout);
      ro.disconnect();
      removeEventListener('resize', tick);
    };
  }, [on, refresh]);

  useEffect(() => {
    if (!on) return;
    const inUi = (e: Event) => (e.target as Element | null)?.closest?.('[data-oa-comments]');
    const st = dragState.current;
    const boxNow = (): Box | null => (st.start ? { x0: st.start.px, y0: st.start.py, x1: st.last.x + scrollX, y1: st.last.y + scrollY } : null);
    const reset = () => {
      st.start = null;
      st.active = false;
      setDrag(null);
    };

    const down = (e: PointerEvent) => {
      if (inUi(e)) return;
      e.stopPropagation();
      if (e.button !== 0) return;
      st.start = { x: e.clientX, y: e.clientY, px: e.pageX, py: e.pageY, mouse: e.pointerType !== 'touch' };
      st.last = { x: e.clientX, y: e.clientY };
      st.active = false;
    };
    const move = (e: PointerEvent) => {
      if (!st.start) return;
      e.stopPropagation();
      st.last = { x: e.clientX, y: e.clientY };
      if (!st.active && st.start.mouse && Math.hypot(e.clientX - st.start.x, e.clientY - st.start.y) > 7) {
        st.active = true;
        setDraft(null);
        setOpenId(null);
      }
      if (st.active) setDrag(boxNow());
    };
    const up = (e: PointerEvent) => {
      if (inUi(e)) return;
      e.stopPropagation();
      if (st.active && st.start) {
        const b = boxNow()!;
        st.suppress = true;
        reset();
        if (Math.abs(b.x1 - b.x0) > 12 && Math.abs(b.y1 - b.y0) > 12) {
          const r = describeRegion(b);
          setText('');
          setError('');
          setDraft({ ctx: r.ctx, clientY: r.bottom - scrollY, anchorX: r.right, anchorY: r.bottom });
        }
      } else reset();
    };
    const swallow = (e: Event) => {
      if (!inUi(e)) e.stopPropagation();
    };
    const click = (e: MouseEvent) => {
      if (inUi(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if (st.suppress) {
        st.suppress = false;
        return;
      }
      const target = (e.target as Element) ?? document.body;
      setOpenId(null);
      setText('');
      setError('');
      const ctx = describe(target, e.clientX, e.clientY);
      setDraft({ ctx, clientY: e.clientY, anchorX: ctx.point.pageX, anchorY: ctx.point.pageY });
    };
    const scroll = () => {
      if (st.active) setDrag(boxNow());
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (st.active) reset();
      else if (draft || openId) {
        setDraft(null);
        setOpenId(null);
      } else setOn(false);
    };

    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', reset, true);
    window.addEventListener('blur', reset);
    ['mousedown', 'mouseup', 'touchstart', 'touchend', 'dragstart'].forEach((n) => window.addEventListener(n, swallow, true));
    window.addEventListener('click', click, true);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', reset, true);
      window.removeEventListener('blur', reset);
      ['mousedown', 'mouseup', 'touchstart', 'touchend', 'dragstart'].forEach((n) => window.removeEventListener(n, swallow, true));
      window.removeEventListener('click', click, true);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('keydown', key);
      setDrag(null);
    };
  }, [on, draft, openId]);

  useEffect(() => {
    if (draft) setTimeout(() => area.current?.focus(), 30);
  }, [draft]);

  const post = async () => {
    if (!draft || !text.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      localStorage.setItem(NAME, name.trim());
      const made = await call<Comment>('POST', '', { name: name.trim() || 'Guest', text: text.trim(), kind, context: draft.ctx });
      setItems((p) => [...p, made]);
      setLocal(!cloud);
      setDraft(null);
      setText('');
      setOpenId(made.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const toggleDone = async (c: Comment) => {
    const next = await call<Comment>('PATCH', `?id=${c.id}`);
    setItems((p) => p.map((i) => (i.id === c.id ? next : i)));
  };
  const remove = async (c: Comment) => {
    await call('DELETE', `?id=${c.id}`);
    setItems((p) => p.filter((i) => i.id !== c.id));
    setOpenId(null);
  };

  const openCount = items.filter((i) => i.status !== 'done').length;
  const docW = document.documentElement.clientWidth;
  const numbered = useMemo(() => items.map((c, i) => ({ c, n: i + 1 })), [items]);
  const opened = items.find((i) => i.id === openId) ?? null;

  const card = (left: number, top: number, flip: boolean, children: React.ReactNode) => (
    <div
      data-oa-comments
      className="pointer-events-auto absolute w-[340px] max-w-[calc(100vw-24px)] rounded-2xl border border-[#2A1F18]/10 bg-[#FFFDF9] p-4 shadow-[0_24px_60px_-18px_rgba(42,31,24,.45)]"
      style={{ left: Math.min(Math.max(12, left + 18), docW - 352), top: flip ? Math.max(scrollY + 12, Math.min(top + 10, scrollY + innerHeight - 430)) : Math.max(scrollY + 12, Math.min(top + 10, scrollY + innerHeight - 430)) }}
    >
      {children}
    </div>
  );

  const layer = (
    <div className="oa-c" data-oa-comments style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 0, zIndex: 9990, pointerEvents: 'none' }}>
      {on && drag && (
        <div
          className="absolute rounded-md border-2 border-[#BC5A33] bg-[#BC5A33]/10"
          style={{ left: Math.min(drag.x0, drag.x1), top: Math.min(drag.y0, drag.y1), width: Math.abs(drag.x1 - drag.x0), height: Math.abs(drag.y1 - drag.y0) }}
        />
      )}
      {on &&
        draft?.ctx.region &&
        (() => {
          const rg = draft.ctx.region!;
          const sec = draft.ctx.section.id ? document.getElementById(draft.ctx.section.id) : null;
          const sw = sec?.getBoundingClientRect().width ?? docW;
          return (
            <div
              className="absolute rounded-md border-2 border-dashed border-[#BC5A33] bg-[#BC5A33]/10"
              style={{ left: draft.ctx.point.pageX, top: draft.ctx.point.pageY, width: (rg.wPct / 100) * sw, height: rg.hPx }}
            />
          );
        })()}
      {on &&
        numbered.map(({ c, n }) => {
          const p = place(c);
          const done = c.status === 'done';
          return (
            <Fragment key={c.id}>
              {c.context.region && p.w > 0 && (
                <div
                  className={`absolute rounded-md border-2 border-dashed transition-colors ${openId === c.id ? 'border-[#BC5A33] bg-[#BC5A33]/10' : 'border-[#BC5A33]/45'}`}
                  style={{ left: p.left, top: p.top, width: p.w, height: p.h, opacity: done ? 0.4 : 1 }}
                />
              )}
            <button

              data-oa-comments
              aria-label={`Comment ${n}`}
              onClick={() => {
                setDraft(null);
                setOpenId(openId === c.id ? null : c.id);
              }}
              className="pointer-events-auto absolute flex h-8 w-8 -translate-y-full items-center justify-center rounded-[50%_50%_50%_0] text-[13px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(0,0,0,.5)] ring-2 ring-white transition-transform hover:scale-110"
              style={{ left: p.left, top: p.top, background: done ? '#8A7566' : '#BC5A33', opacity: done ? 0.7 : 1 }}
            >
              {done ? <Check className="h-4 w-4" /> : n}
            </button>
            </Fragment>
          );
        })}

      {on &&
        opened &&
        (() => {
          const p = place(opened);
          return card(
            p.left,
            p.top,
            p.top - scrollY > innerHeight - 300,
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: KINDS.find((k) => k.id === opened.kind)?.dot }} />
                  <span className="text-[13px] font-semibold text-[#2A1F18]">{opened.name}</span>
                  <span className="text-[12px] text-[#7A6657]">{ago(opened.createdAt)}</span>
                </div>
                <button aria-label="Close" onClick={() => setOpenId(null)} className="rounded-full p-1 text-[#7A6657] hover:bg-[#2A1F18]/5">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-[16px] leading-[1.55] text-[#2A1F18]">{opened.text}</p>
              <div className="mt-3">
                <Chip ctx={opened.context} />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => toggleDone(opened)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2A1F18] px-4 text-[13px] font-medium text-[#FBF3E6] hover:bg-[#3a2b20]"
                >
                  <Check className="h-4 w-4" />
                  {opened.status === 'done' ? 'Reopen' : 'Mark done'}
                </button>
                <button
                  onClick={() => remove(opened)}
                  aria-label="Delete comment"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#7A6657] hover:bg-[#2A1F18]/5"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </>,
          );
        })()}

      {on && draft && (
        <>
          {!draft.ctx.region && <span
            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#BC5A33] ring-4 ring-[#BC5A33]/30"
            style={{ left: draft.ctx.point.pageX, top: draft.ctx.point.pageY }}
          />}
          {card(
            draft.anchorX,
            draft.anchorY,
            draft.clientY > innerHeight - 340,
            <>
              <Chip ctx={draft.ctx} />
              {draft.ctx.region && draft.ctx.region.items.length > 0 && (
                <p className="mt-2 line-clamp-2 px-1 text-[12px] leading-snug text-[#7A6657]">
                  Includes: {draft.ctx.region.items.slice(0, 5).map((i) => i.text).join(' · ')}
                  {draft.ctx.region.items.length > 5 ? ` +${draft.ctx.region.items.length - 5} more` : ''}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {KINDS.map((k) => (
                  <button
                    key={k.id}
                    onClick={() => setKind(k.id)}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-colors ${
                      kind === k.id ? 'border-[#2A1F18] bg-[#2A1F18] text-[#FBF3E6]' : 'border-[#2A1F18]/15 text-[#5C4A3E] hover:bg-[#2A1F18]/5'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: k.dot }} />
                    {k.label}
                  </button>
                ))}
              </div>
              <textarea
                ref={area}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) post();
                }}
                maxLength={1200}
                rows={4}
                placeholder="What should we change here?"
                className="mt-3 w-full resize-none rounded-xl border border-[#2A1F18]/15 bg-white px-3.5 py-3 text-[16px] leading-[1.55] text-[#2A1F18] outline-none placeholder:text-[#9a8878] focus:border-[#BC5A33] focus:ring-2 focus:ring-[#BC5A33]/20"
              />
              <div className="mt-3 flex items-center gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  placeholder="Your name"
                  className="h-9 min-w-0 flex-1 rounded-full border border-[#2A1F18]/15 bg-white px-3.5 text-[13.5px] text-[#2A1F18] outline-none placeholder:text-[#9a8878] focus:border-[#BC5A33]"
                />
                <button onClick={() => setDraft(null)} className="h-9 rounded-full px-3 text-[13.5px] font-medium text-[#5C4A3E] hover:bg-[#2A1F18]/5">
                  Cancel
                </button>
                <button
                  onClick={post}
                  disabled={!text.trim() || busy}
                  className="h-9 rounded-full bg-[#BC5A33] px-4 text-[13.5px] font-semibold text-[#FBF3E6] transition-opacity hover:bg-[#C9663C] disabled:opacity-40"
                >
                  {busy ? 'Posting…' : 'Post'}
                </button>
              </div>
              {error && <p className="mt-2 text-[12.5px] text-[#C0392B]">{error}</p>}
              <p className="mt-2 text-[11.5px] text-[#9a8878]">Ctrl + Enter to post</p>
            </>,
          )}
        </>
      )}
    </div>
  );

  const ui = (
    <div className="oa-c" data-oa-comments>
      <button
        data-oa-comments
        onClick={() => setOn((v) => !v)}
        aria-pressed={on}
        className={`fixed bottom-4 right-4 z-[9991] inline-flex h-11 items-center gap-2 rounded-full pl-4 pr-3.5 text-[14px] font-semibold shadow-[0_14px_30px_-10px_rgba(0,0,0,.55)] backdrop-blur-md transition-colors sm:bottom-auto sm:top-4 ${
          on ? 'bg-[#BC5A33] text-[#FBF3E6]' : 'bg-[#1E1712]/90 text-[#F3E9D8] hover:bg-[#1E1712]'
        }`}
      >
        {on ? <X className="h-4 w-4" /> : <MessageSquarePlus className="h-4 w-4" />}
        {on ? 'Done' : 'Comment'}
        {openCount > 0 && (
          <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] ${on ? 'bg-white/25' : 'bg-[#BC5A33] text-white'}`}>
            {openCount}
          </span>
        )}
      </button>
      {on && !draft && !opened && (
        <p
          data-oa-comments
          className="pointer-events-none fixed bottom-20 left-1/2 z-[9991] -translate-x-1/2 rounded-full bg-[#1E1712]/90 px-4 py-2 text-center text-[13px] text-[#F3E9D8] shadow-lg backdrop-blur-md sm:bottom-6"
        >
          Click to pin a spot, or drag to select an area · Esc to exit{local ? ' · saved on this device only' : ''}
        </p>
      )}
    </div>
  );

  return createPortal(
    <>
      {layer}
      {ui}
    </>,
    document.body,
  );
}
