/* Cloudflare Pages serves whole files only. Safari (iPhone, Mac) needs byte ranges to play video and audio, so answer Range requests here.
   Runs only on the media folders listed in _routes.json. */
export async function onRequest({ request, next, env }) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!/\.(mp4|mp3)$/.test(new URL(request.url).pathname) || !['GET', 'HEAD'].includes(request.method)) return next();
  const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method }));
  if (res.status !== 200) return res;
  let size = +res.headers.get('Content-Length'), body = res.body; const h = new Headers(res.headers);
  if (!size) { if (request.method === 'HEAD') return res; const buf = await res.arrayBuffer(); size = buf.byteLength; body = new Response(buf).body; }   // length not given: read it once
  h.set('Accept-Ranges', 'bytes');
  if (!m || (!m[1] && !m[2])) return new Response(body, { status: 200, headers: h });
  let a = m[1] ? +m[1] : Math.max(0, size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (a > b || a >= size) { await body?.cancel(); return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } }); }
  const n = b - a + 1; h.set('Content-Range', `bytes ${a}-${b}/${size}`); h.set('Content-Length', String(n));
  if (request.method === 'HEAD') return new Response(null, { status: 206, headers: h });
  let pos = 0;
  const cut = new TransformStream({
    transform(c, ctl) { const s = Math.max(0, a - pos), e = Math.min(c.byteLength, b + 1 - pos); pos += c.byteLength; if (e > s) ctl.enqueue(c.subarray(s, e)); if (pos > b) ctl.terminate(); }
  });
  const out = new FixedLengthStream(n);
  body.pipeThrough(cut).pipeTo(out.writable).catch(() => {});
  return new Response(out.readable, { status: 206, headers: h });
}
