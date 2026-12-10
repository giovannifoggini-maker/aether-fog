import { json } from './_shared.js';

function decodeHtml(value) {
  return String(value || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&amp;/gi, '&');
}
function textOnly(value) {
  return decodeHtml(String(value || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}
function safeTarget(value) {
  let raw = decodeHtml(String(value || '').trim());
  if (raw.startsWith('//')) raw = 'https:' + raw;
  try {
    const parsed = new URL(raw);
    if (parsed.hostname.toLowerCase().endsWith('duckduckgo.com')) {
      const redirected = parsed.searchParams.get('uddg');
      if (redirected) raw = redirected;
    }
    const target = new URL(raw);
    return ['http:', 'https:'].includes(target.protocol) ? target.href.slice(0, 1600) : '';
  } catch { return ''; }
}
function parseResults(source, limit) {
  const html = String(source || '');
  const results = [];
  const seen = new Set();
  const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  for (const match of anchors) {
    const attrs = match[1];
    const classMatch = attrs.match(/\bclass\s*=\s*(["'])(.*?)\1/i);
    if (!classMatch || !classMatch[2].split(/\s+/).includes('result__a')) continue;
    const hrefMatch = attrs.match(/\bhref\s*=\s*(["'])(.*?)\1/i);
    const target = safeTarget(hrefMatch?.[2] || '');
    const title = textOnly(match[2]).slice(0, 180);
    if (!target || !title || seen.has(target)) continue;
    seen.add(target);
    const after = html.slice((match.index || 0) + match[0].length, (match.index || 0) + match[0].length + 2600);
    const snippetMatch = after.match(/<(?:a|div|span)\b([^>]*)class\s*=\s*(["'])[^"']*result__snippet[^"']*\2[^>]*>([\s\S]*?)<\/(?:a|div|span)>/i);
    results.push({ title, url: target, snippet: textOnly(snippetMatch?.[3] || '').slice(0, 420) });
    if (results.length >= limit) break;
  }
  return results;
}

export async function onRequestPost({ request }) {
  try {
    const body = await request.json();
    const query = String(body?.query || '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320);
    const limit = Math.max(1, Math.min(5, Number.isFinite(Number(body?.limit)) ? Number(body.limit) : 5));
    if (query.length < 3) return json({ ok: false, error: 'La ricerca è troppo breve.', results: [] }, 400);
    const url = new URL('https://html.duckduckgo.com/html/');
    url.searchParams.set('q', query);
    url.searchParams.set('kl', 'it-it');
    const response = await fetch(url.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AETHER-FogLabs/5.9.9)', 'Accept': 'text/html' }
    });
    if (!response.ok) return json({ ok: false, query, results: [], message: 'Il motore di ricerca non è disponibile in questo momento.' }, 502);
    const page = await response.text();
    const results = parseResults(page, limit);
    if (!results.length) {
      const wiki = new URL('https://it.wikipedia.org/w/api.php');
      for (const [key, value] of Object.entries({ action: 'query', list: 'search', srsearch: query, format: 'json', utf8: '1', srlimit: String(limit) })) wiki.searchParams.set(key, value);
      try {
        const fallback = await fetch(wiki.toString(), { headers: { 'User-Agent': 'AETHER-FogLabs/5.9.9' } });
        if (fallback.ok) {
          const data = await fallback.json();
          for (const item of data?.query?.search || []) {
            const title = String(item.title || '').trim();
            if (!title) continue;
            results.push({ title: title.slice(0, 180), url: 'https://it.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')), snippet: textOnly(item.snippet || '').slice(0, 420) });
            if (results.length >= limit) break;
          }
        }
      } catch { /* Report no results below; do not make up references. */ }
    }
    return json({ ok: results.length > 0, query, results, message: results.length ? 'Fonti web recuperate.' : 'Nessun risultato web utilizzabile.' });
  } catch (error) {
    return json({ ok: false, error: 'Ricerca web non riuscita: ' + String(error?.message || error).slice(0, 160), results: [] }, 502);
  }
}
