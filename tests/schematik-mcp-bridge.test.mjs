import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/schematik.js';
import '../schematik-bridge.js';

const tools = [
  { name: 'search_parts', description: 'Search hardware parts', inputSchema: { type: 'object', properties: { query: { type: 'string' }, limit: { type: 'integer', maximum: 10 } }, required: ['query'] } },
  { name: 'get_part', description: 'Get one part', inputSchema: { type: 'object', properties: { slug: { type: 'string' } }, required: ['slug'] } },
  { name: 'search_build_guides', description: 'Search public guides', inputSchema: { type: 'object', properties: { search: { type: 'string' }, board: { type: 'string' } }, required: ['search'] } },
  { name: 'get_build_guide', description: 'Get one guide', inputSchema: { type: 'object', properties: { slug: { type: 'string' } }, required: ['slug'] } }
];
const MODERN = '2026-07-28';
const META_VERSION = 'io.modelcontextprotocol/protocolVersion';
const META_CLIENT = 'io.modelcontextprotocol/clientInfo';
const META_CAPS = 'io.modelcontextprotocol/clientCapabilities';

function request(body) {
  return new Request('https://jarvis.test/api/schematik', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
}
function jsonResponse(value, { status = 200, session = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (session) headers['Mcp-Session-Id'] = 'mcp-test-session';
  return new Response(JSON.stringify(value), { status, headers });
}
function modernResponse(id, result, options = {}) {
  return jsonResponse({ jsonrpc: '2.0', id, result }, options);
}
function createModernFetch(t, { toolResult = { resultType: 'complete', content: [{ type: 'text', text: 'ESP32-S3 board, GPIO and wiring guide.' }] }, listAsSse = false, toolList = tools } = {}) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    calls.push({ url: String(url), options });
    const body = JSON.parse(options.body || '{}');
    assert.equal(options.headers['MCP-Protocol-Version'], MODERN);
    assert.equal(options.headers['Mcp-Method'], body.method);
    assert.equal(body.params?._meta?.[META_VERSION], MODERN);
    assert.equal(body.params?._meta?.[META_CLIENT]?.name, 'JARVIS-PRIME-FOGLABS');
    assert.deepEqual(body.params?._meta?.[META_CAPS], {});
    if (body.method === 'server/discover') {
      return modernResponse(body.id, {
        resultType: 'complete', supportedVersions: [MODERN], capabilities: { tools: {} },
        ttlMs: 3600000, cacheScope: 'public', _meta: { 'io.modelcontextprotocol/serverInfo': { name: 'Schematik', version: 'test' } }
      });
    }
    if (body.method === 'tools/list') {
      const message = { jsonrpc: '2.0', id: body.id, result: { resultType: 'complete', tools: toolList, ttlMs: 60000, cacheScope: 'public' } };
      if (listAsSse) return new Response('event: message\ndata: ' + JSON.stringify(message) + '\n\n', { headers: { 'Content-Type': 'text/event-stream' } });
      return jsonResponse(message);
    }
    if (body.method === 'tools/call') {
      assert.equal(options.headers['Mcp-Name'], body.params.name);
      return modernResponse(body.id, toolResult);
    }
    throw new Error('Unexpected MCP request: ' + body.method);
  });
  return calls;
}

function createLegacyFetch(t, { methodNotFound = false, unsupportedModern = false } = {}) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    calls.push({ url: String(url), options });
    const body = JSON.parse(options.body || '{}');
    if (body.method === 'server/discover') {
      if (unsupportedModern) return jsonResponse({ jsonrpc: '2.0', id: body.id, error: { code: -32022, message: 'Unsupported protocol version', data: { supported: ['2025-11-25'], requested: MODERN } } }, { status: 400 });
      if (methodNotFound) return jsonResponse({ jsonrpc: '2.0', id: body.id, error: { code: -32601, message: 'Method not found' } }, { status: 404 });
      return new Response('<html>Not found</html>', { status: 404, headers: { 'Content-Type': 'text/html' } });
    }
    if (body.method === 'initialize') {
      assert.equal(options.headers['MCP-Protocol-Version'], undefined);
      return jsonResponse({ jsonrpc: '2.0', id: body.id, result: { protocolVersion: '2025-11-25' } }, { session: true });
    }
    if (body.method === 'notifications/initialized') return new Response(null, { status: 202 });
    if (body.method === 'tools/list') {
      assert.equal(options.headers['Mcp-Session-Id'], 'mcp-test-session');
      assert.equal(options.headers['MCP-Protocol-Version'], '2025-11-25');
      return jsonResponse({ jsonrpc: '2.0', id: body.id, result: { tools } }, { session: true });
    }
    if (body.method === 'tools/call') {
      assert.equal(options.headers['Mcp-Session-Id'], 'mcp-test-session');
      return jsonResponse({ jsonrpc: '2.0', id: body.id, result: { content: [{ type: 'text', text: 'Legacy Schematik result.' }] } }, { session: true });
    }
    throw new Error('Unexpected legacy MCP request: ' + body.method);
  });
  return calls;
}

test('Schematik discovery uses stateless MCP 2026 and the official read-only tools', async t => {
  const calls = createModernFetch(t);
  const response = await onRequestPost({ request: request({ action: 'discover' }) });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.connected, true);
  assert.equal(data.mode, 'read-only');
  assert.equal(data.transport, 'stateless');
  assert.equal(data.protocol, MODERN);
  assert.deepEqual(data.tools.map(item => item.name), ['search_parts', 'get_part', 'search_build_guides', 'get_build_guide']);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, 'https://www.schematik.io/mcp');
  assert.equal(calls[0].options.headers['Mcp-Method'], 'server/discover');
  assert.equal(calls[1].options.headers['Mcp-Method'], 'tools/list');
});

test('Schematik tool call uses modern headers and does not send account credentials', async t => {
  const calls = createModernFetch(t);
  const response = await onRequestPost({ request: request({ action: 'call', toolName: 'search_parts', arguments: { query: 'ESP32-S3', limit: 5 } }) });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.content[0].text, 'ESP32-S3 board, GPIO and wiring guide.');
  const call = calls.at(-1);
  const headers = call.options.headers;
  assert.equal(headers.Authorization, undefined);
  assert.equal(headers.Cookie, undefined);
  assert.equal(headers['MCP-Protocol-Version'], MODERN);
  assert.equal(headers['Mcp-Method'], 'tools/call');
  assert.equal(headers['Mcp-Name'], 'search_parts');
  const payload = JSON.parse(call.options.body);
  assert.equal(payload.params.name, 'search_parts');
  assert.deepEqual(payload.params.arguments, { query: 'ESP32-S3', limit: 5 });
  assert.equal(payload.params._meta[META_VERSION], MODERN);
});

test('Schematik parses request-scoped SSE tools/list response in stateless mode', async t => {
  createModernFetch(t, { listAsSse: true });
  const response = await onRequestPost({ request: request({ action: 'discover' }) });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.tools.length, 4);
});

test('Schematik falls back to legacy initialize when the server does not recognize modern discovery', async t => {
  const calls = createLegacyFetch(t);
  const response = await onRequestPost({ request: request({ action: 'discover' }) });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.connected, true);
  assert.equal(data.transport, 'session');
  assert.equal(data.protocol, '2025-11-25');
  assert.deepEqual(data.tools.map(tool => tool.name), tools.map(tool => tool.name));
  assert.deepEqual(calls.map(call => JSON.parse(call.options.body).method), ['server/discover', 'initialize', 'notifications/initialized', 'tools/list']);
});

test('Schematik falls back to legacy when modern server discovery explicitly reports only a legacy version', async t => {
  const calls = createLegacyFetch(t, { unsupportedModern: true });
  const response = await onRequestPost({ request: request({ action: 'discover' }) });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.transport, 'session');
  assert.equal(data.protocol, '2025-11-25');
  assert.equal(calls.some(call => JSON.parse(call.options.body).method === 'initialize'), true);
});

test('Schematik uses the legacy session for a tools/call after fallback', async t => {
  createLegacyFetch(t, { methodNotFound: true });
  const response = await onRequestPost({ request: request({ action: 'call', toolName: 'search_parts', arguments: { query: 'ESP32-S3' } }) });
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.content[0].text, 'Legacy Schematik result.');
});


test('Schematik does not downgrade a recognized modern HeaderMismatch error', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options = {}) => {
    calls.push({ url: String(url), options });
    const body = JSON.parse(options.body || '{}');
    return jsonResponse({ jsonrpc: '2.0', id: body.id, error: { code: -32020, message: 'Header mismatch' } }, { status: 400 });
  });
  const response = await onRequestPost({ request: request({ action: 'discover' }) });
  const data = await response.json();
  assert.equal(response.status, 502);
  assert.match(data.error, /Header mismatch/i);
  assert.equal(calls.length, 1, 'a recognized modern protocol error must not trigger legacy initialize');
});

test('Schematik proxy refuses unknown tools', async t => {
  createModernFetch(t);
  const response = await onRequestPost({ request: request({ action: 'call', toolName: 'create_project', arguments: {} }) });
  const data = await response.json();
  assert.equal(response.status, 400);
  assert.equal(data.ok, false);
});

test('Schematik proxy validates required and unknown input fields', async t => {
  createModernFetch(t);
  const missing = await onRequestPost({ request: request({ action: 'call', toolName: 'search_parts', arguments: {} }) });
  assert.equal(missing.status, 400);
  const unknown = await onRequestPost({ request: request({ action: 'call', toolName: 'search_parts', arguments: { query: 'ESP32', ownerPassword: 'never-send-this' } }) });
  assert.equal(unknown.status, 400);
});

test('Schematik supports validated x-mcp-header parameters without sending duplicate tool calls', async t => {
  const extendedTools = tools.map(tool => tool.name === 'search_parts' ? {
    ...tool,
    inputSchema: { type: 'object', properties: {
      query: { type: 'string' }, region: { type: 'string', 'x-mcp-header': 'Region' }
    }, required: ['query', 'region'] }
  } : tool);
  const calls = createModernFetch(t, { toolList: extendedTools });
  const response = await onRequestPost({ request: request({ action: 'call', toolName: 'search_parts', arguments: { query: 'ESP32', region: 'eu-west' } }) });
  assert.equal(response.status, 200);
  const toolCalls = calls.filter(call => JSON.parse(call.options.body).method === 'tools/call');
  assert.equal(toolCalls.length, 1);
  assert.equal(toolCalls[0].options.headers['Mcp-Param-Region'], 'eu-west');
});

test('Schematik bridge builds arguments from discovered tool schemas', () => {
  const bridge = globalThis.FogSchematikBridge;
  const partsTool = tools.find(item => item.name === 'search_parts');
  const guidesTool = tools.find(item => item.name === 'search_build_guides');
  assert.deepEqual(bridge.buildSearchArguments(partsTool, 'OLED SSD1306', 'esp32s3'), { query: 'OLED SSD1306', limit: 5 });
  assert.deepEqual(bridge.buildSearchArguments(guidesTool, 'weather station', 't-embed'), { search: 'weather station', board: 'ESP32-S3' });
});

test('Schematik bridge formatter safely extracts text results', () => {
  assert.equal(globalThis.FogSchematikBridge.formatMcpResult({ content: [{ type: 'text', text: 'Part: ESP32-S3' }] }), 'Part: ESP32-S3');
});

test('Schematik proxy refuses cross-origin browser requests', async () => {
  const req = new Request('https://jarvis.test/api/schematik', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
    body: JSON.stringify({ action: 'discover' })
  });
  const response = await onRequestPost({ request: req });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).ok, false);
});

test('Schematik proxy rejects oversized requests before contacting MCP', async () => {
  const req = new Request('https://jarvis.test/api/schematik', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'call', toolName: 'search_parts', arguments: { query: 'x'.repeat(9000) } })
  });
  const response = await onRequestPost({ request: req });
  assert.equal(response.status, 413);
});
