/* FOG SCHEMATIK BRIDGE · prompt builder and safe source importer */
(() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const APP_URL = 'https://www.schematik.io/app';
  const MAX_FILES = 40;
  const MAX_FILE_BYTES = 120 * 1024;
  const MAX_TOTAL_BYTES = 2 * 1024 * 1024;
  const ALLOWED_EXTENSIONS = new Set([
    '.ino', '.cpp', '.c', '.h', '.hpp', '.cc', '.cxx', '.yaml', '.yml', '.json', '.md', '.txt',
    '.ini', '.xml', '.toml', '.cmake', '.s', '.asm', '.csv'
  ]);
  const SPECIAL_FILES = new Set(['cmakelists.txt', 'platformio.ini', 'sdkconfig.defaults', 'partitions.csv', 'idf_component.yml', 'sketch.yaml']);

  const BOARD_PROFILES = {
    't-embed': {
      label: 'LilyGO T-Embed · ESP32-S3 (profilo custom)',
      family: 'ESP32-S3',
      framework: 'Arduino C++ (ESP32 Arduino Core) unless native ESP-IDF is explicitly selected.',
      details: [
        'Treat this as a custom LilyGO T-Embed board built around ESP32-S3, not as a generic DevKit with arbitrary pins.',
        'Board setup reference: ESP32S3 Dev Module, USB CDC On Boot enabled, 16 MB flash, OPI PSRAM. Confirm the exact board revision before compiling or flashing.',
        'ST7789V display: BL GPIO15, DC GPIO13, CS GPIO10, SCLK GPIO12, MOSI GPIO11, RESET GPIO9.',
        'MAX98357A speaker: BCLK GPIO7, WCLK GPIO5, DOUT GPIO6.',
        'APA102 LEDs: CLK GPIO45, DATA GPIO42.',
        'Rotary encoder: A GPIO2, B GPIO1, push button BOOT.',
        'TF/microSD: CS GPIO39, SCLK GPIO40, MOSI GPIO41, MISO GPIO38.',
        'I2C expansion: SDA GPIO16, SCL GPIO17. UART connector: TX GPIO43, RX GPIO44. Power control: GPIO46.',
        'Base T-Embed microphone mapping (ES7210): BCLK GPIO47, LRCK GPIO21, DIN GPIO14, MCLK GPIO48. Verify board variant; the CC1101 shield revision may disable the microphone.',
        'All GPIO are 3.3 V logic. Do not connect 5 V signals directly. Do not reuse pins already assigned to onboard peripherals.'
      ]
    },
    'esp32s3': {
      label: 'ESP32-S3 DevKit / custom ESP32-S3',
      family: 'ESP32-S3',
      framework: 'Arduino C++ by default; native ESP-IDF when selected.',
      details: [
        'Use only the exact board pinout provided by the user or verified manufacturer documentation.',
        'ESP32-S3 GPIO use 3.3 V logic; do not assume 5 V tolerance. Avoid assigning flash/PSRAM or strapping pins without checking the module documentation.'
      ]
    },
    uno: {
      label: 'Arduino Uno', family: 'ATmega328P', framework: 'Arduino C++.',
      details: ['Use the standard Arduino Uno pin mapping only where appropriate. Check current limits and use driver stages for loads beyond GPIO capability.']
    },
    mega: {
      label: 'Arduino Mega 2560', family: 'ATmega2560', framework: 'Arduino C++.',
      details: ['Use the standard Arduino Mega 2560 pin mapping. Check voltage, current limits, timer conflicts and library compatibility.']
    },
    pico: {
      label: 'Raspberry Pi Pico / RP2040', family: 'RP2040', framework: 'C++ SDK or Arduino-Pico where supported.',
      details: ['Use the exact Pico/RP2040 board pinout and 3.3 V logic. State whether Arduino-Pico or the Pico C/C++ SDK is required.']
    },
    mbot: {
      label: 'Makeblock mCore / mBot', family: 'ATmega328P / mCore', framework: 'Arduino-compatible C++ with the correct Makeblock libraries.',
      details: ['Use the mCore connector assignments and Makeblock library APIs; do not assume the standard Uno pin map for onboard peripherals.']
    }
  };

  function cleanText(value, max = 1800) {
    return String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max);
  }
  function getBoardProfile(id) {
    return BOARD_PROFILES[String(id || 't-embed')] || BOARD_PROFILES['t-embed'];
  }
  function buildPrompt(input = {}) {
    const title = cleanText(input.title, 100) || 'FogLabs embedded project';
    const boardId = String(input.board || 't-embed');
    const board = getBoardProfile(boardId);
    const frameworkId = String(input.framework || 'arduino');
    const framework = frameworkId === 'esp-idf' && board.family === 'ESP32-S3' ? 'Native ESP-IDF C/C++ (not Arduino setup/loop).' : board.framework;
    const goal = cleanText(input.description, 1800);
    if (goal.length < 8) throw new Error('Descrivi il progetto in almeno 8 caratteri.');
    const components = cleanText(input.components, 900) || 'Select and list only the components that are actually required.';
    const constraints = cleanText(input.constraints, 900) || 'Ask before assuming unknown pins, sensors, power sources, or modules.';
    const lines = [
      'Create a complete, buildable microcontroller hardware project in Schematik.',
      'PROJECT: ' + title,
      'TARGET BOARD: ' + board.label + ' (MCU family: ' + board.family + ')',
      'FIRMWARE FRAMEWORK: ' + framework,
      '',
      'PROJECT GOAL (preserve the intended behavior):', goal,
      '',
      'REQUIRED / AVAILABLE COMPONENTS:', components,
      '',
      'BOARD PROFILE AND HARDWARE CONSTRAINTS:', ...board.details.map(item => '- ' + item),
      '',
      'USER CONSTRAINTS:', constraints,
      '',
      'REQUIRED OUTPUT:',
      '1. Generate complete, compiling C/C++ firmware with every required source/header file and a clear project structure.',
      '2. Generate a matching interactive wiring diagram, a pin assignment table, a component list with quantities, and assembly steps.',
      '3. Explain every library and dependency, including the version or install source where known.',
      '4. Check for duplicate GPIO use, boot/strapping pin conflicts, voltage mismatches, missing pull-ups, current-limit problems, and power-budget assumptions.',
      '5. Do not invent a pinout or silently replace a named component. If a hardware detail is unknown, ask a question or mark it as UNVERIFIED instead of guessing.',
      '6. Include a safe bring-up checklist and a test procedure. Do not claim that physical hardware was tested.',
      '7. Keep the firmware maintainable: named constants, comments for pin assignments, non-blocking timing where appropriate, and clear error handling.',
      '8. For Arduino C++, include a valid setup() and loop(). For native ESP-IDF, include app_main(), CMakeLists.txt and all required component/build files; do not mix Arduino and ESP-IDF entry points.',
      '',
      'Do not connect the project to mains voltage. Keep prototypes within low-voltage, current-limited supplies and clearly state any external driver or protection stage that is required.'
    ];
    return lines.join('\n').slice(0, 9000);
  }

  function safeProjectPath(value) {
    const name = String(value || '').trim().replace(/\\/g, '/');
    if (!name || name.length > 120 || name.startsWith('/') || name.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.'))) return false;
    const base = name.split('/').pop().toLowerCase();
    const dot = base.lastIndexOf('.');
    return SPECIAL_FILES.has(base) || (dot >= 0 && ALLOWED_EXTENSIONS.has(base.slice(dot)));
  }
  function safeProjectTitle(value) {
    return cleanText(value, 100).replace(/[<>\\/]/g, ' ').replace(/\s+/g, ' ').trim() || 'Schematik import';
  }
  function parseProjectJson(text, fallbackTitle) {
    let payload;
    try { payload = JSON.parse(text); } catch { return null; }
    const project = payload?.project || payload;
    if (!project || !Array.isArray(project.files)) return null;
    const files = project.files
      .filter(file => safeProjectPath(file?.name) && typeof file.content === 'string')
      .slice(0, MAX_FILES)
      .map(file => ({ name: String(file.name), content: String(file.content).slice(0, MAX_FILE_BYTES) }));
    if (!files.length) throw new Error('Il progetto JSON non contiene sorgenti supportati.');
    return {
      title: safeProjectTitle(project.title || fallbackTitle),
      board: String(project.board || 't-embed'),
      framework: String(project.framework || 'arduino'),
      files
    };
  }
  async function inflateRaw(bytes) {
    if (typeof DecompressionStream !== 'function') throw new Error('Questo browser non supporta l’importazione ZIP compressa. Estrai i file e importa .ino/.cpp/.h singolarmente.');
    let stream;
    try { stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); }
    catch { throw new Error('Compressione ZIP non supportata da questo browser. Importa i singoli sorgenti estratti.'); }
    const result = new Uint8Array(await new Response(stream).arrayBuffer());
    return result;
  }
  async function extractZip(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    let eocd = -1;
    const start = Math.max(0, bytes.length - 65557);
    for (let offset = bytes.length - 22; offset >= start; offset--) {
      if (view.getUint32(offset, true) === 0x06054b50) { eocd = offset; break; }
    }
    if (eocd < 0) throw new Error('Archivio ZIP non valido o non riconosciuto.');
    const entryCount = view.getUint16(eocd + 10, true);
    const directoryOffset = view.getUint32(eocd + 16, true);
    if (entryCount > 300 || directoryOffset >= bytes.length) throw new Error('Archivio ZIP fuori dai limiti supportati.');
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const files = [];
    let total = 0;
    let cursor = directoryOffset;
    for (let i = 0; i < entryCount; i++) {
      if (cursor + 46 > bytes.length || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('Indice ZIP danneggiato.');
      const flags = view.getUint16(cursor + 8, true);
      const method = view.getUint16(cursor + 10, true);
      const compressedSize = view.getUint32(cursor + 20, true);
      const uncompressedSize = view.getUint32(cursor + 24, true);
      const nameLength = view.getUint16(cursor + 28, true);
      const extraLength = view.getUint16(cursor + 30, true);
      const commentLength = view.getUint16(cursor + 32, true);
      const localOffset = view.getUint32(cursor + 42, true);
      if (cursor + 46 + nameLength + extraLength + commentLength > bytes.length) throw new Error('Voce ZIP troncata.');
      const name = decoder.decode(bytes.slice(cursor + 46, cursor + 46 + nameLength));
      cursor += 46 + nameLength + extraLength + commentLength;
      if (name.endsWith('/') || !safeProjectPath(name)) continue;
      if (flags & 1) throw new Error('Il file ZIP è protetto da password: esporta i sorgenti senza cifratura e riprova.');
      if (uncompressedSize > MAX_FILE_BYTES || total + uncompressedSize > MAX_TOTAL_BYTES) throw new Error('ZIP troppo grande: limite 120 KB per file e 2 MB complessivi.');
      if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('Intestazione file ZIP non valida.');
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const dataEnd = dataStart + compressedSize;
      if (dataEnd > bytes.length) throw new Error('Dati file ZIP troncati.');
      const packed = bytes.slice(dataStart, dataEnd);
      let contentBytes;
      if (method === 0) contentBytes = packed;
      else if (method === 8) contentBytes = await inflateRaw(packed);
      else continue;
      if (contentBytes.length !== uncompressedSize || contentBytes.length > MAX_FILE_BYTES) throw new Error('Dimensione sorgente ZIP non coerente.');
      const content = decoder.decode(contentBytes);
      if (content.includes('\u0000')) continue;
      total += contentBytes.length;
      files.push({ name, content });
      if (files.length > MAX_FILES) throw new Error('Troppi file nel progetto: massimo 40 sorgenti.');
    }
    if (!files.length) throw new Error('Nello ZIP non sono stati trovati sorgenti C/C++ supportati.');
    return files;
  }
  async function readProjectFiles(fileList) {
    const selected = Array.from(fileList || []);
    if (!selected.length) throw new Error('Seleziona un archivio ZIP o i file sorgente esportati da Schematik.');
    if (selected.length > MAX_FILES) throw new Error('Puoi importare al massimo 40 file alla volta.');
    let title = 'Schematik import';
    let board = 't-embed';
    let framework = 'arduino';
    let files = [];
    let totalBytes = 0;
    for (const file of selected) {
      const name = String(file.name || '');
      totalBytes += Number(file.size || 0);
      if (totalBytes > MAX_TOTAL_BYTES) throw new Error('Importazione troppo grande: massimo 2 MB complessivi.');
      const lower = name.toLowerCase();
      if (lower.endsWith('.zip')) {
        files.push(...await extractZip(await file.arrayBuffer()));
      } else if (lower.endsWith('.json')) {
        const parsed = parseProjectJson(await file.text(), name.replace(/\.json$/i, ''));
        if (parsed) { title = parsed.title; board = parsed.board; framework = parsed.framework; files.push(...parsed.files); }
        else if (safeProjectPath(name)) files.push({ name, content: (await file.text()).slice(0, MAX_FILE_BYTES) });
      } else {
        if (!safeProjectPath(name)) throw new Error('Estensione o nome file non supportato: ' + name);
        if (file.size > MAX_FILE_BYTES) throw new Error('Il file ' + name + ' supera 120 KB.');
        files.push({ name, content: (await file.text()).slice(0, MAX_FILE_BYTES) });
      }
      if (files.length > MAX_FILES) throw new Error('Troppi sorgenti nell’importazione: massimo 40 file.');
    }
    const seen = new Set();
    files = files.filter(file => {
      if (!safeProjectPath(file.name) || seen.has(file.name)) return false;
      seen.add(file.name); return true;
    });
    if (!files.length) throw new Error('Nessun file sorgente valido da importare.');
    return { title: safeProjectTitle(title), board, framework, files };
  }

  async function schematikApi(payload) {
    const response = await fetch('/api/schematik', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok !== true) throw new Error(data.error || `Connessione Schematik non riuscita (HTTP ${response.status}).`);
    return data;
  }
  function buildSearchArguments(tool, query, boardId = 't-embed') {
    const schema = tool?.inputSchema || {};
    const properties = schema.properties && typeof schema.properties === 'object' ? schema.properties : {};
    const required = Array.isArray(schema.required) ? schema.required : [];
    const text = cleanText(query, 180);
    const board = getBoardProfile(boardId);
    const args = {};
    for (const [key, spec] of Object.entries(properties)) {
      const lower = key.toLowerCase();
      if (spec?.type === 'string') {
        if (/board|platform|mcu|target/.test(lower)) {
          const candidate = Array.isArray(spec.enum) ? spec.enum.find(item => String(item).toLowerCase().includes(board.family.toLowerCase())) : null;
          args[key] = candidate || (Array.isArray(spec.enum) ? spec.enum[0] : board.family);
        } else if (/query|search|term|keyword|text|part|guide|name|q/.test(lower) || required.includes(key)) {
          args[key] = text;
        }
      } else if ((spec?.type === 'integer' || spec?.type === 'number') && /limit|count|number|take|page_size/.test(lower)) {
        args[key] = Math.min(5, Number.isFinite(Number(spec.maximum)) ? Number(spec.maximum) : 5);
      } else if (spec?.type === 'boolean' && required.includes(key)) {
        args[key] = false;
      } else if (Array.isArray(spec?.enum) && required.includes(key) && spec.enum.length) {
        args[key] = spec.enum[0];
      }
    }
    const missing = required.filter(key => !(key in args));
    for (const key of missing) {
      const spec = properties[key] || {};
      if (spec.type === 'string') args[key] = text;
    }
    return args;
  }
  function formatMcpResult(result) {
    const blocks = [];
    for (const item of result?.content || []) {
      if (typeof item?.text === 'string' && item.text.trim()) blocks.push(item.text.trim());
    }
    if (blocks.length) return blocks.join('\n\n').slice(0, 18000);
    if (result?.structuredContent) {
      try { return JSON.stringify(result.structuredContent, null, 2).slice(0, 18000); } catch { /* use fallback below */ }
    }
    return 'Schematik ha risposto, ma non ha restituito contenuto testuale leggibile.';
  }
  async function discoverMcp() { return schematikApi({ action: 'discover' }); }
  async function callMcpTool(toolName, args) { return schematikApi({ action: 'call', toolName, arguments: args || {} }); }
  async function copyText(value) {
    const text = String(value || '');
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const copied = document.execCommand?.('copy') === true;
    area.remove();
    if (!copied) throw new Error('Copia automatica non disponibile: seleziona il prompt e copialo manualmente.');
    return true;
  }

  root.FogSchematikBridge = {
    APP_URL, BOARD_PROFILES, buildPrompt, readProjectFiles, safeProjectPath,
    discoverMcp, callMcpTool, buildSearchArguments, formatMcpResult, copyText
  };
})();
