export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extraHeaders }
  });
}

export function userId(context) {
  const id = context.data?.aetherUser?.sub;
  if (typeof id !== 'string' || !id) throw new Error('Sessione Cloudflare Access non disponibile.');
  return id;
}

export function cleanMemory(items, limit = 80) {
  if (!Array.isArray(items)) return [];
  const result = [];
  let total = 0;
  for (const item of items.slice(-limit)) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    const content = item.content.trim().slice(0, 12000);
    if (!content || total + content.length > 450000) break;
    result.push({ role: item.role, content });
    total += content.length;
  }
  return result;
}
