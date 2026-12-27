import { json, isSameOriginRequest } from './_shared.js';

const MCP_ENDPOINT = 'https://www.schematik.io/mcp';
const MODERN_PROTOCOL = '2026-07-28';
const LEGACY_PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const CLIENT_INFO = { name: 'JARVIS-PRIME-FOGLABS', version: '5.30.3' };
const ALLOWED_TOOLS = new Set(['search_parts', 'get_part', 'search_build_guides', 'get_build_guide']);
const MAX_REQUEST_BYTES = 8 * 1024;
const MAX_TOOL_RESULT_BYTES = 48 * 1024;
const MCP_TIMEOUT_MS = 14000;
const META_KEYS = {
  protocolVersion: 'io.modelcontextprotocol/protocolVersion',
  clientInfo: 'io.modelcontextprotocol/clientInfo',
  clientCapabilities: 'io.modelcontextprotocol/clientCapabilities'
};

function parseRpcBody(text, contentType = '') {
  const raw = String(text || '').trim();
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { /* Streamable HTTP may return SSE. */ }
  if (!contentType.includes('text/event-stream') && !raw.includes('data:')) return null;
  const messages = [];
  for (const block of raw.split(/\r?\n\r?\n/)) {
    const data = block.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trim()).join('\n');
    if (!data || data === '[DONE]') continue;
    try { messages.push(JSON.parse(data)); } catch { /* Ignore non-JSON SSE events. */ }
  }
  return messages.at(-1) || null;
}

function boundedJsonSize(value) {
  try { return new TextEncoder().encode(JSON.stringify(value)).length; }
  catch { return Infinity; }
}

function validateArguments(args, schema = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Argomenti MCP non validi.');
  if (boundedJsonSize(args) > 4000) throw new Error('La richiesta al catalogo Schematik è troppo grande.');
  const properties = schema?.properties && typeof schema.properties === 'object' ? schema.properties : {};
  const allowed = new Set(Object.keys(properties));
  for (const key of Object.keys(args)) {
    if (!allowed.has(key)) throw new Error('Parametro non previsto dal catalogo Schematik: ' + key);
  }
  for (const key of schema?.required || []) {
    if (!(key in args)) throw new Error('Parametro richiesto mancante per Schematik: ' + key);
  }
  for (const [key, value] of Object.entries(args)) {
    const spec = properties[key] || {};
    if (spec.enum && !spec.enum.includes(value)) throw new Error('Valore non ammesso per il parametro ' + key + '.');
    if (spec.type === 'string') {
      if (typeof value !== 'string' || value.length > 500) throw new Error('Il parametro ' + key + ' deve essere un testo breve.');
    } else if (spec.type === 'number' || spec.type === 'integer') {
      if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Il parametro ' + key + ' deve essere numerico.');
    } else if (spec.type === 'boolean' && typeof value !== 'boolean') {
      throw new Error('Il parametro ' + key + ' deve essere booleano.');
    } else if (spec.type === 'array' && (!Array.isArray(value) || value.length > 20)) {
      throw new Error('Elenco non valido per il parametro ' + key + '.');
    }
  }
  return args;
}

function requestMeta(protocolVersion) {
  return {
    [META_KEYS.protocolVersion]: protocolVersion,
    [META_KEYS.clientInfo]: CLIENT_INFO,
    [META_KEYS.clientCapabilities]: {}
  };
}

function modernHeaders(method, protocolVersion, name = '') {
  const headers = {
    Accept: 'application/json, text/event-stream',
    'Content-Type': 'application/json',
    'MCP-Protocol-Version': protocolVersion,
    'Mcp-Method': method
  };
  if (name) headers['Mcp-Name'] = name;
  return headers;
}

function legacyHeaders(sessionId, protocolVersion, includeProtocolHeader = true) {
  const headers = { Accept: 'application/json, text/event-stream', 'Content-Type': 'application/json' };
  if (includeProtocolHeader) headers['MCP-Protocol-Version'] = protocolVersion;
  if (sessionId) headers['Mcp-Session-Id'] = sessionId;
  return headers;
}

async function postMcp(body, headers) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('Schematik MCP timeout'), MCP_TIMEOUT_MS);
  try {
    const response = await fetch(MCP_ENDPOINT, {
      method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal, redirect: 'error'
    });
    const text = await response.text();
    if (text.length > MAX_TOOL_RESULT_BYTES + 12000) throw new Error('Risposta Schematik troppo grande.');
    return {
      status: response.status,
      sessionId: response.headers.get('Mcp-Session-Id') || '',
      message: parseRpcBody(text, response.headers.get('Content-Type') || ''),
      rawPresent: Boolean(text.trim())
    };
  } catch (error) {
    if (error?.name === 'AbortError' || error?.name === 'TimeoutError') throw new Error('Schematik non risponde entro il tempo previsto. Riprova tra poco.');
    if (String(error?.message || '').includes('fetch')) throw new Error('Connessione al server pubblico Schematik non riuscita. Controlla la rete e riprova.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function rpcError(result) {
  return result?.message?.error || null;
}

function protocolVersionsFromError(error) {
  const versions = error?.data?.supported;
  return Array.isArray(versions) ? versions.filter(value => typeof value === 'string') : [];
}

function chooseProtocol(versions) {
  return [MODERN_PROTOCOL, ...LEGACY_PROTOCOLS].find(version => versions.includes(version)) || '';
}

function safeToolsFromResult(message) {
  const tools = Array.isArray(message?.result?.tools) ? message.result.tools : [];
  return tools.filter(tool => ALLOWED_TOOLS.has(tool?.name)).map(tool => ({
    name: String(tool.name),
    description: String(tool.description || '').slice(0, 700),
    inputSchema: tool.inputSchema && typeof tool.inputSchema === 'object' ? tool.inputSchema : { type: 'object', properties: {} }
  }));
}

function assertToolList(tools) {
  if (!tools.length) throw new Error('Il catalogo Schematik non ha restituito gli strumenti pubblici previsti.');
  return tools;
}

async function sendModern(method, params = {}, id = 1, protocolVersion = MODERN_PROTOCOL, name = '') {
  const requestParams = { ...params, _meta: requestMeta(protocolVersion) };
  const result = await postMcp(
    { jsonrpc: '2.0', id, method, params: requestParams },
    modernHeaders(method, protocolVersion, name)
  );
  return result;
}

function isLegacyProbeResponse(result) {
  const error = rpcError(result);
  // Recognized modern errors identify a modern-era server; do not silently downgrade them.
  if (error && (error.code === -32022 || error.code === -32020)) return false;
  // Older Streamable HTTP servers commonly return 400/404 (or a JSON-RPC method-not-found error)
  // for server/discover. The MCP compatibility rules call for initialize fallback in this case.
  return [400, 404, 405].includes(result?.status) || (result?.status >= 400 && result?.status < 500 && !error) || error?.code === -32601;
}

async function openLegacySession(preferredVersions = LEGACY_PROTOCOLS) {
  const version = LEGACY_PROTOCOLS.find(item => preferredVersions.includes(item)) || LEGACY_PROTOCOLS.at(-1);
  const initialized = await postMcp({
    jsonrpc: '2.0', id: 1, method: 'initialize',
    params: { protocolVersion: version, capabilities: {}, clientInfo: CLIENT_INFO }
  }, legacyHeaders('', version, false));
  if (!initialized.status || initialized.status < 200 || initialized.status >= 300 || initialized.message?.error) {
    throw new Error(String(initialized.message?.error?.message || 'Schematik non supporta il protocollo MCP richiesto.').slice(0, 220));
  }
  const negotiated = String(initialized.message?.result?.protocolVersion || version);
  if (!LEGACY_PROTOCOLS.includes(negotiated)) throw new Error('Schematik ha negoziato una versione MCP non supportata.');
  const sessionId = initialized.sessionId;
  if (!sessionId) throw new Error('Schematik non ha restituito un identificativo di sessione MCP.');

  const notification = await postMcp({ jsonrpc: '2.0', method: 'notifications/initialized' }, legacyHeaders(sessionId, negotiated));
  if (![202, 204].includes(notification.status) && (notification.status < 200 || notification.status >= 300)) {
    throw new Error('Schematik non ha completato l’inizializzazione della sessione.');
  }

  const listed = await postMcp({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }, legacyHeaders(sessionId, negotiated));
  if (listed.status < 200 || listed.status >= 300 || listed.message?.error) {
    throw new Error(String(listed.message?.error?.message || 'Impossibile leggere il catalogo MCP Schematik.').slice(0, 220));
  }
  const tools = assertToolList(safeToolsFromResult(listed.message));
  return { era: 'legacy', mode: 'session', protocolVersion: negotiated, sessionId, tools };
}

async function openModernConnection(protocolVersion = MODERN_PROTOCOL) {
  const discovery = await sendModern('server/discover', {}, 1, protocolVersion);
  const error = rpcError(discovery);
  if (discovery.status < 200 || discovery.status >= 300 || error) {
    if (error?.code === -32022) {
      const supported = protocolVersionsFromError(error);
      if (supported.includes(MODERN_PROTOCOL)) throw new Error('Schematik ha segnalato una versione MCP incompatibile con la risposta di discovery.');
      const legacy = supported.filter(version => LEGACY_PROTOCOLS.includes(version));
      if (legacy.length) return openLegacySession(legacy);
    }
    if (isLegacyProbeResponse(discovery)) return openLegacySession();
    throw new Error(String(error?.message || 'Il server Schematik ha rifiutato la discovery MCP.').slice(0, 220));
  }

  const supported = Array.isArray(discovery.message?.result?.supportedVersions)
    ? discovery.message.result.supportedVersions.filter(version => typeof version === 'string') : [];
  if (!supported.length) throw new Error('Schematik ha restituito una discovery MCP priva di versioni supportate.');
  const selected = chooseProtocol(supported);
  if (!selected) throw new Error('Nessuna versione MCP compatibile è condivisa con Schematik.');
  if (LEGACY_PROTOCOLS.includes(selected)) return openLegacySession(supported);

  const listed = await sendModern('tools/list', {}, 2, selected);
  const listError = rpcError(listed);
  if (listed.status < 200 || listed.status >= 300 || listError) {
    if (listError?.code === -32022) {
      const fallback = protocolVersionsFromError(listError).filter(version => LEGACY_PROTOCOLS.includes(version));
      if (fallback.length) return openLegacySession(fallback);
    }
    throw new Error(String(listError?.message || 'Impossibile leggere il catalogo MCP Schematik.').slice(0, 220));
  }
  const tools = assertToolList(safeToolsFromResult(listed.message));
  return { era: 'modern', mode: 'stateless', protocolVersion: selected, sessionId: '', tools };
}

function base64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function headerValue(value) {
  const text = String(value);
  const sentinel = text.startsWith('=?base64?') && text.endsWith('?=');
  const safe = /^[\x20-\x7E\t]*$/.test(text) && text === text.trim() && !sentinel;
  return safe ? text : '=?base64?' + base64Utf8(text) + '?=';
}

function extractCustomHeaders(schema, args) {
  const headers = {};
  const used = new Set();
  const forbidden = new Set(['accept', 'authorization', 'content-length', 'content-type', 'cookie', 'host', 'origin', 'referer', 'user-agent']);
  function walk(currentSchema, currentValue, path = []) {
    if (!currentSchema || typeof currentSchema !== 'object' || !currentSchema.properties) return;
    for (const [key, spec] of Object.entries(currentSchema.properties)) {
      if (!spec || typeof spec !== 'object') continue;
      const nextPath = [...path, key];
      if (spec['x-mcp-header']) {
        const name = String(spec['x-mcp-header']);
        const lower = name.toLowerCase();
        if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(name) || lower.startsWith('mcp-') || forbidden.has(lower) || used.has(lower) || !['string', 'integer', 'boolean'].includes(spec.type)) {
          throw new Error('Schematik ha pubblicato uno schema con un header MCP non sicuro.');
        }
        used.add(lower);
        let value = currentValue;
        for (const segment of nextPath.slice(path.length)) value = value?.[segment];
        if (value !== undefined && value !== null) {
          if (spec.type === 'integer' && !Number.isSafeInteger(value)) throw new Error('Il parametro header ' + key + ' deve essere un intero sicuro.');
          headers['Mcp-Param-' + name] = headerValue(String(value));
        }
      }
      if (spec.type === 'object' && spec.properties) walk(spec, currentValue?.[key], [...path, key]);
    }
  }
  walk(schema, args, []);
  return headers;
}

async function callTool(connection, toolName, args, schema) {
  if (connection.era === 'modern') {
    const customHeaders = extractCustomHeaders(schema, args);
    const body = {
      jsonrpc: '2.0', id: 3, method: 'tools/call',
      params: { name: toolName, arguments: args, _meta: requestMeta(connection.protocolVersion) }
    };
    return postMcp(body, { ...modernHeaders('tools/call', connection.protocolVersion, toolName), ...customHeaders });
  }
  return postMcp({
    jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: toolName, arguments: args }
  }, legacyHeaders(connection.sessionId, connection.protocolVersion));
}

export async function onRequestPost({ request }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Richiesta cross-origin non consentita.' }, 403);
  try {
    const raw = await request.text();
    if (raw.length > MAX_REQUEST_BYTES) return json({ ok: false, error: 'Richiesta troppo grande.' }, 413);
    let body;
    try { body = JSON.parse(raw || '{}'); } catch { return json({ ok: false, error: 'JSON non valido.' }, 400); }
    const action = String(body?.action || '');
    if (!['discover', 'call'].includes(action)) return json({ ok: false, error: 'Azione Schematik non supportata.' }, 400);
    const requestedTool = String(body?.toolName || '');
    if (action === 'call' && !ALLOWED_TOOLS.has(requestedTool)) return json({ ok: false, error: 'Questo strumento Schematik non è consentito.' }, 400);
    if (action === 'call' && (!body.arguments || typeof body.arguments !== 'object' || Array.isArray(body.arguments) || boundedJsonSize(body.arguments) > 4000)) {
      return json({ ok: false, error: 'Argomenti Schematik non validi o troppo grandi.' }, 400);
    }

    const connection = await openModernConnection();
    if (action === 'discover') {
      return json({ ok: true, connected: true, mode: 'read-only', protocol: connection.protocolVersion, transport: connection.mode, endpoint: MCP_ENDPOINT, tools: connection.tools });
    }

    const tool = connection.tools.find(item => item.name === requestedTool);
    if (!tool) return json({ ok: false, error: 'Lo strumento richiesto non è disponibile nel catalogo Schematik.' }, 404);
    let args;
    try { args = validateArguments(body.arguments, tool.inputSchema); }
    catch (error) { return json({ ok: false, error: String(error?.message || 'Parametri Schematik non validi.') }, 400); }
    const called = await callTool(connection, requestedTool, args, tool.inputSchema);
    const callError = rpcError(called);
    if (called.status < 200 || called.status >= 300 || callError) {
      throw new Error(String(callError?.message || 'Schematik non ha completato la ricerca richiesta.').slice(0, 220));
    }
    const result = called.message?.result || {};
    const content = Array.isArray(result.content) ? result.content.slice(0, 24).map(item => ({
      type: String(item?.type || 'text').slice(0, 24),
      text: typeof item?.text === 'string' ? item.text.slice(0, 6000) : ''
    })) : [];
    const structuredContent = result.structuredContent && boundedJsonSize(result.structuredContent) <= 18000 ? result.structuredContent : undefined;
    return json({ ok: result.isError !== true, toolName: requestedTool, content, ...(structuredContent ? { structuredContent } : {}), isError: result.isError === true });
  } catch (error) {
    return json({ ok: false, connected: false, error: String(error?.message || 'Connessione Schematik non riuscita.').slice(0, 280) }, 502);
  }
}
