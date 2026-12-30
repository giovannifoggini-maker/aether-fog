/* JARVIS PRIME 5.31.4 — FOG Scene Markers for non-combat game objects; Computer Autopilot and Game Objective Tracker. */
(() => {
  'use strict';
  const PROFILE_KEY = 'foglabs.jarvis.profile.v1';
  const AI_PROFILES_KEY = 'aether.cloud.ai.profiles.v2';
  const AI_ACTIVE_KEY = 'aether.cloud.ai.active.v2';
  const $ = (id) => document.getElementById(id);
  const state = { surface: 'prime', active: '', accountRole: '', items: [], panel: null, working: false, pendingRadarQuery: '', pendingMemoryQuery: '', pendingKnowledgeQuery: '', pendingDesignTitle: '', pendingUniversalQuery: '', pendingResearchQuery: '', pendingResearchMode: '', pendingMicroProject: null, pendingMicroGenerate: '', pendingSchematikRequest: '', pendingSchematikImport: null, pendingComputerTask: '', pendingComputerMode: '', pendingComputerTargetApp: '', pendingComputerDuration: 0, pendingWorkflowGoal: '', lastResearchReport: null, lastBriefing: null, workflowSuggest: null, briefingGenerate: null, hardware: null, automationCache: [], automationCacheUntil: 0, scanner: null, qr: null, imageLab: null, pdfLab: null, converter: null, morsechat: null, exploded: null, microLab: null, circuitBuilder: null };
  const MODULES = {
    'agent-orchestrator': ['AGENT ORCHESTRATOR', 'Pianifica attività in passi verificabili. Le azioni esterne richiedono un modulo autorizzato.'],
    'cad-lab': ['FOG CAD LAB', 'Modellazione parametrica, assiemi multi-solido, vista esplosa controllabile, salvataggio D1 ed esportazione STL/GLB in configurazione assemblata.'],
    'data-lab': ['FOG DATA LAB', 'Importazione CSV/TSV, statistiche descrittive, grafici ed esportazione dei dati.'],
    circuits: ['FOG CIRCUITS LAB', 'Circuit Builder interattivo con reti DC a bassa tensione, LED, resistori, interruttori, misure V/A/W, partitori e transitori RC.'],
    scanner: ['FOG SCAN LAB', 'Acquisizione documenti da fotocamera o file, ritaglio, pulizia immagine, OCR e PDF.'],
    'qr-lab': ['FOG QR LAB', 'Lettura locale di QR e codici a barre da fotocamera o immagini.'],
    'image-lab': ['FOG IMAGE LAB', 'Ridimensionamento, rotazione, compressione e conversione immagini nel browser.'],
    'pdf-lab': ['FOG PDF LAB', 'Unione e separazione di PDF locali, con selezione delle pagine.'],
    'calc-lab': ['FOG CONVERTER', 'Conversioni di unità: lunghezza, massa, temperatura, volume, velocità, dati, area, pressione e potenza.'],
    memory: ['FOG MEMORY', 'Memoria proprietaria persistente su D1. Non inserire password o chiavi: usa FOG VAULT.'],
    radar: ['FOG RADAR', 'Ricerca web esplicita, con risultati e collegamenti alle fonti.'],
    knowledge: ['FOG KNOWLEDGE INTELLIGENCE', 'Biblioteca privata con ricerca, tag, collegamenti lessicali e archivio di progetti e rapporti.'],
    automation: ['FOG AUTOMATION', 'Automazioni vocali basate soltanto su azioni consentite e verificabili.'],
    vault: ['FOG VAULT', 'Archivio cifrato lato browser. Il server conserva soltanto il testo cifrato.'],
    backup: ['FOG BACKUP', 'Esportazione e ripristino dei dati PRIME salvati in D1.'],
    simulator: ['FOG SIMULATOR', 'Simulatore numerico di oscillatore massa-molla smorzato.'],
    design: ['FOG DESIGN', 'Tavola vettoriale SVG con forme, testo, anteprima ed esportazione.'],
    network: ['FOG NETWORK', 'Diagnostica della connessione del browser e dei servizi AETHER; non esegue scansioni LAN.'],
    watch: ['FOG WATCH', 'Controllo su richiesta della sessione e dei servizi configurati.'],
    'memory-graph': ['FOG MEMORY GRAPH', 'Visualizzazione dei collegamenti lessicali tra memorie e documenti archiviati.'],
    'reasoning-lab': ['FOG REASONING LAB', 'Analisi strutturata con il provider AI selezionato.'],
    'writer-bot': ['FOG WRITER BOT', 'Assistente di scrittura per email, messaggi, relazioni, post e revisioni. Salva le bozze nel workspace PRIME.'],
    'morsechat': ['FOG MORSECHAT BRIDGE', 'Apre MorseChat in una finestra Chrome dedicata e riporta automaticamente la pagina in primo piano prima di ogni invio.'] ,
    'fog-lab': ['FOG LAB', 'Centro operativo FogLabs: progetti, esperimenti, inventario, attrezzature e accesso rapido agli strumenti tecnici.'],
    'foglab-xray': ['FOG XRAY · AI EXPLODED VIEW', 'Analisi multi-vista assistita da IA, componenti selezionabili, etichette 3D, isolamento, animazione esplosa, distinta CSV ed esportazione GLB concettuale. Quote e confidenza restano esplicitamente stimate.'],
    'fog-micro-lab': ['FOG MICRO LAB', 'Ambiente firmware per microcontrollori: progetti multi-file, sketch Arduino, C/C++, ESP-IDF, controllo statico ed esportazione.'],
    'fog-schematik-bridge': ['FOG SCHEMATIK BRIDGE', 'Progetta firmware C/C++ con Schematik, prepara richieste hardware complete, importa sorgenti e continua il lavoro in FOG MICRO LAB.'],
    'fog-research': ['FOG RESEARCH', 'Ricerca web documentata, fonti cliccabili, sintesi assistita da AI e brainstorm basato sui risultati.'],
    'fog-core': ['AETHER CORE', 'Centro di controllo: diagnostica reale, stato servizi, risorse browser, attività recenti e recupero guidato.'],
    'fog-vision': ['FOG VISION', 'Centro visuale: fotocamera laboratorio, video remoto, scanner, QR, immagini e ricostruzioni XRAY.'],
    'fog-robotics': ['FOG ROBOTICS', 'Centro dispositivi: Micro Lab, schede ESP32/T-Embed, circuiti, CAD, firmware e monitor seriale.'],
    'fog-automation': ['FOG AUTOMATION', 'Automazioni vocali basate sulle azioni effettivamente autorizzate e disponibili nei moduli FogLabs.'],
    'fog-web-scan': ['FOG WEB SCAN', 'Ricerca mirata di pagine web e raccolta di link cliccabili con estratti delle fonti.'],
    'fog-fact-check': ['FOG FACT CHECK', 'Verifica affermazioni confrontandole con fonti web, distinguendo conferme, smentite e informazioni non risolte.'],
    'fog-trend': ['FOG TREND', 'Esplorazione di tendenze e argomenti emergenti con fonti e limiti temporali espliciti.'],
    'fog-link-map': ['FOG LINK MAP', 'Mappa dei collegamenti tra fonti della ricerca corrente o dell’ultimo rapporto archiviato.'],
    'fog-doc-ai': ['FOG DOCUMENT AI', 'Analisi di documenti locali TXT, Markdown, CSV, JSON e PDF con sintesi assistita e archivio.'],
    'fog-compare': ['FOG COMPARE', 'Confronto documentato di due tecnologie, prodotti, aziende o progetti usando fonti recuperate sul web.'],
    'fog-knowledge': ['FOG KNOWLEDGE', 'Biblioteca trasversale di rapporti, documenti, schemi, misurazioni e progetti salvati in FogLabs.'],
    'agent-factory': ['FOG AGENT FACTORY', 'Catalogo privato di profili e istruzioni per agenti specializzati.'],
    'personal-manager': ['FOG PERSONAL MANAGER', 'Attività, priorità e scadenze personali salvate in D1.'],
    'universal-search': ['FOG UNIVERSAL SEARCH', 'Ricerca trasversale nel workspace PRIME proprietario.'],
    'activity-stream': ['FOG ACTIVITY STREAM', 'Cronologia locale delle attività PRIME.'],
    'trust-layer': ['FOG TRUST LAYER', 'Verifica autorizzazioni e disponibilità dei servizi.'],
    'fog-os': ['FOG OS', 'Pannello unificato per lo stato e l’apertura dei moduli proprietari.'],
    'fog-workflow-studio': ['FOG WORKFLOW STUDIO', 'Progetta procedure multi-passo usando esclusivamente moduli JARVIS registrati. Ogni passaggio viene aperto e completato con conferma manuale.'],
    'fog-hardware-command': ['FOG HARDWARE COMMAND', 'Centro hardware con stato Web Serial, monitor seriale in sola lettura e accesso agli strumenti ESP32, Micro Lab e circuiti.'],
    'fog-intelligence-briefing': ['JARVIS INTELLIGENCE BRIEFING', 'Rapporto su richiesta basato su diagnostica reale, configurazione dei servizi, attività e archivi disponibili.'],
    'fog-module-readiness': ['FOG MODULE READINESS', 'Verifica finale dei moduli, delle rotte e dei prerequisiti reali del dispositivo.'],
    'fog-desktop-pilot': ['FOG COMPUTER PILOT', 'Copilota visivo locale per screenshot su richiesta e azioni desktop singole approvate. Sessione riservata al proprietario verificato dal server, con STOP immediato e nessuna cattura in background.']
  };
  const DIRECT_WORKSPACE_RENDERERS = new Set([
    'agent-orchestrator','cad-lab','data-lab','circuits','scanner','qr-lab','image-lab','pdf-lab','calc-lab',
    'memory','radar','knowledge','automation','vault','backup','simulator','design','network','watch','fog-os',
    'morsechat','fog-lab','foglab-xray','fog-micro-lab','fog-schematik-bridge','fog-research','fog-core','fog-vision',
    'fog-robotics','fog-automation','fog-workflow-studio','fog-hardware-command','fog-intelligence-briefing',
    'fog-web-scan','fog-fact-check','fog-trend','fog-link-map','fog-doc-ai','fog-compare','fog-knowledge',
    'universal-search','activity-stream','trust-layer','personal-manager','agent-factory','reasoning-lab','memory-graph',
    'writer-bot','fog-module-readiness','fog-desktop-pilot'
  ]);
  function canOpenWorkspaceTarget(target) {
    const value=String(target||'').trim();
    if(!value)return false;
    if(value.startsWith('pro-tool:'))return typeof window.JarvisProfessionalTools?.render==='function';
    return DIRECT_WORKSPACE_RENDERERS.has(value);
  }

  const ALLOWED_AUTOMATIONS = {
    open_prime: 'Apri JARVIS PRIME', open_memory: 'Apri FOG MEMORY', open_radar: 'Apri FOG RADAR',
    open_design: 'Apri FOG DESIGN', open_cad: 'Apri FOG CAD LAB', open_data: 'Apri FOG DATA LAB', open_circuits: 'Apri FOG CIRCUITS LAB', open_scanner: 'Apri FOG SCAN LAB', open_qr: 'Apri FOG QR LAB', open_image: 'Apri FOG IMAGE LAB', open_pdf: 'Apri FOG PDF LAB', open_calc: 'Apri FOG CONVERTER', open_dev: 'Apri DEV LAB', open_3d: 'Apri FOG 3D ENGINE',
    open_ai: 'Apri AI CORE', open_comms: 'Apri COMMUNICATIONS', open_devices: 'Apri CONTROL ROOM',
    open_fog_core: 'Apri AETHER CORE', open_fog_vision: 'Apri FOG VISION', open_fog_robotics: 'Apri FOG ROBOTICS', open_fog_automation: 'Apri FOG AUTOMATION', open_fog_research: 'Apri FOG RESEARCH',
    open_fog_micro: 'Apri FOG MICRO LAB', open_fog_schematik: 'Apri FOG SCHEMATIK BRIDGE', open_fog_xray: 'Apri FOG XRAY', open_fog_workflows: 'Apri FOG WORKFLOW STUDIO', open_fog_hardware: 'Apri FOG HARDWARE COMMAND', open_fog_briefing: 'Apri JARVIS INTELLIGENCE BRIEFING', open_fog_readiness: 'Apri FOG MODULE READINESS',
    open_fog_web_scan: 'Apri FOG WEB SCAN', open_fog_fact_check: 'Apri FOG FACT CHECK', open_fog_trend: 'Apri FOG TREND', open_fog_link_map: 'Apri FOG LINK MAP', open_fog_doc_ai: 'Apri FOG DOCUMENT AI', open_fog_compare: 'Apri FOG COMPARE', open_fog_knowledge: 'Apri FOG KNOWLEDGE',
    check_status: 'Controlla stato sistema'
  };
  const MODULE_ACTIONS = {
    open_prime: 'mission-control', open_memory: 'memory', open_radar: 'radar', open_design: 'design', open_cad: 'cad-lab', open_data: 'data-lab', open_circuits: 'circuits', open_scanner: 'scanner', open_qr: 'qr-lab', open_image: 'image-lab', open_pdf: 'pdf-lab', open_calc: 'calc-lab',
    open_dev: 'development', open_3d: 'three-d', open_ai: 'ai-core', open_comms: 'comms',
    open_devices: 'control-room', open_fog_core: 'fog-core', open_fog_vision: 'fog-vision', open_fog_robotics: 'fog-robotics', open_fog_automation: 'fog-automation', open_fog_research: 'fog-research', open_fog_micro: 'fog-micro-lab', open_fog_schematik: 'fog-schematik-bridge', open_fog_xray: 'foglab-xray', open_fog_workflows: 'fog-workflow-studio', open_fog_hardware: 'fog-hardware-command', open_fog_briefing: 'fog-intelligence-briefing', open_fog_readiness: 'fog-module-readiness', open_fog_web_scan: 'fog-web-scan', open_fog_fact_check: 'fog-fact-check', open_fog_trend: 'fog-trend', open_fog_link_map: 'fog-link-map', open_fog_doc_ai: 'fog-doc-ai', open_fog_compare: 'fog-compare', open_fog_knowledge: 'fog-knowledge', check_status: 'watch'
  };

  function profile() { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch { return null; } }
  function hasPrimeAccess(p = profile()) { return !!p && ['owner', 'semi_owner'].includes(p.role) && !!p.sessionToken; }
  async function ownerFetch(path, options = {}) {
    const p = profile();
    if (!hasPrimeAccess(p)) throw new Error('Accesso riservato ai profili PRIME verificati.');
    const response = await fetch(path, {
      ...options,
      headers: { Accept: 'application/json', ...(options.headers || {}), Authorization: 'Bearer ' + p.sessionToken },
      credentials: 'same-origin', cache: 'no-store'
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 || response.status === 403) throw new Error(data.error || 'Sessione proprietario scaduta.');
    if (!response.ok || data.ok === false) throw new Error(data.error || `Errore HTTP ${response.status}`);
    return data;
  }
  async function list(kind = 'all', query = '') {
    const params = new URLSearchParams({ kind }); if (query) params.set('q', query);
    const data = await ownerFetch('/api/owner/workspace?' + params.toString());
    state.items = data.items || [];
    return state.items;
  }
  async function save(item) {
    const data = await ownerFetch('/api/owner/workspace', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'upsert', item }) });
    return data.item;
  }
  async function remove(id) {
    return ownerFetch('/api/owner/workspace', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', id }) });
  }
  function el(tag, attrs = {}, text = '') {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'class') node.className = value;
      else if (key === 'dataset') Object.assign(node.dataset, value);
      else if (key in node) node[key] = value;
      else node.setAttribute(key, value);
    }
    if (text !== '') node.textContent = text;
    return node;
  }
  function button(label, fn, className = 'subbtn') {
    const b = el('button', { type: 'button', class: className }, label);
    b.addEventListener('click', () => {
      // Catch both synchronous exceptions and rejected promises. Previously,
      // Promise.resolve(fn()) evaluated fn() before Promise.resolve and a
      // synchronous error could escape without a visible PRIME notice.
      void (async () => {
        if (b.dataset.busy === 'true') return;
        b.dataset.busy = 'true';
        b.setAttribute('aria-busy', 'true');
        try { await fn(); }
        catch (error) { notice(error?.message || 'Operazione non riuscita.', true); }
        finally { delete b.dataset.busy; b.removeAttribute('aria-busy'); }
      })();
    });
    return b;
  }
  function notice(message, error = false) {
    const box = $('primeWorkspaceNotice'); if (!box) return;
    box.hidden = false; box.className = 'prime-workspace-notice' + (error ? ' error' : ''); box.textContent = String(message || '').slice(0, 700);
  }
  function nodeInput(placeholder, value = '', type = 'text') {
    return el('input', { type, placeholder, value, class: 'prime-workspace-input', autocomplete: type === 'password' ? 'new-password' : 'off' });
  }
  function nodeArea(placeholder, value = '') { return el('textarea', { placeholder, value, class: 'prime-workspace-input prime-workspace-area', rows: 4 }); }
  function addField(parent, labelText, input) { const wrap = el('label', { class: 'prime-workspace-field' }); wrap.append(el('span', {}, labelText), input); parent.append(wrap); return input; }
  function addPanel() {
    const host = state.surface === 'foglab' ? $('fogLabWorkspaceHost') : $('primeModuleGroups');
    if (!host) throw new Error(state.surface === 'foglab' ? 'Pannello FOG LAB non disponibile.' : 'Pannello PRIME non disponibile.');
    let panel = $('primeWorkspacePanel');
    if (!panel) {
      panel = el('section', { id: 'primeWorkspacePanel', class: 'prime-workspace-panel', hidden: true });
      const style = el('style', { id: 'primeWorkspaceStyles' });
    style.textContent = `
      .prime-workspace-panel{margin:24px 0 12px;padding:18px;border:1px solid rgba(255,177,59,.3);background:rgba(11,12,15,.98);border-radius:8px;scroll-margin:20px}
      .prime-workspace-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;border-bottom:1px solid rgba(255,177,59,.18);padding-bottom:12px;margin-bottom:15px}
      .prime-workspace-head h3{margin:0 0 5px;color:#ffe1b0;font:14px ui-monospace,monospace;letter-spacing:.08em}
      .prime-workspace-head p{margin:0;color:#a99c88;font:11px/1.5 Segoe UI,Arial,sans-serif}
      .prime-workspace-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px}
      .prime-workspace-box{padding:13px;border:1px solid rgba(255,177,59,.14);background:rgba(255,255,255,.025);border-radius:6px;min-width:0}
      .prime-workspace-box h4{margin:0 0 11px;color:#dcb47b;font:10px ui-monospace,monospace;letter-spacing:.12em}
      .prime-workspace-input{box-sizing:border-box;width:100%;margin:5px 0 10px;padding:10px;border:1px solid rgba(255,177,59,.24);background:#090a0d;color:#f1e7d6;border-radius:4px;font:12px Segoe UI,Arial,sans-serif}
      .prime-workspace-area{min-height:86px;resize:vertical;line-height:1.45}.prime-workspace-field{display:block;color:#b9a98e;font:9px ui-monospace,monospace;letter-spacing:.1em;margin:8px 0}
      .prime-workspace-list{display:grid;gap:8px;margin-top:12px}.prime-workspace-item{padding:10px;border:1px solid rgba(255,177,59,.13);background:rgba(255,255,255,.018);border-radius:5px}
      .prime-workspace-item b{display:block;color:#f0d7b0;font:11px ui-monospace,monospace;margin-bottom:5px}.prime-workspace-item p{margin:0;color:#c0b8aa;font:11px/1.5 Segoe UI,Arial,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}
      .prime-workspace-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.prime-workspace-notice{margin:10px 0;padding:10px;border-left:2px solid #80c99b;color:#bfe4cb;background:rgba(70,160,100,.07);font:11px/1.5 ui-monospace,monospace}.prime-workspace-notice.error{border-color:#e38a78;color:#ffc2b5;background:rgba(160,55,40,.08)}
      .prime-workspace-preview{width:100%;min-height:230px;background:#0b0d12;border:1px solid rgba(255,177,59,.18);border-radius:5px;display:grid;place-items:center;overflow:hidden}.prime-workspace-preview svg{width:100%;height:auto;max-height:450px}
      .prime-cad-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(260px,.9fr);gap:12px}.prime-cad-stage{height:clamp(320px,55vh,620px);min-height:320px;position:relative;overflow:hidden;border:1px solid rgba(255,177,59,.22);border-radius:6px;background:#090d13}.prime-cad-stage canvas{display:block;width:100%;height:100%}.prime-cad-tools{max-height:620px;overflow:auto}.prime-cad-toolbar{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0}.prime-cad-toolbar .subbtn{min-width:0}.prime-cad-partlist{display:grid;gap:5px;max-height:165px;overflow:auto}.prime-cad-part{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:7px;border:1px solid rgba(255,177,59,.13);border-radius:4px;color:#d9c6a9;font:10px ui-monospace,monospace}.prime-cad-part button{padding:5px 7px}.prime-data-table{width:100%;border-collapse:collapse;font:10px Segoe UI,Arial,sans-serif}.prime-data-table th,.prime-data-table td{padding:6px;border-bottom:1px solid rgba(255,255,255,.07);text-align:left;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.prime-data-table th{color:#e2bb82}.prime-data-scroll{overflow:auto;max-height:300px;border:1px solid rgba(255,177,59,.12)}.prime-data-chart{width:100%;height:auto;background:#080a0d;border:1px solid rgba(255,177,59,.12);border-radius:4px}
      .prime-tool-preview{width:100%;max-height:520px;min-height:180px;display:grid;place-items:center;overflow:auto;background:#080b10;border:1px solid rgba(255,177,59,.18);border-radius:6px;padding:8px}
      .prime-tool-preview canvas,.prime-tool-preview video,.prime-tool-preview img{max-width:100%;max-height:500px;object-fit:contain;border-radius:4px}
      .prime-tool-video{width:100%;max-height:420px;background:#050607;object-fit:contain}
      .prime-tool-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
      .prime-tool-output{white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto;padding:10px;border:1px solid rgba(255,177,59,.14);background:#080a0d;border-radius:5px;color:#dfd3bf;font:11px/1.5 ui-monospace,monospace}
      .prime-tool-range{width:100%;accent-color:#dca45f}
      .prime-tool-note{color:#a99c88;font:11px/1.5 Segoe UI,Arial,sans-serif}
      .prime-tool-busy{opacity:.68;pointer-events:none}
      @media(max-width:700px){.prime-tool-preview{max-height:360px}.prime-tool-video{max-height:300px}}
      @media(max-width:850px){.prime-cad-layout{grid-template-columns:1fr}.prime-cad-tools{max-height:none}}
      .prime-workspace-chart{width:100%;height:auto;background:#080a0d;border:1px solid rgba(255,177,59,.12)}.prime-workspace-step{display:flex;align-items:flex-start;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06);color:#cbbda7;font:11px/1.4 Segoe UI,Arial,sans-serif}.prime-workspace-step input{margin-top:2px}
      .foglab-xray-layout{display:grid;grid-template-columns:minmax(260px,.78fr) minmax(0,1.55fr);gap:14px;align-items:start}
      .foglab-xray-controls{min-width:0}.foglab-xray-source{display:block;width:100%;max-height:230px;object-fit:contain;background:#030303;border:1px solid rgba(255,177,59,.25);border-radius:8px;margin:8px 0}
      .foglab-xray-stage{position:relative;min-width:0;height:clamp(340px,52vh,610px);overflow:hidden;border:1px solid rgba(255,177,59,.35);border-radius:10px;background:radial-gradient(ellipse at center,rgba(77,47,10,.18),transparent 65%),#030303}
      .foglab-xray-stage:before{content:"";position:absolute;inset:0;pointer-events:none;z-index:1;background:repeating-linear-gradient(0deg,rgba(255,177,59,.035) 0,rgba(255,177,59,.035) 1px,transparent 1px,transparent 5px);mix-blend-mode:screen}
      .foglab-xray-canvas,.foglab-xray-fallback{display:block;width:100%;height:100%;touch-action:pan-y}.foglab-xray-fallback{position:absolute;inset:0}.foglab-xray-canvas[hidden],.foglab-xray-fallback[hidden]{display:none!important}
      .foglab-xray-overlay{position:absolute;left:12px;top:10px;z-index:2;max-width:90%;padding:6px 8px;border:1px solid rgba(255,177,59,.28);background:rgba(5,5,5,.9);color:#f0c27b;font:9px/1.5 ui-monospace,Consolas,monospace;letter-spacing:.08em;pointer-events:none;text-shadow:0 0 8px rgba(255,177,59,.08)}
      .foglab-xray-toolbar{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:end;margin-top:10px}.foglab-xray-toolbar .prime-workspace-field{min-width:0}.foglab-xray-toolbar .subbtn{min-width:0;white-space:normal}
      .foglab-xray-metrics{margin-top:9px;padding:10px;border:1px solid rgba(255,177,59,.22);border-radius:6px;background:rgba(9,8,7,.95);color:#e8c58d;font:10px/1.5 ui-monospace,monospace;overflow-wrap:anywhere}
      .foglab-xray-parts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:9px}.foglab-xray-parts .prime-workspace-item{border-color:rgba(255,177,59,.18);background:rgba(10,8,5,.34)}
      .foglab-xray-parts .prime-workspace-item b{color:#edbd70}.foglab-xray-parts .prime-tool-note{display:block;margin-top:7px;color:#cbbda7;font:9px/1.45 ui-monospace,monospace}
      .foglab-xray-parts .prime-workspace-item[aria-pressed="true"]{border-color:rgba(255,190,92,.85);box-shadow:0 0 0 1px rgba(255,190,92,.22),0 0 18px rgba(255,190,92,.08)}
      .foglab-xray-label-layer{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}
      .foglab-xray-part-label{position:absolute;transform:translate(-50%,-50%);padding:3px 6px;border:1px solid rgba(255,177,59,.58);border-radius:4px;background:rgba(5,5,5,.92);color:#f2d5a5;font:9px/1.3 ui-monospace,Consolas,monospace;white-space:nowrap;box-shadow:0 0 12px rgba(255,177,59,.08)}
      .foglab-xray-part-label[data-selected="true"]{border-color:#ffc36f;color:#ffe0ad;background:rgba(25,16,5,.9)}
      .foglab-xray-selected{margin-top:9px;padding:10px;border:1px solid rgba(255,190,92,.28);border-radius:7px;background:rgba(50,34,12,.18);color:#e8d4b5;font:10px/1.5 ui-monospace,monospace;white-space:pre-wrap}
      .foglab-xray-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}
      .foglab-xray-actions .subbtn{min-width:0;flex:1 1 118px;white-space:normal}
      .foglab-xray-intro .prime-tool-note{color:#bca98b}
      @media(max-width:850px){.foglab-xray-layout{grid-template-columns:1fr}.foglab-xray-stage{height:clamp(300px,48vh,480px)}}
      @media(max-width:520px){.foglab-xray-toolbar{grid-template-columns:1fr 1fr}.foglab-xray-toolbar .prime-workspace-field{grid-column:1/-1}.foglab-xray-stage{height:320px}}
      @media(max-width:600px){.prime-workspace-panel{padding:12px}.prime-workspace-head{flex-direction:column}}
      /* FOG LAB 5.27.3: dedicated, responsive laboratory layout. */
      .prime-workspace-panel.foglab-panel{padding:clamp(12px,2vw,24px);border:1px solid rgba(255,177,59,.32);background:radial-gradient(ellipse at 12% 0,rgba(155,99,29,.10),transparent 42%),#050505;box-shadow:inset 0 1px 0 rgba(255,177,59,.025),0 18px 55px rgba(0,0,0,.24);overflow:hidden}
      .foglab-workspace{display:grid;gap:15px;min-width:0;color:#e8dcc7;}
      .foglab-workspace>*{min-width:0;max-width:100%}
      .foglab-workspace .prime-workspace-box{box-sizing:border-box;min-width:0;padding:clamp(13px,1.7vw,19px);border:1px solid rgba(255,177,59,.17);border-radius:12px;background:linear-gradient(145deg,rgba(20,14,7,.82),rgba(8,7,5,.94));box-shadow:inset 0 1px 0 rgba(255,177,59,.025)}
      .foglab-workspace .prime-workspace-box h4{margin:0 0 13px;color:#edbd70;font:600 10px/1.45 ui-monospace,Consolas,monospace;letter-spacing:.15em;overflow-wrap:anywhere}
      .foglab-hero{position:relative;overflow:hidden;padding:clamp(17px,2.4vw,27px)!important;border-color:rgba(255,177,59,.34)!important;background:radial-gradient(ellipse at 88% 0,rgba(155,99,29,.12),transparent 42%),linear-gradient(130deg,rgba(20,14,7,.82),rgba(5,5,5,.98))!important}
      .foglab-hero:after{content:"";position:absolute;right:-65px;top:-100px;width:230px;height:230px;border:1px solid rgba(255,177,59,.12);border-radius:50%;box-shadow:0 0 0 24px rgba(255,177,59,.025),0 0 0 49px rgba(255,177,59,.018);pointer-events:none}
      .foglab-hero h4{position:relative;z-index:1;margin-bottom:10px!important;color:#ffe0ad!important;font-size:clamp(15px,2vw,21px)!important;letter-spacing:.13em!important}
      .foglab-hero .prime-tool-note{position:relative;z-index:1;max-width:900px;margin:0;color:#cbbda7;font:12px/1.7 Segoe UI,Arial,sans-serif}
      .foglab-hero-badges{display:flex;flex-wrap:wrap;gap:7px;margin-top:14px;position:relative;z-index:1}
      .foglab-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:6px 9px;border:1px solid rgba(255,177,59,.2);border-radius:999px;background:rgba(5,5,5,.75);color:#e8c58d;font:9px ui-monospace,Consolas,monospace;letter-spacing:.07em;overflow-wrap:anywhere}
      .foglab-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,138px),1fr));gap:10px}
      .foglab-stats .prime-workspace-item{min-width:0;min-height:76px;padding:13px;border-color:rgba(255,177,59,.2);background:linear-gradient(145deg,rgba(20,14,7,.76),rgba(8,7,5,.94));border-radius:10px}
      .foglab-stats .prime-workspace-item b{color:#edbd70;font-size:9px;letter-spacing:.08em;overflow-wrap:anywhere}
      .foglab-stats .prime-workspace-item p{margin-top:7px;color:#e8dcc7;font:600 16px/1.3 Segoe UI,Arial,sans-serif;overflow-wrap:anywhere}.foglab-stats .prime-workspace-item:last-child p{font-size:10px;line-height:1.45}
      .foglab-quick-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:9px;margin-top:4px}
      .foglab-quick-grid button{box-sizing:border-box;min-width:0;min-height:48px;width:100%;margin:0;padding:11px 13px!important;border:1px solid rgba(255,177,59,.24)!important;border-radius:9px!important;background:linear-gradient(135deg,rgba(20,14,7,.7),rgba(5,5,5,.96))!important;color:#e8c58d!important;text-align:left!important;font:600 10px/1.35 ui-monospace,Consolas,monospace!important;letter-spacing:.035em;white-space:normal;overflow-wrap:anywhere;transition:transform .16s ease,border-color .16s ease,background .16s ease}
      .foglab-quick-grid button:hover{transform:translateY(-1px);border-color:rgba(255,177,59,.55)!important;background:linear-gradient(135deg,rgba(45,28,8,.78),rgba(5,5,5,.96))!important}
      .foglab-form-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:13px}
      .foglab-form-grid>.prime-workspace-box{grid-column:span 6;align-self:start}
      .foglab-workspace .prime-workspace-field{display:block;min-width:0;margin:9px 0;color:#cbbda7;font:9px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.085em}
      .foglab-workspace .prime-workspace-input{box-sizing:border-box;display:block;width:100%;max-width:100%;min-width:0;min-height:40px;margin:6px 0 3px;padding:10px 11px;border:1px solid rgba(255,177,59,.22);border-radius:7px;background:#050505;color:#e8dcc7;font:12px Segoe UI,Arial,sans-serif;outline:none}
      .foglab-workspace .prime-workspace-input:focus{border-color:rgba(255,177,59,.68);box-shadow:0 0 0 3px rgba(255,177,59,.12)}
      .foglab-workspace .prime-workspace-area{min-height:94px;resize:vertical;line-height:1.55}
      .foglab-workspace .prime-workspace-box button{max-width:100%;white-space:normal;overflow-wrap:anywhere}
      .foglab-filterbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(150px,.32fr);gap:9px;margin:0 0 12px}
      .foglab-filterbar .prime-workspace-input{margin:0}
      .foglab-task-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .foglab-task-lane{min-width:0;padding:11px;border:1px solid rgba(255,177,59,.16);border-radius:10px;background:rgba(5,5,5,.72)}
      .foglab-task-lane h5{margin:0 0 9px;color:#edbd70;font:600 9px ui-monospace,Consolas,monospace;letter-spacing:.13em}
      .foglab-task-lane .prime-workspace-item{margin:0 0 8px;padding:10px;border-color:rgba(255,177,59,.14);background:rgba(12,10,7,.9)}
      .foglab-task-lane .prime-workspace-item b{color:#e8dcc7;font-size:10px}
      .foglab-task-lane .prime-workspace-item p{font-size:10px}
      .foglab-task-lane .prime-workspace-actions{gap:5px}
      .foglab-task-lane .prime-workspace-actions button{min-width:0;padding:6px 8px;font-size:9px}
      .foglab-maintenance-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:9px}
      .foglab-record-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;color:#bca98b;font:9px ui-monospace,Consolas,monospace}
      .foglab-record-meta span{padding:4px 7px;border:1px solid rgba(255,177,59,.14);border-radius:999px;background:rgba(5,5,5,.75)}
      .foglab-diagnostics{border-style:dashed!important;background:rgba(5,5,5,.8)!important}
      .foglab-department-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:10px}
      .foglab-department-card{display:flex;flex-direction:column;gap:8px;min-height:145px;border-color:rgba(255,177,59,.24)!important;background:linear-gradient(145deg,rgba(20,14,7,.76),rgba(5,5,5,.94))!important}
      .foglab-department-card b{color:#edbd70;font:600 10px ui-monospace,Consolas,monospace;letter-spacing:.1em}
      .foglab-department-card p{flex:1;color:#cbbda7;font:11px/1.55 Segoe UI,Arial,sans-serif}
      .foglab-department-card button{align-self:flex-start}
      .foglab-department-actions{margin-top:5px}
      @media(max-width:1050px){.foglab-stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
      @media(max-width:760px){.foglab-form-grid>.prime-workspace-box{grid-column:span 12}.foglab-task-board{grid-template-columns:1fr}.foglab-filterbar{grid-template-columns:1fr}.prime-workspace-panel.foglab-panel{padding:12px}}
      /* FOG LAB 5.29.9 · JARVIS AMBER / PURE BLACK / SQUARE GEOMETRY */
      #fogLabModal .fog-lab-shell{border:1px solid rgba(255,177,59,.42)!important;border-radius:0!important;background:#050505!important;box-shadow:0 0 42px rgba(0,0,0,.65)!important;color:#eee0c8!important}
      #fogLabModal .fog-lab-shell .prime-eyebrow,#fogLabModal .fog-lab-shell .prime-title{color:#f3c477!important}
      #fogLabModal .fog-lab-shell .prime-subtitle,#fogLabModal .fog-lab-shell .prime-foot{color:#bba47f!important;border-color:rgba(255,177,59,.22)!important}
      #fogLabModal .fog-lab-shell button,#fogLabModal .fog-lab-shell .subbtn{border:1px solid rgba(255,177,59,.38)!important;border-radius:0!important;background:#0a0907!important;color:#f0c27b!important;box-shadow:none!important}
      #fogLabModal .fog-lab-shell button:hover{border-color:#ffc66e!important;background:#17110a!important;color:#ffe4b6!important}
      #fogLabModal .prime-workspace-panel.foglab-panel,#fogLabModal .prime-workspace-panel.foglab-panel *{border-radius:0!important}
      #fogLabModal .prime-workspace-panel.foglab-panel{border:1px solid rgba(255,177,59,.32)!important;background:#050505!important;box-shadow:none!important;color:#e8dcc7!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-workspace{color:#e8dcc7!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-box{border:1px solid rgba(255,177,59,.22)!important;background:#090909!important;box-shadow:none!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-box h4,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-hero h4{color:#edbd70!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-hero{border-color:rgba(255,177,59,.4)!important;background:#080808!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-hero:after{display:none!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-hero .prime-tool-note,#fogLabModal .prime-workspace-panel.foglab-panel .prime-tool-note{color:#bca98b!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-chip{border:1px solid rgba(255,177,59,.28)!important;background:#0a0907!important;color:#e8c58d!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-stats .prime-workspace-item,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-task-lane,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-task-lane .prime-workspace-item{border-color:rgba(255,177,59,.2)!important;background:#090909!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-stats .prime-workspace-item b,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-task-lane h5,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-department-card b{color:#e7bc78!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-stats .prime-workspace-item p,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-task-lane .prime-workspace-item b,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-department-card p{color:#ded0b8!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-quick-grid button,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-workspace button,#fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-box button{border:1px solid rgba(255,177,59,.3)!important;border-radius:0!important;background:#0a0907!important;color:#edc27f!important;box-shadow:none!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-field{color:#d8b77d!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-input{border:1px solid rgba(255,177,59,.28)!important;border-radius:0!important;background:#050505!important;color:#f0e2ca!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-input:focus{border-color:#ffc36f!important;box-shadow:0 0 0 2px rgba(255,177,59,.12)!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-record-meta,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-record-meta span{color:#d1b27e!important;border-color:rgba(255,177,59,.2)!important;background:#090806!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-notice{border-left:2px solid #dca45f!important;background:#100d08!important;color:#edc27f!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-notice.error{border-color:#dca45f!important;background:#100d08!important;color:#edc27f!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-source{border-color:rgba(255,177,59,.35)!important;background:#030303!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-stage{border:1px solid rgba(255,177,59,.38)!important;border-radius:0!important;background:#030303!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-stage:before{background:repeating-linear-gradient(0deg,rgba(255,177,59,.035) 0,rgba(255,177,59,.035) 1px,transparent 1px,transparent 5px)!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-overlay{border-color:rgba(255,177,59,.3)!important;border-radius:0!important;background:rgba(5,5,5,.9)!important;color:#f0c47b!important;text-shadow:none!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-metrics,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-parts .prime-workspace-item{border-color:rgba(255,177,59,.25)!important;background:#0a0907!important;color:#e8c58d!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-parts .prime-workspace-item b,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-parts .prime-tool-note,#fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-intro .prime-tool-note{color:#d8b77d!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-part-label{border-color:rgba(255,177,59,.58)!important;border-radius:0!important;background:rgba(5,5,5,.92)!important;color:#f2d5a5!important;box-shadow:none!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-part-label[data-selected="true"]{border-color:#ffc36f!important;color:#ffe0ad!important;background:#171008!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-selected{border-color:rgba(255,177,59,.3)!important;border-radius:0!important;background:#0c0a07!important;color:#e8d4b5!important}
      .fog-circuit-layout{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(265px,.72fr);gap:12px;align-items:start}
      .fog-circuit-work,.fog-circuit-side{min-width:0}.fog-circuit-toolbar{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:8px 0}
      .fog-circuit-toolbar select{max-width:210px;flex:1 1 155px}.fog-circuit-toolbar .subbtn{min-width:0;flex:0 1 auto;white-space:normal}
      .fog-circuit-status{margin:8px 0;padding:9px 10px;border:1px solid rgba(255,177,59,.25);background:#0b0906;color:#e9c27f;font:10px/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
      .fog-circuit-status.ok{border-color:rgba(255,177,59,.5);color:#ffdc9e}.fog-circuit-status.warning,.fog-circuit-status.error{border-color:#dca45f;background:#110d07;color:#ffd18a}
      .fog-circuit-board{max-width:100%;overflow:auto;border:1px solid rgba(255,177,59,.35);background:#050505;overscroll-behavior:contain}
      .fog-circuit-board svg{display:block;width:100%;min-width:720px;height:auto;touch-action:pan-y;user-select:none}
      .fog-circuit-component{cursor:grab;outline:none}.fog-circuit-component:active{cursor:grabbing}.fog-circuit-component.selected rect{stroke:#ffe0a6!important}
      .fog-circuit-terminal{cursor:crosshair;stroke:#050505}.fog-circuit-terminal:hover{fill:#fff0c8}.fog-circuit-wire{cursor:pointer;pointer-events:stroke}
      .fog-circuit-properties{display:grid;gap:6px;min-width:0}.fog-circuit-selected-title{color:#efc57f;font:11px ui-monospace,Consolas,monospace}
      .fog-circuit-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}
      .fog-circuit-metric{min-width:0;padding:9px;border:1px solid rgba(255,177,59,.2);background:#090806}
      .fog-circuit-metric span{display:block;color:#bba27a;font:8px ui-monospace,Consolas,monospace;letter-spacing:.08em}.fog-circuit-metric b{display:block;margin-top:6px;color:#f0c780;font:600 14px ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
      .fog-circuit-table-wrap{max-width:100%;overflow:auto;border:1px solid rgba(255,177,59,.2)}.fog-circuit-table{min-width:510px}.fog-circuit-table th{color:#eac17c}.fog-circuit-warnings{padding-left:18px;color:#ecc887;font:10px/1.5 ui-monospace,Consolas,monospace}
      .fog-circuit-archive-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}.fog-circuit-archive-row .prime-workspace-input{margin:0}
      @media(max-width:900px){.fog-circuit-layout{grid-template-columns:1fr}.fog-circuit-board svg{min-width:680px}}
      @media(max-width:560px){.fog-circuit-toolbar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.fog-circuit-toolbar>*{min-width:0;width:100%;max-width:none}.fog-circuit-toolbar select{grid-column:1/-1}.fog-circuit-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.fog-circuit-archive-row{grid-template-columns:1fr}.fog-circuit-board svg{min-width:660px}.fog-circuit-side{padding:10px}}
      @media(prefers-reduced-motion:reduce){.fog-circuit-component,.fog-circuit-wire{transition:none!important}}
      /* Amber-only FOG LAB skin: scope is deliberately limited to the independent FOG LAB window. */
      #fogLabModal .fog-lab-shell,#fogLabModal .fog-lab-shell *{border-radius:0!important}
      #fogLabModal .foglab-workspace,#fogLabModal .foglab-workspace *{--fog-accent:#ffb13b;--fog-border:rgba(255,177,59,.28)}
      #fogLabModal .foglab-workspace .foglab-department-card,#fogLabModal .foglab-workspace .foglab-task-lane,#fogLabModal .foglab-workspace .foglab-stats .prime-workspace-item,#fogLabModal .foglab-workspace .foglab-maintenance-list .prime-workspace-item{border:1px solid rgba(255,177,59,.24)!important;background:#080807!important;color:#e8dcc7!important;box-shadow:none!important}
      #fogLabModal .foglab-workspace .foglab-department-card b,#fogLabModal .foglab-workspace .foglab-task-lane h5,#fogLabModal .foglab-workspace .foglab-stats b,#fogLabModal .foglab-workspace .foglab-record-meta strong{color:#edbd70!important}
      #fogLabModal .foglab-workspace .foglab-department-card p,#fogLabModal .foglab-workspace .foglab-task-lane p,#fogLabModal .foglab-workspace .foglab-stats p{color:#cbbda7!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-item,#fogLabModal .prime-workspace-panel.foglab-panel .prime-tool-output,#fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-preview,#fogLabModal .prime-workspace-panel.foglab-panel .prime-data-scroll{border:1px solid rgba(255,177,59,.22)!important;border-radius:0!important;background:#050505!important;color:#e9dfcc!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-item b,#fogLabModal .prime-workspace-panel.foglab-panel .prime-data-table th,#fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-box h4{color:#edbd70!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-data-table td{color:#d8cbb5!important;border-color:rgba(255,177,59,.16)!important}
      #fogLabModal .prime-workspace-panel.foglab-panel a,#fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-link{color:#f0c27b!important}
      #fogLabModal .prime-workspace-panel.foglab-panel input[type=range]{accent-color:#dca45f!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .online,#fogLabModal .prime-workspace-panel.foglab-panel .ready,#fogLabModal .prime-workspace-panel.foglab-panel .success,#fogLabModal .prime-workspace-panel.foglab-panel .status-ok,#fogLabModal .prime-workspace-panel.foglab-panel [data-state=online]{color:#e9bd73!important;border-color:rgba(255,177,59,.35)!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .green,#fogLabModal .prime-workspace-panel.foglab-panel [class*=green]{color:#e9bd73!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-notice,#fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-notice.error{border-left-color:#dca45f!important;color:#edc27f!important;background:#100d08!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-stage canvas{background:#030303!important}
      #fogLabModal .prime-workspace-panel.foglab-panel .foglab-xray-source input[type=file]::file-selector-button{border:1px solid rgba(255,177,59,.4);border-radius:0;background:#100d08;color:#f0c27b}
      #fogLabModal .prime-workspace-panel.foglab-panel .prime-workspace-box button:focus-visible,#fogLabModal .prime-workspace-panel.foglab-panel button:focus-visible{outline:2px solid #ffc66e!important;outline-offset:2px}
      /* Final theme guard: no green accent can leak from older FOG LAB widgets. */
      #fogLabModal .fog-lab-shell .foglab-workspace{background:#030303!important;color:#e8dcc7!important;accent-color:#dca45f!important}
      #fogLabModal .fog-lab-shell .foglab-workspace [class*="foglab-"]{border:1px solid rgba(255,177,59,.28)!important;border-radius:0!important;background:#050505!important;box-shadow:none!important}
      #fogLabModal .fog-lab-shell .foglab-workspace .foglab-hero,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-panel,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-task-lane,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-department-card,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-diagnostics{background:#070707!important;box-shadow:none!important}
      #fogLabModal .fog-lab-shell .foglab-workspace .foglab-hero h1,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-hero h2,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-hero h3,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-hero h4,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-department-card b,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-task-lane h5,#fogLabModal .fog-lab-shell .foglab-workspace .foglab-stats b,#fogLabModal .fog-lab-shell .foglab-workspace [class*="green"]{color:#edbd70!important}
      #fogLabModal .fog-lab-shell .foglab-workspace p,#fogLabModal .fog-lab-shell .foglab-workspace small,#fogLabModal .fog-lab-shell .foglab-workspace li,#fogLabModal .fog-lab-shell .foglab-workspace .prime-tool-note{color:#cbbda7!important}
      #fogLabModal .fog-lab-shell .foglab-workspace input,#fogLabModal .fog-lab-shell .foglab-workspace select,#fogLabModal .fog-lab-shell .foglab-workspace textarea{border:1px solid rgba(255,177,59,.3)!important;border-radius:0!important;background:#050505!important;color:#f0e2ca!important;accent-color:#dca45f!important}
      #fogLabModal .fog-lab-shell .foglab-workspace button{border:1px solid rgba(255,177,59,.34)!important;border-radius:0!important;background:#0a0907!important;color:#edc27f!important;box-shadow:none!important}
      #fogLabModal .fog-lab-shell .foglab-workspace button:hover{border-color:#ffc66e!important;background:#171008!important;color:#ffe4b6!important}
      @media(max-width:480px){.foglab-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.foglab-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.foglab-quick-grid button{min-height:54px;padding:9px!important;font-size:9px!important}.foglab-hero:after{right:-135px}.foglab-workspace .prime-workspace-box{padding:12px}}
    `;
      document.head.append(style); state.panel = panel;
    }
    if (panel.parentElement !== host) host.append(panel);
    return panel;
  }
  function beginPanel(id) {
    if (!MODULES[id]) throw new Error('Modulo PRIME non riconosciuto.');
    state.workflowSuggest = null; state.briefingGenerate = null; state.schematik = null;
    if (state.hardware?.stop) { try { void state.hardware.stop(); } catch {} state.hardware = null; }
    if (state.cad?.dispose) { try { state.cad.dispose(); } catch {} state.cad = null; }
    if (state.morsechat?.dispose) { try { state.morsechat.dispose(); } catch {} state.morsechat = null; }
    if (state.exploded?.dispose) { try { state.exploded.dispose(); } catch {} state.exploded = null; }
    for (const key of ['scanner','qr','imageLab','pdfLab']) { try { state[key]?.dispose?.(); } catch {} state[key] = null; }
    state.microLab = null; state.research = null; state.circuits = null; state.circuitBuilder = null;
    const panel = addPanel(); panel.classList.toggle('foglab-panel', state.surface === 'foglab'); panel.replaceChildren(); panel.hidden = false; state.active = id;
    const head = el('header', { class: 'prime-workspace-head' });
    const title = el('div'); title.append(el('h3', {}, MODULES[id][0]), el('p', {}, MODULES[id][1]));
    head.append(title, button('CHIUDI MODULO', () => { if(state.active==='fog-desktop-pilot'){try{void window.JarvisComputerPilot?.stop?.('Modulo Computer Pilot chiuso');}catch{}} if (state.hardware?.stop) { try { void state.hardware.stop(); } catch {} state.hardware = null; } state.workflowSuggest = null; state.briefingGenerate = null; state.schematik = null; if (state.cad?.dispose) { try { state.cad.dispose(); } catch {} state.cad = null; } if (state.morsechat?.dispose) { try { state.morsechat.dispose(); } catch {} state.morsechat = null; } if (state.exploded?.dispose) { try { state.exploded.dispose(); } catch {} state.exploded = null; } for (const key of ['scanner','qr','imageLab','pdfLab']) { try { state[key]?.dispose?.(); } catch {} state[key] = null; } panel.hidden = true; state.active = ''; state.microLab = null; state.research = null; state.circuits = null; state.circuitBuilder = null; })); panel.append(head);
    const noticeBox = el('div', { id: 'primeWorkspaceNotice', class: 'prime-workspace-notice', hidden: true }); panel.append(noticeBox);
    const body = el('div', { id: 'primeWorkspaceBody', class: state.surface === 'foglab' ? 'foglab-workspace' : '' }); panel.append(body);
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); return body;
  }
  function box(parent, title) { const b = el('section', { class: 'prime-workspace-box' }); b.append(el('h4', {}, title)); parent.append(b); return b; }
  function itemList(parent, items, onDelete) {
    const listNode = el('div', { class: 'prime-workspace-list' });
    for (const item of items) {
      const row = el('article', { class: 'prime-workspace-item' });
      row.append(el('b', {}, item.title || item.kind.toUpperCase()));
      if (item.kind === 'vault') row.append(el('p', {}, 'Elemento cifrato · il contenuto non viene mostrato dal server.'));
      else row.append(el('p', {}, String(item.content || '').slice(0, 1400)));
      const actions = el('div', { class: 'prime-workspace-actions' });
      actions.append(button('ELIMINA', () => onDelete(item.id))); row.append(actions); listNode.append(row);
    }
    parent.append(listNode);
  }
  async function generatePlan(goal) {
    let output = '';
    let providerUsed = '';
    try {
      const profiles = JSON.parse(localStorage.getItem(AI_PROFILES_KEY) || '{}');
      const activeId = localStorage.getItem(AI_ACTIVE_KEY) || 'aihorde';
      const config = profiles?.[activeId] || {};
      if (config.api_key && config.model) {
        const response = await fetch('/api/ai/chat', {
          method: 'POST', credentials: 'same-origin', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ provider: activeId, model: config.model, api_key: config.api_key, base_url: config.base_url || '', max_tokens: 800, temperature: 0.2, stream: false,
            messages: [
              { role: 'system', content: 'Sei l’orchestratore operativo di JARVIS PRIME. Trasforma l’obiettivo in un piano concreto di 4-8 passaggi, numerati, brevi e verificabili. Non dichiarare eseguite azioni che non hai compiuto. Non proporre comandi shell, cancellazioni o pubblicazioni automatiche. Rispondi in italiano.' },
              { role: 'user', content: 'Prepara un piano per: ' + goal }
            ] })
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.content) { output = String(data.content); providerUsed = String(data.provider || activeId); }
      }
    } catch (error) { console.warn('JARVIS PRIME planner:', error); }
    if (!output) output = `Piano operativo preliminare (senza generazione AI):\n1. Chiarire requisiti e risultato atteso.\n2. Identificare i file, strumenti e autorizzazioni necessari.\n3. Suddividere il lavoro in attività verificabili.\n4. Realizzare una prima versione controllata.\n5. Eseguire test e correggere gli errori.\n6. Preparare un riepilogo e richiedere approvazione prima di operazioni esterne.`;
    const lines = output.split(/\r?\n/).map(line => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(line => line.length > 3 && !/^```/.test(line)).slice(0, 16);
    const steps = (lines.length ? lines : ['Analizzare i requisiti', 'Preparare le risorse', 'Eseguire il lavoro', 'Verificare il risultato']).map((title, index) => ({ id: 'step-' + (index + 1), title: title.slice(0, 180), done: false, note: '' }));
    const item = await save({ kind: 'task', title: goal.slice(0, 160), content: output.slice(0, 100000), meta: { steps, provider: providerUsed || 'template', state: 'planned' } });
    return item;
  }
  async function renderOrchestrator(body) {
    const form = box(body, 'NUOVA MISSIONE');
    const goal = addField(form, 'OBIETTIVO', nodeArea('Descrivi cosa vuoi ottenere…'));
    form.append(button('GENERA PIANO E SALVA', async () => {
      if (goal.value.trim().length < 8) throw new Error('Descrivi un obiettivo di almeno 8 caratteri.');
      await list('task'); // verify owner session and D1 before spending an AI request
      notice('Pianificazione in corso…'); const item = await generatePlan(goal.value.trim());
      notice(item.meta.provider === 'template' ? 'Piano preliminare salvato. Nessun provider AI configurato: il piano usa un modello operativo base.' : 'Piano generato con ' + item.meta.provider + ' e salvato nella memoria PRIME.');
      await open('agent-orchestrator');
    }));
    const existing = box(body, 'MISSIONI SALVATE');
    const items = await list('task'); itemList(existing, items, async id => { await remove(id); await open('agent-orchestrator'); notice('Missione eliminata.'); });
    for (const item of items.slice(0, 8)) {
      const stepsBox = box(existing, 'PASSAGGI · ' + item.title);
      const container = el('div');
      const steps = item.meta?.steps || [];
      steps.forEach((step, index) => {
        const label = el('label', { class: 'prime-workspace-step' });
        const check = el('input', { type: 'checkbox', checked: step.done === true });
        check.addEventListener('change', async () => {
          steps[index].done = check.checked;
          await save({ ...item, meta: { ...item.meta, steps } });
          notice('Stato del passaggio aggiornato.');
        });
        label.append(check, el('span', {}, step.title)); container.append(label);
      });
      stepsBox.append(container);
    }
  }
  async function renderMemory(body, kind = 'memory') {
    const form = box(body, kind === 'memory' ? 'NUOVA MEMORIA' : 'NUOVA NOTA / DOCUMENTO');
    const title = addField(form, 'TITOLO', nodeInput('Titolo'));
    const content = addField(form, 'CONTENUTO', nodeArea(kind === 'memory' ? 'Informazione da ricordare…' : 'Testo o contenuto del documento…'));
    let fileInput = null;
    if (kind === 'knowledge') {
      fileInput = addField(form, 'IMPORTA FILE TESTUALE (TXT, MD, JSON, CSV, SVG, HTML)', el('input', { type: 'file', accept: '.txt,.md,.json,.csv,.svg,.html,.xml,.yaml,.yml,text/plain,application/json,image/svg+xml,text/html', class: 'prime-workspace-input' }));
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0]; if (!file) return;
        if (file.size > 200000) { notice('File oltre 200 KB: riduci il documento prima di importarlo.', true); fileInput.value = ''; return; }
        content.value = await file.text(); if (!title.value.trim()) title.value = file.name;
        notice('Testo importato nel modulo. Premi SALVA per archiviarlo.');
      });
    }
    form.append(button('SALVA NELL’ARCHIVIO PRIVATO', async () => {
      const saved = await save({ kind, title: title.value.trim(), content: content.value.trim(), meta: { source: 'JARVIS PRIME' } });
      title.value = ''; content.value = ''; notice('Salvato su Cloudflare D1 nell’archivio proprietario.'); await open(kind);
    }));
    const searchBox = box(body, 'CERCA NELL’ARCHIVIO');
    const pendingQuery = kind === 'memory' ? state.pendingMemoryQuery : state.pendingKnowledgeQuery;
    const query = addField(searchBox, 'RICERCA', nodeInput('Parola o frase da cercare', pendingQuery || ''));
    if (kind === 'memory') state.pendingMemoryQuery = ''; else state.pendingKnowledgeQuery = '';
    const results = el('div'); searchBox.append(results);
    const doSearch = async () => { const items = await list(kind, query.value.trim()); results.replaceChildren(); itemList(results, items, async id => { await remove(id); await doSearch(); notice('Elemento eliminato.'); }); };
    searchBox.append(button('CERCA', doSearch)); await doSearch();
  }
  async function executeRadarSearch(searchText, results) {
    const searchQuery = String(searchText || '').trim();
    if (searchQuery.length < 3) throw new Error('Inserisci un argomento più specifico.');
    results.replaceChildren(el('p', {}, 'Ricerca in corso…'));
    const response = await fetch('/api/research', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ query: searchQuery, limit: 5 }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || data.message || 'Ricerca non riuscita.');
    results.replaceChildren();
    for (const result of data.results || []) {
      const row = el('article', { class: 'prime-workspace-item' }); row.append(el('b', {}, result.title), el('p', {}, result.snippet || ''));
      try {
        const sourceUrl = new URL(String(result.url || ''), location.origin);
        if (sourceUrl.protocol === 'https:' || sourceUrl.protocol === 'http:') {
          const link = el('a', { href: sourceUrl.href, target: '_blank', rel: 'noopener noreferrer' }, 'APRI FONTE'); row.append(link);
        }
      } catch { /* malformed result URL: show source text without a link */ }
      results.append(row);
    }
    notice((data.results || []).length + ' risultati recuperati per “' + searchQuery + '”. Verifica le fonti prima di usare le informazioni.');
    return data.results || [];
  }
  async function renderRadar(body) {
    const form = box(body, 'RICERCA WEB SU COMANDO');
    const pending = state.pendingRadarQuery;
    const query = addField(form, 'ARGOMENTO', nodeInput('Cosa devo cercare?', pending || ''));
    state.pendingRadarQuery = '';
    const results = el('div', { class: 'prime-workspace-list' }); form.append(results);
    form.append(button('AVVIA RICERCA', () => executeRadarSearch(query.value, results)));
    if (pending) await executeRadarSearch(pending, results);
  }

  const MICRO_LOCAL_KEY = 'foglabs.microLab.projects.v1';
  const MICRO_ACTIVE_PROJECT_KEY = 'foglabs.microLab.activeProject.v1';
  const MICRO_TEXT_EXTENSIONS = new Set(['.ino','.cpp','.c','.h','.hpp','.cc','.cxx','.s','.asm','.yaml','.yml','.json','.md','.txt','.ini','.xml','.toml','.cmake']);
  const MICRO_SPECIAL_FILES = new Set(['cmakelists.txt','sdkconfig.defaults','platformio.ini','partitions.csv','idf_component.yml','sketch.yaml']);
  function microSafeFileName(value) {
    const name=String(value||'').trim().replace(/\\/g,'/');
    if(!name||name.length>120||name.startsWith('/')||name.split('/').some(part=>!part||part==='.'||part==='..'||part.startsWith('.')))return false;
    const base=name.split('/').pop().toLowerCase();
    const dot=base.lastIndexOf('.');
    return MICRO_SPECIAL_FILES.has(base)||(dot>=0&&MICRO_TEXT_EXTENSIONS.has(base.slice(dot)));
  }
  function microBoardLabel(id) {
    return ({'esp32s3':'ESP32-S3 / LilyGO T-Embed','uno':'Arduino Uno','mega':'Arduino Mega 2560','pico':'Raspberry Pi Pico / RP2040','mbot':'Makeblock mCore / mBot'})[id]||'Scheda non selezionata';
  }
  function microStarterSketch(board='esp32s3') {
    const boardName=microBoardLabel(board);
    return `// FOG LAB · FOG MICRO LAB
// Scheda selezionata: ${boardName}
// Sketch iniziale: comunicazione seriale di prova.
// Verifica pinout, alimentazione e librerie della tua revisione hardware prima del collegamento.

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println(\"FOGLABS MICRO LAB READY\");
}

void loop() {
  Serial.println(\"Heartbeat\");
  delay(1000);
}
`;
  }
  function readMicroLocal(){try{const data=JSON.parse(localStorage.getItem(MICRO_LOCAL_KEY)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
  function writeMicroLocal(items){try{localStorage.setItem(MICRO_LOCAL_KEY,JSON.stringify(items.slice(-60)));return true;}catch{return false;}}
  function normalizeMicroProject(item){
    let raw;try{raw=typeof item?.content==='string'?JSON.parse(item.content):item?.content;}catch{return null;}
    if(!raw||!Array.isArray(raw.files))return null;
    const files=raw.files.filter(file=>microSafeFileName(file?.name)&&typeof file.content==='string').slice(0,40).map(file=>({name:String(file.name),content:String(file.content).slice(0,60000)}));
    if(!files.length)return null;
    return {id:String(item.id||raw.id||''),title:String(item.title||raw.title||'Progetto firmware').slice(0,120),board:String(raw.board||'esp32s3'),framework:String(raw.framework||item.meta?.framework||'arduino'),files,mainFile:String(raw.mainFile||files.find(file=>file.name.endsWith('.ino'))?.name||files.find(file=>/\bmain\.(?:cpp|c)$/i.test(file.name))?.name||files[0].name),createdAt:item.createdAt||raw.createdAt||new Date().toISOString(),updatedAt:item.updatedAt||raw.updatedAt||new Date().toISOString(),storage:item.storage||'D1'};
  }
  async function listMicroProjects(){
    try{const cloud=(await list('knowledge')).filter(item=>item.meta?.module==='fog-micro-lab').map(normalizeMicroProject).filter(Boolean);const local=readMicroLocal();const merged=new Map();for(const item of [...local,...cloud])merged.set(item.id,item);return [...merged.values()].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));}
    catch{return readMicroLocal().map(normalizeMicroProject).filter(Boolean);}
  }
  async function requestWorkspaceAI(system,user,maxTokens=900){
    const profiles=JSON.parse(localStorage.getItem(AI_PROFILES_KEY)||'{}');
    const activeId=String(localStorage.getItem(AI_ACTIVE_KEY)||'aihorde');
    const config=profiles?.[activeId]||{};
    if(!config.model||!config.api_key)throw new Error('Provider AI non configurato nello slot attivo. Apri CONNESSIONE AI e salva modello e credenziale prima di generare codice o sintesi.');
    const response=await fetch('/api/ai/chat',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({provider:activeId,model:config.model,api_key:config.api_key,base_url:config.base_url||'',messages:[{role:'system',content:system},{role:'user',content:user}],max_tokens:Math.max(128,Math.min(1400,Number(maxTokens)||900)),temperature:0.2,stream:false})});
    const data=await response.json().catch(()=>({}));if(!response.ok||!data.content)throw new Error(data.error||data.message||'Il provider AI non ha restituito una risposta utilizzabile.');
    return {content:String(data.content),provider:String(data.provider||activeId),model:String(data.model||config.model)};
  }
  function cleanGeneratedCode(text){
    const value=String(text||'').trim();
    const fenced=value.match(/```(?:ino|arduino|cpp|c\+\+|c)?\s*\n([\s\S]*?)\n```/i);
    return (fenced?fenced[1]:value).replace(/^\uFEFF/,'').trim();
  }
  function microPreflight(project){
    const problems=[],warnings=[],files=project.files||[];
    const framework=String(project.framework||'arduino');
    const main=files.find(file=>file.name===project.mainFile)||files.find(file=>file.name.endsWith('.ino'))||files.find(file=>/\bmain\.(?:cpp|c)$/i.test(file.name));
    if(!main)problems.push(framework==='esp-idf'?'File main.c/main.cpp non trovato.':'Nessun file .ino principale selezionato.');
    else if(framework==='esp-idf'){
      if(!/\bapp_main\s*\(/.test(main.content))problems.push('app_main() non trovato nel punto d’ingresso ESP-IDF.');
      if(!files.some(file=>/CMakeLists\.txt$/i.test(file.name)))warnings.push('CMakeLists.txt assente: completa la struttura del progetto ESP-IDF prima della compilazione.');
    }else{
      if(!main.name.endsWith('.ino'))problems.push('Per Arduino C++ il file principale deve essere .ino.');
      if(!/\bvoid\s+setup\s*\(/.test(main.content))problems.push('setup() non trovato nello sketch principale.');
      if(!/\bvoid\s+loop\s*\(/.test(main.content))problems.push('loop() non trovato nello sketch principale.');
    }
    for(const file of files){
      const code=file.content;
      if(!microSafeFileName(file.name))problems.push('Nome file non consentito: '+file.name);
      if((code.match(/{/g)||[]).length!==(code.match(/}/g)||[]).length)problems.push(file.name+': parentesi graffe non bilanciate.');
      if((code.match(/\(/g)||[]).length!==(code.match(/\)/g)||[]).length)warnings.push(file.name+': controlla il bilanciamento delle parentesi tonde.');
      if(/\b(?:TODO|FIXME)\b/.test(code))warnings.push(file.name+': contiene TODO/FIXME.');
    }
    if(!files.some(file=>file.name==='README.md'))warnings.push('README.md assente: aggiungi descrizione e collegamenti del progetto.');
    return {ok:problems.length===0,problems,warnings,summary:problems.length?'PRE-CHECK NON SUPERATO':'PRE-CHECK SUPERATO · nessun errore strutturale rilevato'};
  }
  async function renderMicroLab(body){
    const intro=box(body,'FOG MICRO LAB · EMBEDDED DEVELOPMENT');intro.append(el('p',{class:'prime-tool-note'},'Editor multi-file per firmware Arduino, ESP32-S3, T-Embed, mCore e RP2040. I progetti vengono salvati nel workspace D1, con ripiego locale. Il controllo statico non sostituisce una compilazione con il toolchain ufficiale.'));
    const layout=el('div',{class:'fog-micro-layout'});body.append(layout);
    const left=box(layout,'01 / PROGETTO E BOARD');
    const projectName=addField(left,'NOME PROGETTO',nodeInput('FogLabs_Controller'));
    const board=el('select',{class:'prime-workspace-input'});for(const [id,label] of [['esp32s3','ESP32-S3 / LilyGO T-Embed'],['uno','Arduino Uno'],['mega','Arduino Mega 2560'],['pico','Raspberry Pi Pico / RP2040'],['mbot','Makeblock mCore / mBot']])board.append(el('option',{value:id},label));left.append(el('label',{class:'prime-workspace-field'}),board);left.lastChild.insertBefore(el('span',{},'SCHEDA TARGET'),board);
    const framework=el('select',{class:'prime-workspace-input'});framework.append(el('option',{value:'arduino'},'Arduino C++ / setup() + loop()'),el('option',{value:'esp-idf'},'ESP-IDF native C/C++ / app_main()'));addField(left,'FRAMEWORK',framework);
    const savedList=el('select',{class:'prime-workspace-input'});savedList.append(el('option',{value:''},'Seleziona un progetto salvato…'));addField(left,'PROGETTI ARCHIVIATI',savedList);
    function createProject(name=projectName.value.trim()||'Nuovo progetto',targetBoard=board.value,targetFramework=framework.value){
      const stamp=new Date().toISOString();
      project={id:'micro-'+(crypto.randomUUID?.()||Date.now()),title:String(name||'Nuovo progetto').slice(0,120),board:targetBoard,framework:targetFramework||'arduino',mainFile:'src/main.ino',files:[{name:'src/main.ino',content:microStarterSketch(targetBoard)},{name:'README.md',content:'# '+String(name||'Nuovo progetto')+'\n\nProgetto FOG MICRO LAB.\nScheda: '+microBoardLabel(targetBoard)+'\nFramework: '+(targetFramework||'arduino')+'\n'}],createdAt:stamp,updatedAt:stamp};
      projectName.value=project.title;board.value=targetBoard;selectFile(project.mainFile);void refreshProjectList();notice('Sketch creato. Puoi dettare le modifiche, generare codice, controllare e salvare.');return project;
    }
    const newProject=button('NUOVO SKETCH .INO',()=>createProject());left.append(newProject);
    const fileName=addField(left,'NUOVO FILE (es. src/sensors.cpp)',nodeInput('src/sensors.cpp'));
    left.append(button('AGGIUNGI FILE',()=>{const name=fileName.value.trim();if(!microSafeFileName(name))throw new Error('Estensione non supportata. Usa .ino, .cpp, .h, .c, .hpp, .yaml, .json, .ini, .md o CMakeLists.txt.');if(!project)throw new Error('Crea o carica prima un progetto.');if(project.files.some(file=>file.name===name))throw new Error('Il file esiste già nel progetto.');project.files.push({name,content:''});project.updatedAt=new Date().toISOString();fileName.value='';selectFile(name);notice('File aggiunto al progetto.');}));
    const right=box(layout,'02 / CODE EDITOR');
    const fileSelect=el('select',{class:'prime-workspace-input'});addField(right,'FILE ATTIVO',fileSelect);
    const editor=nodeArea('Codice sorgente…');editor.classList.add('fog-micro-editor');editor.rows=18;right.append(editor);
    const prompt=addField(right,'ISTRUZIONE PER AETHER AI',nodeArea('Descrivi cosa deve fare il firmware, indicando sensori, pin già verificati e comportamento atteso…'));
    const status=el('p',{class:'prime-tool-note'},'NESSUN PROGETTO CARICATO');right.append(status);
    const output=box(body,'03 / BUILD PREFLIGHT · NON È UNA COMPILAZIONE');
    const report=el('div',{class:'prime-workspace-list'});output.append(report);
    const actions=el('div',{class:'prime-workspace-actions'});right.append(actions);
    let project=null,activeFile='';
    function syncEditor(){if(!project||!activeFile)return;const item=project.files.find(file=>file.name===activeFile);if(item)item.content=editor.value;}
    function selectFile(name){syncEditor();activeFile=name;fileSelect.replaceChildren(...(project?.files||[]).map(file=>el('option',{value:file.name},file.name)));fileSelect.value=name;editor.value=project?.files.find(file=>file.name===name)?.content||'';status.textContent=project?project.title+' · '+microBoardLabel(project.board)+' · '+String(project.framework||'arduino').toUpperCase()+' · '+project.files.length+' FILE':'NESSUN PROGETTO';}
    fileSelect.addEventListener('change',()=>selectFile(fileSelect.value));editor.addEventListener('input',()=>{syncEditor();if(project){project.updatedAt=new Date().toISOString();status.textContent='MODIFICHE NON SALVATE · '+activeFile;}});
    board.addEventListener('change',()=>{if(project){project.board=board.value;project.updatedAt=new Date().toISOString();}});framework.addEventListener('change',()=>{if(project){project.framework=framework.value;project.updatedAt=new Date().toISOString();}});
    async function refreshProjectList(){const projects=await listMicroProjects();savedList.replaceChildren(el('option',{value:''},'Seleziona un progetto salvato…'));for(const item of projects)savedList.append(el('option',{value:item.id},item.title+' · '+microBoardLabel(item.board)));return projects;}
    async function loadProject(id){const item=(await listMicroProjects()).find(row=>row.id===id);if(!item)throw new Error('Progetto non trovato.');project=JSON.parse(JSON.stringify(item));try{localStorage.setItem(MICRO_ACTIVE_PROJECT_KEY,project.id);}catch{}projectName.value=project.title;board.value=project.board;framework.value=project.framework||'arduino';selectFile(project.mainFile||project.files[0].name);notice('Progetto caricato: '+project.title);return project;}
    savedList.addEventListener('change',()=>{if(savedList.value)void loadProject(savedList.value).catch(error=>notice(error.message,true));});
    async function saveProject(){if(!project)throw new Error('Crea o carica prima un progetto.');syncEditor();project.title=projectName.value.trim().slice(0,120)||'Progetto firmware';project.board=board.value;project.framework=framework.value||project.framework||'arduino';project.updatedAt=new Date().toISOString();const serialized=JSON.stringify({...project,files:project.files.map(file=>({name:file.name,content:file.content}))});const item={id:project.id,kind:'knowledge',title:'[FOG MICRO LAB] '+project.title,content:serialized,meta:{module:'fog-micro-lab',board:project.board,framework:project.framework||'arduino',mainFile:project.mainFile,fileCount:project.files.length},createdAt:project.createdAt||project.updatedAt,updatedAt:project.updatedAt};try{await save(item);project.storage='D1';try{localStorage.setItem(MICRO_ACTIVE_PROJECT_KEY,project.id);}catch{}status.textContent='SALVATO SU WORKSPACE D1 · '+project.files.length+' FILE';notice('Progetto firmware salvato su D1.');}catch(error){const local=readMicroLocal().filter(row=>row.id!==project.id);local.push({...item,storage:'LOCAL'});if(!writeMicroLocal(local))throw error;project.storage='LOCAL';try{localStorage.setItem(MICRO_ACTIVE_PROJECT_KEY,project.id);}catch{}status.textContent='SALVATO LOCALMENTE · '+project.files.length+' FILE';notice('D1 non disponibile: progetto salvato nel browser corrente.',true);}await refreshProjectList();return project;}
    async function exportProject(){if(!project)throw new Error('Crea o carica prima un progetto.');syncEditor();const payload={format:'FOGLABS-MICRO-PROJECT',version:1,project:{...project,files:project.files.map(file=>({name:file.name,content:file.content}))},exportedAt:new Date().toISOString()};downloadText((project.title||'fog-micro-project').replace(/[^a-z0-9_-]/gi,'-')+'.fogmicro.json',JSON.stringify(payload,null,2),'application/json');notice('Progetto esportato in JSON con tutti i sorgenti. Non è un firmware compilato.');}
    async function preflight(){if(!project)throw new Error('Crea o carica prima un progetto.');syncEditor();const result=microPreflight(project);report.replaceChildren(el('p',{class:'prime-tool-note'},result.summary));for(const item of result.problems)report.append(el('p',{class:'prime-tool-note'},'ERRORE · '+item));for(const item of result.warnings)report.append(el('p',{class:'prime-tool-note'},'ATTENZIONE · '+item));if(!result.problems.length&&!result.warnings.length)report.append(el('p',{class:'prime-tool-note'},'Nessuna anomalia strutturale rilevata. Serve comunque la compilazione con Arduino CLI/ESP-IDF per verificare librerie e toolchain.'));return result;}
    async function generateCode(description){if(!project)throw new Error('Crea o carica prima un progetto.');const target=project.files.find(file=>file.name===activeFile)||project.files[0];if(!target)throw new Error('Nessun file sorgente selezionato.');const system='Sei un ingegnere embedded. Genera o modifica codice C/C++ per la scheda e il framework indicati. Framework: '+(project.framework||'arduino')+'. Se Arduino, usa setup()/loop(); se ESP-IDF, usa app_main() e API ESP-IDF appropriate. Conserva le funzioni utili del codice esistente, non inventare pinout o periferiche non specificate. Per ESP32-S3/T-Embed ricorda che i GPIO sono a 3,3 V e non tollerano 5 V; non proporre collegamenti alla tensione di rete. Se un pin non è noto, usa una costante configurabile e segnala il controllo necessario. Usa i file di contesto senza riscriverli se non richiesto. Restituisci SOLO il codice completo del file target, senza Markdown e senza dichiarare compilazioni non eseguite.';const related=project.files.filter(file=>file.name!==target.name).slice(0,5).map(file=>'--- '+file.name+' ---\n'+file.content.slice(0,2500)).join('\n\n');const user='Scheda: '+microBoardLabel(project.board)+'\nFramework: '+(project.framework||'arduino')+'\nFile target: '+target.name+'\nRichiesta: '+description+'\nCodice attuale da aggiornare: \n'+target.content.slice(0,10000)+'\n\nALTRI FILE DEL PROGETTO (contesto):\n'+related;const generated=await requestWorkspaceAI(system,user,1300);target.content=cleanGeneratedCode(generated.content);project.updatedAt=new Date().toISOString();editor.value=target.content;status.textContent='CODICE GENERATO DA '+generated.provider+' · NON ANCORA COMPILATO';notice('Codice generato e inserito in '+target.name+'. Esegui BUILD PREFLIGHT e verifica il pinout prima di collegare hardware.');return generated;}
    async function explainCode(){if(!project)throw new Error('Crea o carica prima un progetto.');syncEditor();const target=project.files.find(file=>file.name===activeFile)||project.files[0];if(!target?.content.trim())throw new Error('Il file attivo è vuoto.');const ai=await requestWorkspaceAI('Sei un tutor di sistemi embedded. Spiega in italiano il codice fornito, il flusso di esecuzione, le librerie, gli ingressi/uscite, i rischi di compatibilità e i controlli da fare. Non dichiarare che il codice è stato compilato.','Scheda: '+microBoardLabel(project.board)+'\nFile: '+target.name+'\nCodice:\n'+target.content.slice(0,12000),760);report.replaceChildren(el('pre',{class:'prime-tool-note'},ai.content));notice('Spiegazione del file '+target.name+' pronta.');return ai.content;}
    function addProjectFile(name){if(!project)throw new Error('Crea prima un progetto.');if(!microSafeFileName(name))throw new Error('Nome file non consentito.');if(project.files.some(file=>file.name===name))throw new Error('Il file esiste già.');project.files.push({name,content:''});project.updatedAt=new Date().toISOString();selectFile(name);return name;}
    async function loadProjectByName(query){const rows=await listMicroProjects();const q=normalize(query);const matches=rows.filter(row=>normalize(row.title).includes(q));if(!matches.length)throw new Error('Nessun progetto firmware corrisponde a “'+query+'”.');if(matches.length>1)throw new Error('Ho trovato più progetti: '+matches.slice(0,4).map(row=>row.title).join(', ')+'. Specifica un nome più preciso.');await loadProject(matches[0].id);return project;}
    async function explainProject(){if(!project)throw new Error('Nessun progetto caricato.');return explainCode();}
    actions.append(button('SALVA PROGETTO',saveProject,'subbtn primary'),button('GENERA CODICE CON AI',async()=>{if(!prompt.value.trim())throw new Error('Descrivi la modifica o la funzione firmware.');await generateCode(prompt.value.trim());prompt.value='';}),button('BUILD PREFLIGHT',preflight),button('ESPORTA JSON',exportProject),button('APRI CIRCUITS / SCHEMATIC',()=>open('circuits',{surface:'foglab'})));
    if(state.pendingSchematikImport){
      const pending=state.pendingSchematikImport;state.pendingSchematikImport=null;
      const importedFiles=Array.isArray(pending.files)?pending.files.filter(file=>microSafeFileName(file.name)&&typeof file.content==='string').slice(0,40):[];
      if(!importedFiles.length)throw new Error('L’importazione Schematik non contiene file sorgente validi.');
      const targetFramework=pending.framework==='esp-idf'?'esp-idf':'arduino';
      let mainFile=importedFiles.find(file=>file.name.toLowerCase().endsWith('.ino'))?.name;
      if(!mainFile&&targetFramework==='esp-idf')mainFile=importedFiles.find(file=>/\bmain\.(?:cpp|c)$/i.test(file.name))?.name;
      if(!mainFile){mainFile='src/main.ino';importedFiles.unshift({name:mainFile,content:microStarterSketch(pending.board==='t-embed'?'esp32s3':pending.board||'esp32s3')});}
      if(!importedFiles.some(file=>file.name==='README.md'))importedFiles.push({name:'README.md',content:'# '+String(pending.title||'Schematik import')+'\n\nImportato in FOG MICRO LAB.\nScheda: '+microBoardLabel(pending.board==='t-embed'?'esp32s3':pending.board||'esp32s3')+'\nFramework: '+targetFramework+'\n'});
      const stamp=new Date().toISOString();
      project={id:'micro-'+(crypto.randomUUID?.()||Date.now()),title:String(pending.title||'Schematik import').slice(0,120),board:pending.board==='t-embed'?'esp32s3':pending.board||'esp32s3',framework:targetFramework,mainFile,files:importedFiles.map(file=>({name:file.name,content:String(file.content)})),createdAt:stamp,updatedAt:stamp};
      projectName.value=project.title;board.value=project.board;framework.value=project.framework;selectFile(project.mainFile);await saveProject();
      notice('Sorgenti Schematik importati in FOG MICRO LAB. Esegui BUILD PREFLIGHT e verifica dipendenze e pinout.');
    }
    else if(state.pendingMicroProject){const pending=state.pendingMicroProject;state.pendingMicroProject=null;project={id:'micro-'+(crypto.randomUUID?.()||Date.now()),title:pending.name||'Nuovo progetto',board:pending.board||'esp32s3',framework:pending.framework||'arduino',mainFile:'src/main.ino',files:[{name:'src/main.ino',content:microStarterSketch(pending.board||'esp32s3')},{name:'README.md',content:'# '+(pending.name||'Nuovo progetto')+'\n\nScheda: '+microBoardLabel(pending.board||'esp32s3')+'\n'}],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};projectName.value=project.title;board.value=project.board;framework.value=project.framework;selectFile(project.mainFile);await saveProject();}
    else if(state.pendingMicroGenerate){const pending=state.pendingMicroGenerate;state.pendingMicroGenerate='';const promptText=typeof pending==='string'?pending:String(pending.description||'');const targetBoard=typeof pending==='object'&&pending.board?pending.board:'esp32s3';const targetFramework=typeof pending==='object'&&pending.framework?pending.framework:'arduino';createProject('Firmware · '+promptText.slice(0,64),targetBoard,targetFramework);await generateCode(promptText);await saveProject();}
    const availableProjects=await refreshProjectList();
    if(!project&&availableProjects.length){let activeId='';try{activeId=localStorage.getItem(MICRO_ACTIVE_PROJECT_KEY)||'';}catch{}const preferred=availableProjects.find(row=>row.id===activeId)||availableProjects[0];await loadProject(preferred.id);status.textContent='PROGETTO RIPRISTINATO · '+project.title+' · '+project.files.length+' FILE';}
    state.microLab={create:createProject,save:saveProject,export:exportProject,preflight,generate:generateCode,explain:explainCode,addFile:addProjectFile,load:loadProject,loadByName:loadProjectByName,list:async()=>listMicroProjects().then(rows=>rows.map(row=>({id:row.id,title:row.title,board:row.board,updatedAt:row.updatedAt}))),getProject:()=>project,getActiveFile:()=>activeFile,selectFile(name){if(!project)throw new Error('Nessun progetto caricato.');if(!project.files.some(file=>file.name===name))throw new Error('Il file '+name+' non esiste nel progetto.');selectFile(name);return name;}};
  }
  async function renderSchematikBridge(body){
    const bridge=window.FogSchematikBridge;
    if(!bridge?.buildPrompt||!bridge?.readProjectFiles)throw new Error('FOG SCHEMATIK BRIDGE non caricato: aggiorna la cache del sito e riprova.');
    const intro=box(body,'FOG SCHEMATIK · C++ HARDWARE BUILDER');
    intro.append(el('p',{class:'prime-tool-note'},'Descrivi in italiano cosa vuoi costruire. FOG prepara una specifica tecnica chiara da aprire in Schematik; Schematik genera firmware, schema dei collegamenti, componenti e istruzioni. Dopo aver scaricato i sorgenti puoi importarli qui in FOG MICRO LAB per modificarli, archiviarli e fare il pre-check.'));
    const form=box(body,'01 / SPECIFICA DEL PROGETTO');
    const pending=state.pendingSchematikRequest;state.pendingSchematikRequest='';
    const title=addField(form,'NOME PROGETTO',nodeInput('es. T-Embed LED Controller','FogLabs Hardware Project'));
    const board=el('select',{class:'prime-workspace-input'});
    for(const [id,label] of [['t-embed','LilyGO T-Embed · ESP32-S3 (profilo custom)'],['esp32s3','ESP32-S3 generico'],['uno','Arduino Uno'],['mega','Arduino Mega 2560'],['pico','Raspberry Pi Pico / RP2040'],['mbot','Makeblock mCore / mBot']])board.append(el('option',{value:id},label));
    addField(form,'SCHEDA TARGET',board);
    const framework=el('select',{class:'prime-workspace-input'});framework.append(el('option',{value:'arduino'},'Arduino C++'),el('option',{value:'esp-idf'},'ESP-IDF native C/C++'));
    addField(form,'FRAMEWORK',framework);
    const description=addField(form,'COSA DEVE FARE IL PROGETTO',nodeArea('Descrivi comportamento, ingressi, uscite, interfaccia, sensori e modalità operative…',pending||''));
    const components=addField(form,'COMPONENTI DISPONIBILI / DA USARE',nodeArea('es. display ST7789V, encoder, LED APA102, buzzer, sensore…'));
    const constraints=addField(form,'VINCOLI E PIN GIÀ CONFERMATI',nodeArea('Indica alimentazione, pin già occupati, dimensioni e vincoli. Lascia vuoto se vuoi che Schematik chieda i dettagli mancanti.'));
    const pinInfo=box(body,'02 / PROFILO SCHEDA E NOTE');
    const pinReadout=el('pre',{class:'prime-tool-note'},'');pinInfo.append(pinReadout);
    const promptBox=box(body,'03 / RICHIESTA PER SCHEMATIK');
    const promptOut=nodeArea('La richiesta tecnica in inglese apparirà qui dopo aver premuto PREPARA PROMPT…');promptOut.rows=16;promptOut.readOnly=true;promptBox.append(promptOut);
    const promptActions=el('div',{class:'prime-workspace-actions'});promptBox.append(promptActions);
    function updateBoardNotes(){
      const profile=bridge.BOARD_PROFILES[board.value]||bridge.BOARD_PROFILES['t-embed'];
      pinReadout.textContent=profile.label+'\nMCU: '+profile.family+'\n'+profile.details.map(item=>'• '+item).join('\n');
      const isEsp=profile.family==='ESP32-S3';for(const option of framework.options)if(option.value==='esp-idf')option.disabled=!isEsp;if(!isEsp)framework.value='arduino';
    }
    board.addEventListener('change',updateBoardNotes);updateBoardNotes();

    // Real read-only connection to Schematik's public MCP server.
    const mcpBox=box(body,'00 / COLLEGAMENTO SCHEMATIK · CATALOGO PUBBLICO');
    const mcpStatus=el('p',{class:'prime-tool-note'},'STATO: NON VERIFICATO · Connessione pubblica in sola lettura. Non richiede di condividere le credenziali Schematik.');mcpBox.append(mcpStatus);
    let discoveredTools=[];
    async function discoverSchematik(){
      mcpStatus.textContent='VERIFICA IN CORSO · Contatto il server MCP pubblico Schematik…';
      mcpStatus.dataset.connection='checking';
      try{
        const result=await bridge.discoverMcp();
        discoveredTools=Array.isArray(result.tools)?result.tools:[];
        if(!discoveredTools.length)throw new Error('Il catalogo Schematik non ha pubblicato strumenti disponibili.');
        const transport=result.transport==='stateless'?'STATELESS':'SESSIONE COMPATIBILE';
        const protocol=String(result.protocol||'MCP compatibile');
        mcpStatus.textContent='COLLEGAMENTO MCP ATTIVO · '+discoveredTools.length+' strumenti pubblici · '+transport+' · '+protocol+' · SOLA LETTURA · Nessun account collegato.';
        mcpStatus.dataset.connection='connected';
        return discoveredTools;
      }catch(error){
        discoveredTools=[];
        mcpStatus.textContent='COLLEGAMENTO NON RIUSCITO · '+String(error?.message||'Errore sconosciuto.').slice(0,240)+' · Controlla che il deployment Cloudflare includa functions/api/schematik.js.';
        mcpStatus.dataset.connection='error';
        throw error;
      }
    }
    mcpBox.append(button('VERIFICA COLLEGAMENTO SCHEMATIK',async()=>{await discoverSchematik();notice('Server Schematik raggiunto. Catalogo pubblico disponibile.');},'subbtn primary'));
    const catalogRow=el('div',{class:'prime-workspace-grid'});
    const catalogTool=el('select',{class:'prime-workspace-input'});
    catalogTool.append(el('option',{value:'search_parts'},'Cerca componenti e schede'),el('option',{value:'search_build_guides'},'Cerca guide di progetto'));
    const catalogQuery=nodeInput('es. ESP32-S3, OLED SSD1306, sensore temperatura…');
    catalogRow.append(catalogTool,catalogQuery);mcpBox.append(catalogRow);
    const catalogResult=el('pre',{class:'prime-tool-note'});catalogResult.style.whiteSpace='pre-wrap';catalogResult.style.maxHeight='300px';catalogResult.style.overflow='auto';catalogResult.textContent='I risultati del catalogo Schematik appariranno qui.';mcpBox.append(catalogResult);
    mcpBox.append(button('CERCA NEL CATALOGO SCHEMATIK',async()=>{
      const query=catalogQuery.value.trim();if(query.length<2)throw new Error('Inserisci almeno due caratteri per la ricerca.');
      if(!discoveredTools.length)await discoverSchematik();
      const toolName=catalogTool.value;const tool=discoveredTools.find(item=>item.name===toolName);
      if(!tool)throw new Error('Lo strumento '+toolName+' non è disponibile. Premi prima VERIFICA COLLEGAMENTO.');
      const args=bridge.buildSearchArguments(tool,query,board.value);
      const result=await bridge.callMcpTool(toolName,args);
      catalogResult.textContent=bridge.formatMcpResult(result);
      if(result.isError)throw new Error('Schematik ha segnalato un errore nella ricerca.');
      notice('Risultati Schematik ricevuti.');
    },'subbtn primary'));
    mcpBox.append(el('p',{class:'prime-tool-note'},'Il collegamento MCP consente di consultare componenti, pinout e guide pubbliche. La creazione dei progetti e l’accesso al tuo account avvengono nell’app Schematik ufficiale, con un login separato.'));

    let lastPrompt='';
    function preparePrompt(){lastPrompt=bridge.buildPrompt({title:title.value,board:board.value,framework:framework.value,description:description.value,components:components.value,constraints:constraints.value});promptOut.value=lastPrompt;notice('Specifiche Schematik preparate. Puoi copiarle e aprire l’app ufficiale.');return lastPrompt;}
    promptActions.append(button('PREPARA PROMPT TECNICO',preparePrompt,'subbtn primary'));
    promptActions.append(button('COPIA PROMPT',async()=>{if(!lastPrompt)preparePrompt();await bridge.copyText(lastPrompt);notice('Prompt Schematik copiato. Ora puoi incollarlo nell’app ufficiale.');}));
    promptActions.append(button('COPIA SPECIFICA E APRI SCHEMATIK',async()=>{
      if(!lastPrompt)preparePrompt();
      try{sessionStorage.setItem('foglabs.schematik.pendingPrompt.v1',lastPrompt);}catch{}
      // Open synchronously from the user gesture before awaiting clipboard permission.
      window.open(bridge.APP_URL,'_blank','noopener,noreferrer');
      try{await bridge.copyText(lastPrompt);notice('Schematik aperto. Accedi al tuo account Schematik e incolla la specifica nel progetto.');}
      catch{promptOut.focus();promptOut.select();notice('Schematik aperto. La copia automatica è stata bloccata: seleziona il prompt qui sopra e copialo manualmente.',true);}
    },'subbtn primary'));
    const appLink=el('a',{href:bridge.APP_URL,target:'_blank',rel:'noopener noreferrer',class:'subbtn'},'APRI SCHEMATIK');promptActions.append(appLink);
    promptActions.append(button('SALVA SPECIFICA IN FOG KNOWLEDGE',async()=>{if(!lastPrompt)preparePrompt();await save({id:'schematik-brief-'+(crypto.randomUUID?.()||Date.now()),kind:'knowledge',title:'[FOG LAB] Schematik · '+(title.value.trim()||'Hardware project'),content:lastPrompt,meta:{module:'fog-schematik-bridge',board:board.value,framework:framework.value,createdAt:new Date().toISOString()}});notice('Specifiche archiviate in FOG KNOWLEDGE.');}));
    const local=box(body,'04 / CONTINUA IN JARVIS');
    local.append(el('p',{class:'prime-tool-note'},'Puoi anche generare una prima bozza C++ con il provider AI già configurato in JARVIS, senza passare da Schematik. Oppure importa i file .ino/.cpp/.h o lo ZIP esportato da Schematik e continua nell’editor multi-file. La generazione locale non è una compilazione.'));
    local.append(button('GENERA BOZZA C++ IN FOG MICRO LAB',async()=>{const text=description.value.trim();if(text.length<8)throw new Error('Descrivi prima cosa deve fare il firmware.');const targetBoard=board.value==='t-embed'?'esp32s3':board.value;state.pendingMicroGenerate={description:text+'\nComponenti richiesti: '+components.value+'\nVincoli: '+constraints.value,board:targetBoard,framework:framework.value};const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)throw new Error(result?.message||'FOG MICRO LAB non disponibile.');notice('Bozza C++ generata con il provider AI configurato. Esegui il pre-check e verifica le librerie.');}),'subbtn primary');
    const importBox=box(body,'05 / IMPORTA IL PROGETTO GENERATO DA SCHEMATIK');
    const importInput=el('input',{type:'file',multiple:true,accept:'.zip,.ino,.cpp,.c,.h,.hpp,.cc,.cxx,.json,.md,.txt,.ini,.yaml,.yml,.xml,.toml,.cmake'});addField(importBox,'ARCHIVIO ZIP O FILE SORGENTE',importInput);
    importBox.append(button('IMPORTA IN FOG MICRO LAB',async()=>{const imported=await bridge.readProjectFiles(importInput.files);const targetBoard=imported.board||board.value;state.pendingSchematikImport={title:imported.title||title.value.trim()||'Schematik import',board:targetBoard,framework:imported.framework||framework.value,files:imported.files};const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)throw new Error(result?.message||'Impossibile aprire FOG MICRO LAB.');notice(imported.files.length+' file importati. Verifica il pre-check, le dipendenze e il pinout.');}),'subbtn primary');
    const note=box(body,'06 / LIMITI E VERIFICHE');
    note.append(el('p',{class:'prime-tool-note'},'COLLEGAMENTO REALE: JARVIS interroga il server MCP pubblico Schematik per catalogo, dettagli parti e guide. La generazione di un nuovo progetto richiede il login separato nell’app Schematik: il suo MCP pubblico non espone un comando di creazione progetto. Il pulsante COPIA SPECIFICA E APRI SCHEMATIK prepara il passaggio in un unico tocco. La simulazione Schematik esegue il firmware ma non modella tensione e corrente; per i calcoli elettrici usa anche FOG CIRCUITS LAB.'));
    note.append(button('APRI FOG CIRCUITS LAB',()=>open('circuits',{surface:'foglab'})));
    state.schematik={prepare:preparePrompt,open:()=>window.open(bridge.APP_URL,'_blank','noopener,noreferrer'),getPrompt:()=>lastPrompt,discover:discoverSchematik,search:async(toolName,query)=>{if(!discoveredTools.length)await discoverSchematik();const tool=discoveredTools.find(item=>item.name===toolName);if(!tool)throw new Error('Strumento Schematik non disponibile.');return bridge.callMcpTool(toolName,bridge.buildSearchArguments(tool,query,board.value));}};
    if(pending){preparePrompt();}
  }

  async function executeFogResearch(query,resultsBox,analysisBox,kind='topic'){
    const searchQuery=String(query||'').trim();if(searchQuery.length<3)throw new Error('Inserisci almeno tre caratteri per la ricerca.');
    resultsBox.replaceChildren(el('p',{class:'prime-tool-note'},'RICERCA WEB IN CORSO…'));
    const response=await fetch('/api/research',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query:searchQuery,limit:5})});
    const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok||!Array.isArray(data.results)||!data.results.length)throw new Error(data.error||data.message||'Nessuna fonte web utilizzabile.');
    const sources=data.results.slice(0,5).map((item,index)=>({index:index+1,title:String(item.title||'Fonte '+(index+1)).slice(0,180),url:String(item.url||''),snippet:String(item.snippet||'').slice(0,420)}));
    resultsBox.replaceChildren();for(const source of sources){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},'['+source.index+'] '+source.title),el('p',{},source.snippet));try{const parsed=new URL(source.url);if(['https:','http:'].includes(parsed.protocol)){row.append(el('a',{href:parsed.href,target:'_blank',rel:'noopener noreferrer'},'APRI FONTE'));}}catch{}resultsBox.append(row);}
    analysisBox.replaceChildren(el('p',{class:'prime-tool-note'},'SINTESI AI IN CORSO…'));
    const scope=kind==='public-person'?'La richiesta riguarda una persona pubblica/professionista: limita la sintesi a biografia, ruolo, opere, pubblicazioni e attività professionali pubblicamente documentate. Non raccogliere indirizzi, recapiti, dati personali sensibili, familiari o dettagli privati. Se non è chiaramente una figura pubblica, limita la risposta alle pagine professionali esplicitamente pubbliche e segnala l’incertezza.':'Analizza l’argomento usando solo le fonti elencate.';
    let synthesis='',provider='';
    try{const ai=await requestWorkspaceAI('Sei FOG RESEARCH di FogLabs, assistente specialistico di Aether. Produci una sintesi in italiano con: fatti supportati, punti che le fonti non concordano, domande per approfondire e un breve brainstorm. Cita le fonti nel testo con [1], [2] eccetera. Non inventare dettagli. '+scope,'Query: '+searchQuery+'\nFonti:\n'+sources.map(source=>'['+source.index+'] '+source.title+'\nURL: '+source.url+'\nEstratto: '+source.snippet).join('\n\n'),760);synthesis=ai.content;provider=ai.provider;}
    catch(error){synthesis='Sintesi AI non disponibile: '+String(error.message||error)+'\nLe fonti sopra sono state recuperate; puoi aprirle e verificare manualmente i contenuti.';}
    analysisBox.replaceChildren(el('pre',{class:'prime-tool-note fog-research-synthesis'},synthesis));
    state.lastResearchReport={query:searchQuery,kind,sources,synthesis,provider,createdAt:new Date().toISOString()};
    notice('FOG RESEARCH: '+sources.length+' fonti raccolte. '+(provider?'Sintesi generata con '+provider+'.':'Sintesi AI non disponibile: fonti comunque consultabili.'));
    return state.lastResearchReport;
  }
  async function renderFogResearch(body){
    const intro=box(body,'FOG RESEARCH · WEB INTELLIGENCE');intro.append(el('p',{class:'prime-tool-note'},'Ricerca web su argomenti, aziende, tecnologie e figure pubbliche/professionisti. I risultati sono fonti da verificare: la sintesi distingue fatti documentati, incongruenze e ipotesi. Non è uno strumento per dossier su privati.'));
    const form=box(body,'01 / QUERY');const query=addField(form,'ARGOMENTO / AZIENDA / NOME PUBBLICO / USERNAME PROFESSIONALE',nodeInput('Es. ESP32-S3 technical datasheet',state.pendingResearchQuery||''));const pendingQuery=state.pendingResearchQuery;state.pendingResearchQuery='';
    const kind=el('select',{class:'prime-workspace-input'});kind.append(el('option',{value:'topic'},'Argomento / tecnologia / azienda'),el('option',{value:'public-person'},'Persona pubblica / professionista'));kind.value=state.pendingResearchKind||'topic';state.pendingResearchKind='';addField(form,'TIPO RICERCA',kind);
    const sources=el('div',{class:'prime-workspace-list'});const analysis=box(body,'02 / BRAINSTORM E SINTESI');analysis.append(el('p',{class:'prime-tool-note'},'La sintesi apparirà qui dopo la ricerca.'));const synth=analysis.lastChild;
    form.append(button('CERCA E ANALIZZA',async()=>{await executeFogResearch(query.value,sources,synth,kind.value);}));const sourceBox=box(body,'03 / FONTI E COLLEGAMENTI');sourceBox.append(sources);
    async function saveResearchReport(){const report=state.lastResearchReport;if(!report)throw new Error('Prima esegui una ricerca.');const id='research-'+(crypto.randomUUID?.()||Date.now());await save({id,kind:'knowledge',title:'[FOG RESEARCH] '+report.query,content:JSON.stringify(report,null,2),meta:{module:'fog-research',researchKind:report.kind,sourceCount:report.sources.length,provider:report.provider}});notice('Rapporto di ricerca salvato nel workspace privato.');return report;}
    async function runResearch(queryText,researchKind='topic'){kind.value=researchKind;query.value=String(queryText||'');return executeFogResearch(query.value,sources,synth,researchKind);}
    archive.append(button('SALVA ULTIMO RAPPORTO',saveResearchReport));
    state.research={search:runResearch,save:saveResearchReport,last:()=>state.lastResearchReport};
    if(pendingQuery)await executeFogResearch(pendingQuery,sources,synth,kind.value);
  }
  async function renderAutomation(body) {
    const form = box(body, 'CREA AUTOMAZIONE VOCALE');
    const title = addField(form, 'NOME', nodeInput('Nome automazione'));
    const trigger = addField(form, 'FRASE DI ATTIVAZIONE', nodeInput('es. apri il mio centro di controllo'));
    const select = el('select', { class: 'prime-workspace-input' });
    for (const [value, label] of Object.entries(ALLOWED_AUTOMATIONS)) select.append(el('option', { value }, label));
    addField(form, 'AZIONE CONSENTITA', select);
    form.append(button('SALVA AUTOMAZIONE', async () => {
      if (trigger.value.trim().length < 4 || title.value.trim().length < 2) throw new Error('Inserisci un nome e una frase di attivazione.');
      await save({ kind: 'automation', title: title.value.trim(), content: trigger.value.trim(), meta: { action: select.value, enabled: true } });
      state.automationCacheUntil = 0;
      title.value = ''; trigger.value = ''; await open('automation'); notice('Automazione salvata. Può essere eseguita pronunciando: “Jarvis, esegui automazione …”.');
    }));
    const listing = box(body, 'AUTOMAZIONI');
    const items = await list('automation');
    for (const item of items) {
      const row = el('article', { class: 'prime-workspace-item' }); row.append(el('b', {}, item.title), el('p', {}, 'Frase: ' + item.content + '\nAzione: ' + (ALLOWED_AUTOMATIONS[item.meta?.action] || 'Non riconosciuta')));
      row.append(button('PROVA', () => executeAutomation(item)), button('ELIMINA', async () => { await remove(item.id); state.automationCacheUntil = 0; await open('automation'); })); listing.append(row);
    }
  }
  function toB64(bytes) { let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte); return btoa(binary); }
  function fromB64(value) { const binary = atob(value); return Uint8Array.from(binary, c => c.charCodeAt(0)); }
  async function deriveVaultKey(passphrase, salt, iterations = 210000) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function renderVault(body) {
    const form = box(body, 'NUOVO ELEMENTO CIFRATO');
    const title = addField(form, 'NOME ELEMENTO', nodeInput('es. Token deploy FogLabs'));
    const secret = addField(form, 'CONTENUTO PRIVATO', nodeArea('Valore da cifrare nel browser…'));
    const pass = addField(form, 'PASSWORD DEL VAULT', nodeInput('Password lunga e unica', '', 'password'));
    form.append(button('CIFRA E SALVA', async () => {
      if (pass.value.length < 12) throw new Error('La password del Vault deve contenere almeno 12 caratteri.');
      if (!title.value.trim() || !secret.value) throw new Error('Completa nome e contenuto.');
      const salt = crypto.getRandomValues(new Uint8Array(16)); const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveVaultKey(pass.value, salt); const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(secret.value));
      await save({ kind: 'vault', title: title.value.trim(), content: 'enc:v1:' + toB64(new Uint8Array(cipher)), meta: { salt: toB64(salt), iv: toB64(iv), iterations: 210000, algorithm: 'AES-GCM-256 / PBKDF2-SHA256' } });
      secret.value = ''; pass.value = ''; title.value = ''; await open('vault'); notice('Elemento cifrato prima dell’invio. Il server ha ricevuto soltanto il testo cifrato.');
    }));
    const records = box(body, 'ELEMENTI ARCHIVIATI'); const items = await list('vault');
    for (const item of items) {
      const row = el('article', { class: 'prime-workspace-item' }); row.append(el('b', {}, item.title), el('p', {}, 'Cifratura AES-GCM · contenuto nascosto'));
      const unlockPass = nodeInput('Password Vault', '', 'password'); row.append(unlockPass);
      row.append(button('SBLOCCA IN QUESTO BROWSER', async () => {
        const key = await deriveVaultKey(unlockPass.value, fromB64(item.meta.salt), Number(item.meta.iterations) || 210000);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(item.meta.iv) }, key, fromB64(item.content.slice(7)));
        const output = el('textarea', { class: 'prime-workspace-input', readOnly: true, rows: 4, value: new TextDecoder().decode(plain) }); row.append(output); unlockPass.value = ''; notice('Contenuto decifrato soltanto in questa pagina. Chiudi la pagina per rimuoverlo dalla vista.');
      }));
      row.append(button('ELIMINA', async () => { await remove(item.id); await open('vault'); })); records.append(row);
    }
  }
  async function exportBackup() {
    const data = await ownerFetch('/api/owner/workspace?kind=all');
    const payload = { format: 'FOGLABS-PRIME-BACKUP', version: 1, createdAt: new Date().toISOString(), items: data.items || [] };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = el('a', { href: url, download: 'foglabs-prime-backup-' + new Date().toISOString().slice(0, 10) + '.json' }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    notice('Backup scaricato. Include soltanto elementi dell’archivio PRIME.');
    return { ok: true };
  }
  async function renderBackup(body) {
    const exportBox = box(body, 'ESPORTA ARCHIVIO PRIME');
    exportBox.append(el('p', {}, 'Esporta memoria, knowledge base, automazioni, piani e Vault cifrato. Il file contiene dati personali: conservalo in un luogo protetto.'));
    exportBox.append(button('SCARICA BACKUP JSON', exportBackup));
    const importBox = box(body, 'RIPRISTINA BACKUP');
    const file = addField(importBox, 'FILE JSON', el('input', { type: 'file', accept: 'application/json,.json', class: 'prime-workspace-input' }));
    importBox.append(button('VALIDA E RIPRISTINA', async () => {
      if (!file.files?.[0]) throw new Error('Seleziona un file JSON.');
      const raw = await file.files[0].text(); if (raw.length > 900000) throw new Error('Backup oltre il limite di 900 KB.');
      const payload = JSON.parse(raw); if (payload.format !== 'FOGLABS-PRIME-BACKUP' || payload.version !== 1 || !Array.isArray(payload.items)) throw new Error('Formato backup non riconosciuto.');
      if (!confirm('Ripristinare ' + payload.items.length + ' elementi nel tuo archivio PRIME? Gli ID esistenti verranno aggiornati.')) return;
      let imported = 0;
      for (let offset = 0; offset < payload.items.length; offset += 100) {
        const chunk = payload.items.slice(offset, offset + 100);
        const result = await ownerFetch('/api/owner/workspace', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'import', items: chunk }) });
        imported += Number(result.imported || 0);
      }
      notice('Ripristinati ' + imported + ' elementi.');
    }));
  }
  async function renderUniversalSearch(body) {
    const panel = box(body, 'RICERCA IN TUTTO IL WORKSPACE PRIME');
    const query = addField(panel, 'PAROLA O FRASE', nodeInput('Cerca in memoria, knowledge, attività, piani e titoli Vault', state.pendingUniversalQuery || ''));
    state.pendingUniversalQuery = '';
    const results = el('div', { class: 'prime-workspace-list' }); panel.append(results);
    const run = async () => {
      const term = query.value.trim();
      if (term.length < 2) throw new Error('Inserisci almeno due caratteri per cercare.');
      results.replaceChildren(el('p', {}, 'Ricerca nell’archivio privato…'));
      const items = await list('all', term);
      results.replaceChildren();
      if (!items.length) { results.append(el('p', {}, 'Nessun risultato trovato negli elementi disponibili.')); return; }
      itemList(results, items, async id => { await remove(id); await run(); notice('Elemento eliminato dall’archivio.'); });
      notice(items.length + ' risultati trovati nel workspace D1.');
    };
    panel.append(button('CERCA IN PRIME', run));
    if (query.value.trim().length >= 2) await run();
  }
  async function renderActivityStream(body) {
    const panel = box(body, 'CRONOLOGIA ATTIVITÀ DEL BROWSER');
    const filter = addField(panel, 'FILTRO', nodeInput('Filtra per azione o descrizione'));
    const results = el('div', { class: 'prime-workspace-list' }); panel.append(results);
    const refresh = () => {
      let rows = [];
      try { rows = JSON.parse(localStorage.getItem('foglabs.jarvis.prime.activity.v1') || '[]'); } catch { rows = []; }
      if (!Array.isArray(rows)) rows = [];
      const q = filter.value.trim().toLocaleLowerCase('it-IT');
      rows = rows.filter(row => !q || (String(row.action || '') + ' ' + String(row.label || '')).toLocaleLowerCase('it-IT').includes(q)).slice(-40).reverse();
      results.replaceChildren();
      if (!rows.length) results.append(el('p', {}, 'Nessuna attività registrata nel browser.'));
      for (const row of rows) {
        const item = el('article', { class: 'prime-workspace-item' });
        item.append(el('b', {}, String(row.label || row.action || 'Attività')), el('p', {}, String(row.action || 'evento') + ' · ' + (row.at ? new Date(row.at).toLocaleString('it-IT') : 'data non disponibile')));
        results.append(item);
      }
      notice(rows.length + ' eventi mostrati. La cronologia è locale a questo browser.');
    };
    filter.addEventListener('input', refresh);
    panel.append(button('AGGIORNA', refresh), button('SVUOTA CRONOLOGIA LOCALE', () => {
      if (!confirm('Eliminare la cronologia PRIME salvata in questo browser?')) return;
      localStorage.removeItem('foglabs.jarvis.prime.activity.v1'); refresh();
    }));
    refresh();
  }
  async function renderTrustLayer(body) {
    const panel = box(body, 'VERIFICA FIDUCIA E SERVIZI');
    const results = el('div', { class: 'prime-workspace-list' }); panel.append(results);
    const run = async () => {
      results.replaceChildren(el('p', {}, 'Verifica sessione, backend e database…'));
      const [status, health] = await Promise.all([ownerFetch('/api/owner/status'), ownerFetch('/api/owner/health')]);
      results.replaceChildren();
      const rows = [
        ['Sessione proprietario', 'VALIDA'],
        ['API AETHER', 'RAGGIUNGIBILE'],
        ['D1 workspace', status.services?.primeWorkspaceBound ? 'CONFIGURATO' : 'NON CONFIGURATO'],
        ['Memoria cloud', status.services?.cloudMemoryBound ? 'CONFIGURATA' : 'NON CONFIGURATA'],
        ['Google Chat webhook', status.services?.googleChatConfigured ? 'CONFIGURATO' : 'NON CONFIGURATO'],
        ['Verifica eseguita', new Date().toLocaleString('it-IT')]
      ];
      for (const [label, value] of rows) results.append(el('article', { class: 'prime-workspace-item' }, label + ' · ' + value));
      for (const check of health.checks || []) results.append(el('article', { class: 'prime-workspace-item' }, String(check.label || 'Controllo') + ' · ' + String(check.detail || check.state || '')));
      notice('Verifica completata. I servizi non configurati sono indicati senza tentare di aggirare i relativi requisiti.');
    };
    panel.append(button('ESEGUI VERIFICA', run));
    await run();
  }
  async function renderPersonalManager(body) {
    const form = box(body, 'NUOVA ATTIVITÀ');
    const title = addField(form, 'ATTIVITÀ', nodeInput('Es. Verificare il nuovo deployment'));
    const detail = addField(form, 'NOTE', nodeArea('Descrizione e prossimi passaggi…'));
    const due = addField(form, 'SCADENZA (FACOLTATIVA)', nodeInput('', '', 'datetime-local'));
    const priority = el('select', { class: 'prime-workspace-input' });
    for (const [v, label] of [['normal','Normale'],['high','Alta'],['low','Bassa']]) priority.append(el('option', { value: v }, label));
    addField(form, 'PRIORITÀ', priority);
    form.append(button('SALVA ATTIVITÀ', async () => {
      const name = title.value.trim(); if (name.length < 3) throw new Error('Inserisci un titolo di almeno 3 caratteri.');
      await save({ kind: 'task', title: name, content: detail.value.trim() || name, meta: { steps: [], provider: 'personal-manager', state: 'planned', dueAt: due.value || '', priority: priority.value } });
      title.value = ''; detail.value = ''; due.value = ''; await open('personal-manager'); notice('Attività salvata nel workspace PRIME.');
    }));
    const listing = box(body, 'ATTIVITÀ SALVATE');
    const items = (await list('task')).filter(item => item.meta?.provider === 'personal-manager');
    if (!items.length) listing.append(el('p', {}, 'Nessuna attività personale.'));
    for (const item of items) {
      const row = el('article', { class: 'prime-workspace-item' });
      const dueText = item.meta?.dueAt ? new Date(item.meta.dueAt).toLocaleString('it-IT') : 'Nessuna scadenza';
      row.append(el('b', {}, item.title), el('p', {}, item.content + '\nPriorità: ' + (item.meta?.priority || 'normal') + ' · Scadenza: ' + dueText + ' · Stato: ' + (item.meta?.state || 'planned')));
      row.append(button('COMPLETA', async () => { await save({ ...item, meta: { ...item.meta, state: 'completed' } }); await open('personal-manager'); notice('Attività completata.'); }));
      row.append(button('ELIMINA', async () => { await remove(item.id); await open('personal-manager'); notice('Attività eliminata.'); })); listing.append(row);
    }
  }
  async function renderAgentFactory(body) {
    const form = box(body, 'DEFINISCI UN PROFILO AGENTE');
    const name = addField(form, 'NOME AGENTE', nodeInput('Es. Analista tecnico'));
    const role = addField(form, 'RUOLO', nodeInput('Es. Analizza requisiti e documentazione'));
    const instructions = addField(form, 'ISTRUZIONI', nodeArea('Regole, limiti, fonti e formato dei risultati…'));
    form.append(button('SALVA PROFILO AGENTE', async () => {
      if (name.value.trim().length < 2 || role.value.trim().length < 5 || instructions.value.trim().length < 10) throw new Error('Completa nome, ruolo e istruzioni (almeno 10 caratteri).');
      await save({ kind: 'knowledge', title: 'AGENT PROFILE · ' + name.value.trim(), content: 'RUOLO: ' + role.value.trim() + '\nISTRUZIONI: ' + instructions.value.trim(), meta: { type: 'agent-definition', role: role.value.trim(), createdBy: 'Fog user 2024 05' } });
      name.value = ''; role.value = ''; instructions.value = ''; await open('agent-factory'); notice('Profilo agente archiviato. Questa versione salva le definizioni; non avvia ancora agenti autonomi.');
    }));
    const listing = box(body, 'PROFILI ARCHIVIATI');
    const agents = (await list('knowledge')).filter(item => item.meta?.type === 'agent-definition');
    if (!agents.length) listing.append(el('p', {}, 'Nessun profilo agente salvato.'));
    for (const item of agents) {
      const row = el('article', { class: 'prime-workspace-item' }); row.append(el('b', {}, item.title), el('p', {}, item.content));
      row.append(button('ELIMINA', async () => { await remove(item.id); await open('agent-factory'); })); listing.append(row);
    }
    const info = box(body, 'STATO'); info.append(el('p', {}, 'FOG AGENT FACTORY conserva profili e istruzioni. Il runtime multi-agente con esecuzione coordinata è ancora in sviluppo e non viene simulato.'));
  }
  async function askPrimeAI(systemPrompt, userPrompt) {
    const profiles = JSON.parse(localStorage.getItem(AI_PROFILES_KEY) || '{}');
    const activeId = localStorage.getItem(AI_ACTIVE_KEY) || 'aihorde';
    const config = profiles?.[activeId] || {};
    if (!config.api_key || !config.model) throw new Error('Configura prima un provider AI in AI Core.');
    const response = await fetch('/api/ai/chat', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ provider: activeId, model: config.model, api_key: config.api_key, base_url: config.base_url || '', max_tokens: 1200, temperature: 0.25, stream: false,
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }] })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.content) throw new Error(data.error || data.message || 'Il provider AI non ha restituito una risposta.');
    return String(data.content);
  }
  async function renderWriterBot(body) {
    const form = box(body, 'NUOVA BOZZA / TESTO');
    const kind = el('select', { class: 'prime-workspace-input' });
    for (const [value, label] of [
      ['email','Email'],['message','Messaggio / chat'],['report','Relazione / report'],
      ['social','Post social'],['description','Descrizione prodotto o progetto'],['school','Testo informativo / scolastico']
    ]) kind.append(el('option', { value }, label));
    addField(form, 'TIPO DI TESTO', kind);
    const audience = addField(form, 'DESTINATARIO / PUBBLICO', nodeInput('Es. collega, cliente, docente, pubblico generale'));
    const subject = addField(form, 'ARGOMENTO / TITOLO', nodeInput('Argomento principale'));
    const tone = el('select', { class: 'prime-workspace-input' });
    for (const [value, label] of [['professional','Professionale'],['friendly','Cordiale'],['formal','Formale'],['clear','Semplice e chiaro'],['persuasive','Persuasivo ma corretto'],['technical','Tecnico']]) tone.append(el('option',{value},label));
    addField(form, 'TONO', tone);
    const notes = addField(form, 'ISTRUZIONI / PUNTI DA INCLUDERE', nodeArea('Inserisci fatti, dati e punti da trattare. Non inserire password o dati molto personali.'));
    const outputBox = box(body, 'RISULTATO MODIFICABILE');
    const output = nodeArea('La bozza generata apparirà qui…'); output.rows = 12;
    outputBox.append(output);
    let lastTitle = 'Bozza Fog Writer';
    async function run(action) {
      const topic = subject.value.trim();
      if (topic.length < 3) throw new Error('Inserisci un argomento o un titolo di almeno 3 caratteri.');
      if (action !== 'create' && !output.value.trim()) throw new Error('Prima genera una bozza da modificare.');
      const actionLabel = ({create:'Crea una prima bozza',rewrite:'Riscrivi mantenendo i fatti',shorten:'Accorcia e rendi più chiaro',expand:'Amplia con struttura e transizioni',polish:'Correggi grammatica, tono e chiarezza'})[action];
      const system = 'Sei FOG WRITER, assistente di scrittura di JARVIS PRIME. Scrivi in italiano, salvo richiesta diversa. Non inventare fatti, nomi, fonti, cifre o esperienze; segnala i dati mancanti con [da verificare]. Mantieni il significato e distingui fatti forniti da ipotesi. Non aggiungere un saluto o una firma non richiesti. Restituisci direttamente il testo pronto da modificare, senza preamboli.';
      const prompt = [
        'AZIONE: ' + actionLabel,
        'TIPO: ' + kind.selectedOptions[0].textContent,
        'PUBBLICO: ' + (audience.value.trim() || 'non specificato'),
        'ARGOMENTO: ' + topic,
        'TONO: ' + tone.selectedOptions[0].textContent,
        'ISTRUZIONI E FATTI FORNITI: ' + (notes.value.trim() || 'nessun dettaglio aggiuntivo'),
        action === 'create' ? '' : 'TESTO ATTUALE DA MODIFICARE:\n' + output.value.trim(),
        'Produci un testo ben organizzato, con punteggiatura e paragrafi appropriati.'
      ].filter(Boolean).join('\n\n');
      notice('FOG WRITER: richiesta al provider AI configurato in AETHER…');
      const result = await askPrimeAI(system, prompt);
      output.value = result;
      lastTitle = (topic || 'Bozza Fog Writer').slice(0, 100);
      notice('Bozza pronta. Rileggila e modifica i dettagli prima di inviarla o pubblicarla.');
    }
    const actions = el('div', { class: 'prime-workspace-actions' });
    actions.append(
      button('CREA BOZZA', () => run('create'), 'subbtn primary'),
      button('RISCRIVI', () => run('rewrite')),
      button('ACCORCIA', () => run('shorten')),
      button('AMPLIA', () => run('expand')),
      button('MIGLIORA', () => run('polish'))
    );
    form.append(actions);
    const outputActions = el('div', { class: 'prime-workspace-actions' });
    outputActions.append(
      button('COPIA TESTO', async () => { if (!output.value.trim()) throw new Error('Nessun testo da copiare.'); await navigator.clipboard.writeText(output.value); notice('Testo copiato.'); }),
      button('SCARICA .TXT', () => { if (!output.value.trim()) throw new Error('Nessun testo da scaricare.'); downloadText('FOG-WRITER-' + Date.now() + '.txt', output.value); }),
      button('SALVA IN FOG KNOWLEDGE', async () => { if (!output.value.trim()) throw new Error('Nessun testo da archiviare.'); await save({ kind: 'knowledge', title: 'Fog Writer · ' + lastTitle, content: output.value.trim(), meta: { source: 'fog-writer-bot', textType: kind.value, tone: tone.value } }); notice('Bozza salvata in Fog Knowledge.'); })
    );
    outputBox.append(outputActions);
    const note = el('p', { class: 'prime-tool-note' }, 'Il provider AI usa lo slot cloud attualmente configurato in AETHER. Controlla nomi, date, cifre e dettagli prima di utilizzare il testo.');
    body.append(note);
  }

  async function renderMorseChat(body) {
    const statusBox = box(body, 'STATO MORSECHAT');
    const status = el('p', { class: 'prime-tool-note' }, 'Verifica del servizio locale in corso…');
    statusBox.append(status);
    const statusActions = el('div', { class: 'prime-workspace-actions' });
    async function openDedicatedMorseChat(){
      if(!window.JarvisDesktopAgent?.isPaired?.())throw new Error('Associa prima il PC in STRUMENTI → FOG DESKTOP PILOT. Serve il Desktop Agent per aprire una finestra Chrome dedicata.');
      status.textContent='Apro MorseChat in una finestra Chrome dedicata…';
      const data=await window.JarvisDesktopAgent.morsechatOpen();
      if(!data?.ok)throw new Error(data?.message||'Apertura MorseChat non riuscita.');
      status.textContent=data.message||'MorseChat aperto in primo piano. Seleziona o verifica la stanza e l’account.';
      notice('MorseChat è in una finestra Chrome dedicata.');return data;
    }
    statusActions.append(
      button('APRI MORSECHAT IN FINESTRA CHROME', openDedicatedMorseChat, 'subbtn primary'),
      button('VERIFICA FINESTRA DESKTOP', async () => { await checkBridge(); })
    );
    statusBox.append(statusActions);

    const sendBox = box(body, 'TRASMISSIONE · TESTO → MORSECHAT');
    const message = addField(sendBox, 'MESSAGGIO (MAX 160 CARATTERI)', nodeArea('Scrivi il testo da trasmettere in Morse…'));
    message.maxLength = 160;
    const speed = el('select', { class: 'prime-workspace-input' });
    for (const wpm of [5,8,10,12,15,18,20,25]) speed.append(el('option',{value:String(wpm)},wpm+' WPM'));
    speed.value = '12'; addField(sendBox, 'VELOCITÀ', speed);
    const preview = el('pre', { class: 'prime-workspace-item', 'aria-live': 'polite' }, 'Anteprima Morse…'); sendBox.append(preview);
    const consentWrap = el('label', { class: 'prime-workspace-step' });
    const consent = el('input', { type: 'checkbox' });
    consentWrap.append(consent, el('span', {}, 'Autorizzo JARVIS a riportare in primo piano la finestra Chrome MorseChat e inviare nella stanza/account già selezionati. Se la pagina non è aperta, JARVIS proverà ad aprirla prima dell’invio; la trasmissione si ferma se la finestra perde il focus.'));
    sendBox.append(consentWrap);
    const sendActions = el('div', { class: 'prime-workspace-actions' });
    const updatePreview = () => {
      const map = MORSE_MAP;
      const normalized = message.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
      const unsupported = [...new Set([...normalized].filter(ch => ch !== ' ' && !map[ch]))];
      preview.textContent = !normalized ? 'Anteprima Morse…' : unsupported.length ? ('Caratteri non supportati: ' + unsupported.join(' ')) : normalized.split(' ').map(word => [...word].map(ch => map[ch]).join(' ')).join(' / ');
    };
    message.addEventListener('input', updatePreview); updatePreview();
    async function sendCurrentMorseMessage(options={}){
      const voiceConfirmed=options.voiceConfirmed===true;
      if (!message.value.trim()) throw new Error('Scrivi o detta prima il messaggio da inviare.');
      if (!consent.checked && !voiceConfirmed) throw new Error('Conferma l’invio nella stanza MorseChat selezionata.');
      if(voiceConfirmed)consent.checked=true;
      status.textContent='JARVIS sta aprendo o riportando in primo piano MorseChat. Invio solo dopo aver verificato la finestra…';
      let data;
      if (window.JarvisDesktopAgent?.isPaired?.()) {
        data = await window.JarvisDesktopAgent.morsechatSend({ message:message.value, wpm:Number(speed.value), confirmed:true });
      } else if (['127.0.0.1','localhost'].includes(location.hostname)) {
        const response = await fetch('/api/morsechat/send', { method:'POST', credentials:'same-origin', cache:'no-store', headers:{'Content-Type':'application/json','Accept':'application/json'}, body:JSON.stringify({ message:message.value, wpm:Number(speed.value), confirmed:true }) });
        data = await response.json().catch(()=>({}));
        if (!response.ok || !data.ok) throw new Error(data.message || data.error || ('MorseChat HTTP ' + response.status) + '. Associa il Desktop Agent in STRUMENTI → FOG DESKTOP PILOT.');
      } else throw new Error('Per inviare da JARVIS su Cloudflare Pages serve il Desktop Agent Windows associato in STRUMENTI → FOG DESKTOP PILOT.');
      if (!data.ok) throw new Error(data.message || data.error || 'Trasmissione MorseChat non riuscita.');
      status.textContent = 'Invio completato · pagina in primo piano · ' + data.symbols + ' impulsi · ' + data.wpm + ' WPM.';
      notice('Messaggio MorseChat trasmesso.');return data;
    }
    window.JarvisMorseChat={open:openDedicatedMorseChat,sendDraft:()=>sendCurrentMorseMessage({voiceConfirmed:true}),sendText:async text=>{message.value=String(text||'').trim().slice(0,160);updatePreview();return sendCurrentMorseMessage({voiceConfirmed:true});}};
    sendActions.append(
      button('INVIA IN MORSECHAT', () => sendCurrentMorseMessage()),
      button('INTERROMPI INVIO', async () => { let data; if(window.JarvisDesktopAgent?.isPaired?.()){data=await window.JarvisDesktopAgent.morsechatStop();}else{const response=await fetch('/api/morsechat/stop',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({cancel:true})});data=await response.json().catch(()=>({}));if(!response.ok||!data.ok)throw new Error(data.error||'Interruzione non riuscita.');}if(!data.ok)throw new Error(data.error||'Interruzione non riuscita.');status.textContent='Interruzione richiesta.'; })
    );
    sendBox.append(sendActions);

    const receiveBox = box(body, 'RICEZIONE · AUDIO MORSECHAT → TESTO');
    const frequency = el('select', { class: 'prime-workspace-input' });
    for (const f of [450,500,550,600,650,700,750,800,850,900]) frequency.append(el('option',{value:String(f)},f+' Hz'));
    frequency.value='650'; addField(receiveBox, 'FREQUENZA TONO', frequency);
    const sensitivity = el('select', { class: 'prime-workspace-input' });
    for (const n of [35,45,55,65,75,85]) sensitivity.append(el('option',{value:String(n)},'Sensibilità '+n));
    sensitivity.value='65'; addField(receiveBox, 'SENSIBILITÀ', sensitivity);
    const rxStatus = el('p', { class: 'prime-tool-note' }, 'Ricezione non attiva. Premi il pulsante e, nella finestra di condivisione, scegli la scheda MorseChat con audio condiviso.'); receiveBox.append(rxStatus);
    const level = el('div', { class:'prime-workspace-preview' }, 'LIVELLO AUDIO · 0%'); receiveBox.append(level);
    const decoded = nodeArea('Il testo decodificato apparirà qui…'); decoded.rows = 5; receiveBox.append(decoded);
    const rxActions = el('div', { class:'prime-workspace-actions' });
    let displayStream=null, audioCtx=null, workletNode=null, sourceNode=null, edges=[];
    const stopRx = async () => {
      if (workletNode) { try { workletNode.port.onmessage=null; workletNode.disconnect(); } catch {} workletNode=null; }
      if (sourceNode) { try { sourceNode.disconnect(); } catch {} sourceNode=null; }
      if (displayStream) { displayStream.getTracks().forEach(track=>{try{track.stop();}catch{}}); displayStream=null; }
      if (audioCtx) { try { await audioCtx.close(); } catch {} audioCtx=null; }
      rxStatus.textContent='Ricezione audio fermata.';
    };
    const startRx = async () => {
      if (!navigator.mediaDevices?.getDisplayMedia || !window.AudioWorkletNode) throw new Error('La ricezione audio richiede Chrome o Edge aggiornato e un sito HTTPS o localhost.');
      await stopRx(); edges=[]; decoded.value='';
      displayStream = await navigator.mediaDevices.getDisplayMedia({ video:true, audio:true });
      if (!displayStream.getAudioTracks().length) { await stopRx(); throw new Error('Non è stata condivisa la traccia audio. Ripeti la condivisione selezionando anche “Condividi audio”.'); }
      audioCtx = new AudioContext();
      await audioCtx.audioWorklet.addModule('/morse-worklet.js');
      sourceNode = audioCtx.createMediaStreamSource(displayStream);
      workletNode = new AudioWorkletNode(audioCtx, 'morse-tone-detector');
      workletNode.port.postMessage({type:'config', frequency:Number(frequency.value), sensitivity:Number(sensitivity.value)});
      workletNode.port.onmessage = event => {
        const data=event.data||{};
        if(data.type==='edge'){
          edges.push({active:!!data.active,t:Number(data.t)});
          if(edges.length>3000)edges=edges.slice(-2000);
          const morse=window.FogSignalDecoder?.eventsToMorse(edges, Number(speed.value)||12)||'';
          decoded.value=window.FogSignalDecoder?.decodeMorse(morse, MORSE_MAP)||'';
        } else if(data.type==='level') {
          level.textContent='LIVELLO AUDIO · '+Math.round((Number(data.level)||0)*100)+'% · '+(data.active?'TONO':'SILENZIO');
        }
      };
      sourceNode.connect(workletNode); workletNode.connect(audioCtx.destination); await audioCtx.resume();
      rxStatus.textContent='Ricezione attiva · ascolto del tono Morse dalla scheda condivisa.';
      for(const track of displayStream.getTracks())track.addEventListener('ended',()=>{void stopRx();},{once:true});
    };
    frequency.addEventListener('change',()=>workletNode?.port.postMessage({type:'config',frequency:Number(frequency.value),sensitivity:Number(sensitivity.value)}));
    sensitivity.addEventListener('change',()=>workletNode?.port.postMessage({type:'config',frequency:Number(frequency.value),sensitivity:Number(sensitivity.value)}));
    rxActions.append(
      button('CONDIVIDI AUDIO MORSECHAT', startRx, 'subbtn primary'),
      button('FERMA RICEZIONE', stopRx),
      button('TRASFERISCI TESTO AL COMPOSITORE', () => { if(!decoded.value.trim())throw new Error('Non c’è ancora testo decodificato.');message.value=decoded.value.trim();updatePreview();notice('Testo trasferito al compositore MorseChat.'); })
    );
    receiveBox.append(rxActions);
    const caveat=el('p',{class:'prime-tool-note'},'La trasmissione da Cloudflare Pages passa dal Desktop Agent Windows associato. APRI MORSECHAT crea una finestra Chrome dedicata; INVIA riporta automaticamente quella finestra in primo piano, verifica che sia identificata e solo allora invia le sequenze Space. Se la finestra perde il focus, la trasmissione si interrompe. La ricezione audio richiede la condivisione esplicita della scheda e dell’audio.');
    body.append(caveat);
    const checkBridge = async () => {
      try {
        let data;
        if (window.JarvisDesktopAgent?.morsechatStatus) {
          try { data=await window.JarvisDesktopAgent.morsechatStatus(); }
          catch(agentError) {
            // Legacy local server remains a fallback for installations not yet updated.
            const response=await fetch('/api/morsechat/status',{credentials:'same-origin',cache:'no-store'});
            data=await response.json().catch(()=>({}));
            if(!response.ok)throw new Error(agentError.message||data.message||'Il Desktop Agent MorseChat non è raggiungibile.');
          }
        } else {
          const response=await fetch('/api/morsechat/status',{credentials:'same-origin',cache:'no-store'});
          data=await response.json().catch(()=>({}));
          if(!response.ok)throw new Error(data.message||'Il servizio locale non è disponibile.');
        }
        status.textContent=data.message||(data.paired===false?'Associa il Desktop Agent in STRUMENTI → FOG DESKTOP PILOT.':!data.supported?'Ponte diretto disponibile solo su Windows desktop.':data.windowFound?'Finestra MorseChat pronta.':'Apri una sola finestra MorseChat.');
        return data;
      } catch(error) { status.textContent='Ponte desktop non collegato. Avvia AVVIA-AGENTE-DESKTOP.bat e verifica l’associazione in FOG DESKTOP PILOT. ('+String(error.message||error).slice(0,140)+')'; return null; }
    };
    state.morsechat={dispose:()=>{void stopRx();if(window.JarvisMorseChat)window.JarvisMorseChat=null;}};
    await checkBridge();
  }

  const MORSE_MAP = {
    A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',
    '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.','&':'.-...',"'":'.----.','@':'.--.-.','!':'-.-.--','(':'-.--.',')':'-.--.-',':':'---...',',':'--..--','=':'-...-','-':'-....-','+':'.-.-.','"':'.-..-.','?':'..--..','/':'-..-.',';':'-.-.-.','_':'..--.-','.':'.-.-.-'
  };

  async function renderReasoningLab(body) {
    const form = box(body, 'ANALISI STRUTTURATA');
    const goal = addField(form, 'DOMANDA / DECISIONE', nodeArea('Descrivi la decisione o il problema da analizzare…'));
    const constraints = addField(form, 'VINCOLI E CRITERI', nodeArea('Budget, requisiti, tempi, criteri di confronto…'));
    const output = box(body, 'RISULTATO');
    const result = el('pre', { class: 'prime-workspace-item' }, 'Nessuna analisi eseguita.'); output.append(result);
    let last = '';
    form.append(button('ANALIZZA CON AI', async () => {
      if (goal.value.trim().length < 8) throw new Error('Descrivi una domanda di almeno 8 caratteri.');
      notice('Analisi in corso con il provider AI selezionato…');
      last = await askPrimeAI('Sei FOG REASONING LAB. Rispondi in italiano con: problema, ipotesi, 2-3 opzioni, vantaggi, limiti, rischi non tecnici, dati mancanti e prossimi controlli. Non inventare verifiche, non eseguire azioni e dichiara l’incertezza.', 'DOMANDA: ' + goal.value.trim() + '\nVINCOLI: ' + constraints.value.trim());
      result.textContent = last; notice('Analisi completata. Nessuna operazione esterna è stata eseguita.');
    }));
    output.append(button('SALVA IN FOG KNOWLEDGE', async () => { if (!last) throw new Error('Prima esegui un’analisi.'); await save({ kind: 'knowledge', title: 'Reasoning · ' + goal.value.trim().slice(0, 100), content: last, meta: { source: 'fog-reasoning-lab' } }); notice('Analisi salvata in Fog Knowledge.'); }));
  }
  async function renderMemoryGraph(body) {
    const panel = box(body, 'GRAFO DELLE MEMORIE');
    const results = el('div', { class: 'prime-workspace-list' }); panel.append(results);
    const items = (await list('memory')).slice(0, 14);
    if (!items.length) { results.append(el('p', {}, 'Non ci sono ancora memorie da visualizzare. Aggiungi elementi in Fog Memory.')); return; }
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 760 520'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Grafo lessicale delle memorie'); svg.classList.add('prime-workspace-chart');
    const cx=380, cy=255, radius=185; const points=items.map((item,index)=>({item,x:cx+Math.cos(index/items.length*Math.PI*2)*radius,y:cy+Math.sin(index/items.length*Math.PI*2)*radius}));
    const tokens = item => new Set((String(item.title+' '+item.content).toLocaleLowerCase('it-IT').match(/[a-zàèéìòù0-9]{4,}/g)||[]).filter(token=>!['della','delle','dello','questo','questa','progetto','jarvis','foglabs','sono','come','dopo','dalla'].includes(token)));
    const tokenSets=points.map(point=>tokens(point.item));
    for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
      const common=[...tokenSets[i]].filter(token=>tokenSets[j].has(token));
      if(common.length){const line=document.createElementNS(svgNS,'line');line.setAttribute('x1',points[i].x);line.setAttribute('y1',points[i].y);line.setAttribute('x2',points[j].x);line.setAttribute('y2',points[j].y);line.setAttribute('stroke','#9a7444');line.setAttribute('stroke-opacity',String(Math.min(.65,.16+common.length*.09)));line.setAttribute('stroke-width',String(Math.min(4,1+common.length*.4)));svg.append(line);}
    }
    for(const point of points){
      const circle=document.createElementNS(svgNS,'circle');circle.setAttribute('cx',point.x);circle.setAttribute('cy',point.y);circle.setAttribute('r','13');circle.setAttribute('fill','#c78c42');circle.setAttribute('stroke','#ffe0a6');circle.setAttribute('stroke-width','1.5');svg.append(circle);
      const text=document.createElementNS(svgNS,'text');text.setAttribute('x',point.x);text.setAttribute('y',point.y+29);text.setAttribute('text-anchor','middle');text.setAttribute('fill','#e7d2b2');text.setAttribute('font-size','10');text.textContent=String(point.item.title||'Memoria').slice(0,25);svg.append(text);
    }
    results.append(svg,el('p',{},items.length+' memorie visualizzate. I collegamenti sono basati su parole condivise, non su embeddings o relazioni semantiche certificate.'));
  }
  async function renderSimulator(body) {
    const form = box(body, 'OSCILLATORE MASSA – MOLLA SMORZATO');
    const mass = addField(form, 'MASSA (KG)', nodeInput('1.0', '1.0', 'number'));
    const stiffness = addField(form, 'RIGIDEZZA K (N/M)', nodeInput('20', '20', 'number'));
    const damping = addField(form, 'SMORZAMENTO C (N·S/M)', nodeInput('0.4', '0.4', 'number'));
    const displacement = addField(form, 'SPOSTAMENTO INIZIALE (MM)', nodeInput('50', '50', 'number'));
    const output = box(body, 'RISULTATO E GRAFICO');
    const run = () => {
      const m = Number(mass.value), k = Number(stiffness.value), c = Number(damping.value), x0 = Number(displacement.value) / 1000;
      if (!(m > 0 && m <= 10000 && k > 0 && k <= 1e7 && c >= 0 && c <= 1e6 && Math.abs(x0) <= 5)) throw new Error('Parametri fuori intervallo. Verifica massa, rigidezza, smorzamento e spostamento.');
      const dt = 0.005, total = 5, samples = []; let x = x0, v = 0, peak = 0;
      for (let t = 0; t <= total; t += dt) { const a = -(k / m) * x - (c / m) * v; v += a * dt; x += v * dt; samples.push({ t, x }); peak = Math.max(peak, Math.abs(x)); }
      const omega = Math.sqrt(k / m), freq = omega / (2 * Math.PI), maxAbs = Math.max(0.001, peak);
      output.replaceChildren(el('p', {}, `Frequenza naturale non smorzata: ${freq.toFixed(3)} Hz · Spostamento massimo simulato: ${(maxAbs * 1000).toFixed(2)} mm · Passo numerico: ${dt} s`));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 720 240'); svg.setAttribute('class', 'prime-workspace-chart');
      const path = document.createElementNS(svg.namespaceURI, 'polyline'); path.setAttribute('fill', 'none'); path.setAttribute('stroke', '#e3ad60'); path.setAttribute('stroke-width', '2');
      const points = samples.filter((_, i) => i % 8 === 0).map(p => `${20 + p.t / total * 680},${120 - p.x / maxAbs * 90}`).join(' '); path.setAttribute('points', points); svg.append(path); output.append(svg);
      const csv = 'time_s,displacement_m\n' + samples.filter((_, i) => i % 10 === 0).map(p => p.t.toFixed(3) + ',' + p.x.toFixed(6)).join('\n');
      output.append(button('ESPORTA DATI CSV', () => downloadText('fog-simulator.csv', csv, 'text/csv')));
    };
    form.append(button('ESEGUI SIMULAZIONE', run)); run();
  }
  function downloadText(name, text, type = 'text/plain') {
    const url = URL.createObjectURL(new Blob([text], { type })); const a = el('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  async function renderDesign(body) {
    const form = box(body, 'TAVOLA VETTORIALE');
    const title = addField(form, 'TITOLO', nodeInput('FOGLABS / DESIGN', state.pendingDesignTitle || 'FOGLABS / DESIGN'));
    state.pendingDesignTitle = '';
    const subtitle = addField(form, 'SOTTOTITOLO', nodeInput('Testo secondario', 'JARVIS PRIME · CONCEPT'));
    const color = addField(form, 'COLORE ACCENTO', nodeInput('#dca45f', '#dca45f', 'color'));
    const shape = el('select', { class: 'prime-workspace-input' }); for (const [value, label] of [['ring', 'Anello'], ['circle', 'Cerchio'], ['hex', 'Esagono'], ['rect', 'Rettangolo']]) shape.append(el('option', { value }, label)); addField(form, 'FORMA', shape);
    const preview = el('div', { class: 'prime-workspace-preview' }); body.append(preview);
    let currentSvg = '';
    const render = () => {
      const doc = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); doc.setAttribute('viewBox', '0 0 900 520');
      const bg = document.createElementNS(doc.namespaceURI, 'rect'); bg.setAttribute('width', '900'); bg.setAttribute('height', '520'); bg.setAttribute('fill', '#0b0b0b'); doc.append(bg);
      const drawShape = (tag, attrs) => { const n = document.createElementNS(doc.namespaceURI, tag); Object.entries(attrs).forEach(([key, val]) => n.setAttribute(key, val)); n.setAttribute('stroke', color.value); n.setAttribute('fill', 'none'); n.setAttribute('stroke-width', '3'); doc.append(n); };
      if (shape.value === 'ring') { drawShape('circle', { cx: 450, cy: 205, r: 110 }); drawShape('ellipse', { cx: 450, cy: 205, rx: 175, ry: 48, transform: 'rotate(-22 450 205)' }); }
      else if (shape.value === 'circle') drawShape('circle', { cx: 450, cy: 205, r: 110 });
      else if (shape.value === 'hex') drawShape('polygon', { points: '450,85 555,145 555,265 450,325 345,265 345,145' });
      else drawShape('rect', { x: 320, y: 105, width: 260, height: 200, rx: 18 });
      const textNode = document.createElementNS(doc.namespaceURI, 'text'); textNode.setAttribute('x', '450'); textNode.setAttribute('y', '400'); textNode.setAttribute('fill', '#f4dfbf'); textNode.setAttribute('text-anchor', 'middle'); textNode.setAttribute('font-family', 'Arial'); textNode.setAttribute('font-size', '36'); textNode.textContent = title.value.slice(0, 80); doc.append(textNode);
      const sub = document.createElementNS(doc.namespaceURI, 'text'); sub.setAttribute('x', '450'); sub.setAttribute('y', '445'); sub.setAttribute('fill', color.value); sub.setAttribute('text-anchor', 'middle'); sub.setAttribute('font-family', 'monospace'); sub.setAttribute('font-size', '17'); sub.textContent = subtitle.value.slice(0, 120); doc.append(sub);
      currentSvg = new XMLSerializer().serializeToString(doc); preview.replaceChildren(doc);
    };
    [title, subtitle, color, shape].forEach(input => input.addEventListener('input', render));
    form.append(button('AGGIORNA ANTEPRIMA', render), button('ESPORTA SVG', () => downloadText('foglabs-design.svg', currentSvg, 'image/svg+xml')));
    form.append(button('SALVA NELLA KNOWLEDGE BASE', async () => { await save({ kind: 'knowledge', title: title.value.trim() || 'Design SVG', content: currentSvg, meta: { format: 'image/svg+xml' } }); notice('Tavola SVG salvata nella knowledge base.'); })); render();
  }
  function downloadBlob(name, blob) {
    const url = URL.createObjectURL(blob); const a = el('a', { href: url, download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function renderCadLab(body) {
    const help = box(body, 'FOG CAD LAB · MODELLAZIONE PARAMETRICA');
    help.append(el('p', {}, 'Crea solidi parametrici, selezionali, modifica dimensioni e trasformazioni, salva il progetto su D1 ed esporta STL o GLB. Unità di lavoro: millimetri. Non include ancora vincoli di schizzo, operazioni booleane o assiemi cinematici. Con la videocamera attiva puoi spostare, ruotare e scalare il solido selezionato con le mani.'));
    const layout = el('div', { class: 'prime-cad-layout' }); body.append(layout);
    const stageBox = box(layout, 'SCENA 3D');
    const stage = el('div', { class: 'prime-cad-stage' }); stageBox.append(stage);
    const stageStatus = el('p', {}, 'Inizializzazione motore 3D…'); stageBox.append(stageStatus);
    const tools = box(layout, 'STRUMENTI CAD'); tools.classList.add('prime-cad-tools');
    const projectName = addField(tools, 'NOME PROGETTO', nodeInput('Es. Supporto sensore', 'Nuovo progetto CAD'));
    const primitive = el('select', { class: 'prime-workspace-input' });
    for (const [v, label] of [['box','Parallelepipedo'],['cylinder','Cilindro'],['sphere','Sfera'],['cone','Cono'],['torus','Toro']]) primitive.append(el('option', { value:v }, label));
    addField(tools, 'NUOVO SOLIDO', primitive);
    const dimA = addField(tools, 'DIMENSIONE A (MM)', nodeInput('30', '30', 'number'));
    const dimB = addField(tools, 'DIMENSIONE B (MM)', nodeInput('30', '30', 'number'));
    const dimC = addField(tools, 'DIMENSIONE C (MM)', nodeInput('30', '30', 'number'));
    const color = addField(tools, 'MATERIALE / COLORE', nodeInput('#dca45f', '#dca45f', 'color'));
    const addRow = el('div', { class: 'prime-cad-toolbar' }); tools.append(addRow);
    const addButton = button('AGGIUNGI SOLIDO', () => addPrimitive(primitive.value)); addRow.append(addButton);
    const partSelect = el('select', { class: 'prime-workspace-input' }); addField(tools, 'SOLIDO SELEZIONATO', partSelect);
    const partName = addField(tools, 'NOME SOLIDO', nodeInput('Componente', 'Componente'));
    const px = addField(tools, 'POSIZIONE X (MM)', nodeInput('0','0','number'));
    const py = addField(tools, 'POSIZIONE Y (MM)', nodeInput('0','0','number'));
    const pz = addField(tools, 'POSIZIONE Z (MM)', nodeInput('0','0','number'));
    const rx = addField(tools, 'ROTAZIONE X (GRADI)', nodeInput('0','0','number'));
    const ry = addField(tools, 'ROTAZIONE Y (GRADI)', nodeInput('0','0','number'));
    const rz = addField(tools, 'ROTAZIONE Z (GRADI)', nodeInput('0','0','number'));
    const scale = addField(tools, 'SCALA UNIFORME', nodeInput('1','1','number'));
    const transformRow = el('div', { class: 'prime-cad-toolbar' }); tools.append(transformRow);
    transformRow.append(button('APPLICA MODIFICHE', applySelected), button('DUPLICA', duplicateSelected), button('ELIMINA', deleteSelected));
    const viewRow = el('div', { class: 'prime-cad-toolbar' }); tools.append(viewRow);
    viewRow.append(button('CENTRA SCENA', frameScene), button('GRIGLIA ON/OFF', toggleGrid), button('WIRE ON/OFF', toggleWire), button('SCREENSHOT', screenshot));
    const assemblyRow=el('div',{class:'prime-cad-toolbar'});tools.append(assemblyRow);const assemblySliderControl=el('input',{type:'range',min:0,max:100,value:0,class:'prime-tool-range'});assemblySliderControl.setAttribute('aria-label','Esplosione assieme CAD');addField(assemblyRow,'ESPLOSIONE ASSIEME · 0% ↔ 100%',assemblySliderControl);assemblyRow.append(button('ESPLODI ASSIEME',()=>animateAssembly(82)),button('RICOMPONI',()=>animateAssembly(0)));
    const handRow = el('div', { class: 'prime-cad-toolbar' }); tools.append(handRow);
    const handControlButton = button('CONTROLLO MANI · OFF', toggleHandControl); handRow.append(handControlButton);
    const handHelp = el('p', { class: 'prime-cad-hand-hint' }, 'CAMERA: in attesa · PINZA = SPOSTA · PALMO = RUOTA · DUE MANI APERTE = SCALA'); tools.append(handHelp);
    const projectBox = box(body, 'PROGETTI CAD SALVATI');
    const projectSelect = el('select', { class: 'prime-workspace-input' }); projectSelect.append(el('option', { value:'' }, 'Seleziona un progetto salvato…')); projectBox.append(projectSelect);
    const projectRow = el('div', { class: 'prime-cad-toolbar' }); projectBox.append(projectRow);
    const exportRow = el('div', { class: 'prime-cad-toolbar' }); projectBox.append(exportRow);
    let THREE, OrbitControls, STLExporter, GLTFExporter, renderer, controls, scene, camera, modelRoot, grid, axes, observer, assemblySlider=assemblySliderControl, assemblyAnimation=0, assemblyFactor=0;
    let parts = [], selectedId = '', serial = 0, wire = false, disposed = false, savedId = '', assemblyBases=new Map();
    let cameraLive=!!window.__jarvisCameraActive,handControlEnabled=cameraLive,handControlManuallyDisabled=false,handMode='',handAnchor=null,lastHandUiUpdate=0,lastHandStatusUpdate=0;
    const makeId = () => 'cad-' + crypto.randomUUID();
    const selected = () => parts.find(item => item.userData.cadId === selectedId) || null;
    function updateAssemblyExplode(){
      assemblyFactor=Math.max(0,Math.min(1,Number(assemblySlider?.value||0)/100));if(!THREE||!parts.length)return;
      const bases=parts.map(part=>assemblyBases.get(part.userData.cadId)||part.position.clone());const center=bases.reduce((sum,pos)=>sum.add(pos),new THREE.Vector3()).multiplyScalar(1/bases.length);
      parts.forEach((part,index)=>{const base=bases[index],direction=base.clone().sub(center);if(direction.length()<.001){const y=1-2*(index+.5)/parts.length,r=Math.sqrt(Math.max(0,1-y*y)),a=index*2.399963229728653;direction.set(Math.cos(a)*r,y,Math.sin(a)*r);}direction.normalize();const dims=part.userData.cadParams||{a:30,b:30,c:30};const distance=Math.max(dims.a||30,dims.b||30,dims.c||30)*.9+12;part.position.copy(base).addScaledVector(direction,distance*assemblyFactor);});
      if(renderer&&scene&&camera)renderer.render(scene,camera);
    }
    function clearAssemblyExplode(){if(assemblyAnimation)cancelAnimationFrame(assemblyAnimation);assemblyAnimation=0;if(assemblySlider)assemblySlider.value='0';assemblyFactor=0;for(const part of parts){const base=assemblyBases.get(part.userData.cadId);if(base)part.position.copy(base);}if(renderer&&scene&&camera)renderer.render(scene,camera);}
    function animateAssembly(target){if(assemblyAnimation)cancelAnimationFrame(assemblyAnimation);const from=Number(assemblySlider?.value||0),to=Math.max(0,Math.min(100,Number(target)||0)),started=performance.now(),duration=560;const step=now=>{const t=Math.min(1,(now-started)/duration),ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;if(assemblySlider){assemblySlider.value=String(Math.round(from+(to-from)*ease));updateAssemblyExplode();}if(t<1)assemblyAnimation=requestAnimationFrame(step);else assemblyAnimation=0;};assemblyAnimation=requestAnimationFrame(step);}
    const geometryFor = (type, p) => {
      const a = p.a, b = p.b, c = p.c;
      if (type === 'box') return new THREE.BoxGeometry(a,b,c);
      if (type === 'cylinder') return new THREE.CylinderGeometry(a/2,a/2,b,48);
      if (type === 'sphere') return new THREE.SphereGeometry(a/2,48,32);
      if (type === 'cone') return new THREE.ConeGeometry(a/2,b,48);
      if (type === 'torus') return new THREE.TorusGeometry(a/2,Math.max(0.5,Math.min(b/2,a*.22)),16,64);
      throw new Error('Solido non supportato.');
    };
    const parameters = () => {
      const p = {a:Number(dimA.value),b:Number(dimB.value),c:Number(dimC.value)};
      if (!Object.values(p).every(v=>Number.isFinite(v)&&v>=0.5&&v<=10000)) throw new Error('Dimensioni non valide: usa valori da 0,5 a 10.000 mm.');
      return p;
    };
    const colorValid = () => /^#[0-9a-f]{6}$/i.test(color.value) ? color.value : '#dca45f';
    function updateSelect() {
      const current = selectedId; partSelect.replaceChildren();
      for (const part of parts) partSelect.append(el('option',{value:part.userData.cadId},part.userData.cadName));
      partSelect.value = current;
      const listBox = $('primeCadPartList'); if (listBox) listBox.replaceChildren();
    }
    function syncFields(part) {
      if (!part) return;
      dimA.value=String(part.userData.cadParams.a); dimB.value=String(part.userData.cadParams.b); dimC.value=String(part.userData.cadParams.c);
      color.value=part.userData.cadColor; partName.value=part.userData.cadName;
      px.value=part.position.x.toFixed(2); py.value=part.position.y.toFixed(2); pz.value=part.position.z.toFixed(2);
      rx.value=THREE.MathUtils.radToDeg(part.rotation.x).toFixed(1); ry.value=THREE.MathUtils.radToDeg(part.rotation.y).toFixed(1); rz.value=THREE.MathUtils.radToDeg(part.rotation.z).toFixed(1);
      scale.value=String(Number(part.scale.x.toFixed(3)));
      partSelect.value=part.userData.cadId;
    }
    function addPrimitive(type, params = null, saved = null) {
      clearAssemblyExplode();const p = params || parameters();
      const mesh = new THREE.Mesh(geometryFor(type,p),new THREE.MeshStandardMaterial({color:saved?.color||colorValid(),metalness:.32,roughness:.38}));
      mesh.name = saved?.name || (type.toUpperCase()+'-'+(++serial));
      mesh.userData = {cadId:saved?.id||makeId(),cadName:mesh.name,cadType:type,cadParams:{...p},cadColor:saved?.color||colorValid()};
      if (saved?.transform) {
        mesh.position.set(...saved.transform.position); mesh.rotation.set(...saved.transform.rotation); mesh.scale.setScalar(saved.transform.scale||1);
      } else mesh.position.set((parts.length%4-1.5)*55,0,Math.floor(parts.length/4)*55);
      modelRoot.add(mesh); parts.push(mesh); assemblyBases.set(mesh.userData.cadId,mesh.position.clone());selectedId=mesh.userData.cadId; updateSelect(); syncFields(mesh); stageStatus.textContent=parts.length+' solidi nella scena · unità mm';
      return mesh;
    }
    function applySelected() {
      clearAssemblyExplode();const part=selected(); if(!part)throw new Error('Seleziona un solido.');
      const p=parameters(), values=[px.value,py.value,pz.value,rx.value,ry.value,rz.value,scale.value].map(Number);
      if(!values.every(Number.isFinite)||values.slice(0,3).some(v=>Math.abs(v)>100000)||values.slice(3,6).some(v=>Math.abs(v)>36000)||values[6]<=0||values[6]>1000)throw new Error('Trasformazione non valida.');
      part.geometry.dispose(); part.geometry=geometryFor(part.userData.cadType,p);
      part.material.color.set(colorValid()); part.userData.cadParams=p; part.userData.cadColor=colorValid();
      part.userData.cadName=partName.value.trim().slice(0,64)||part.userData.cadName;part.name=part.userData.cadName;
      part.position.set(values[0],values[1],values[2]);assemblyBases.set(part.userData.cadId,part.position.clone());part.rotation.set(...values.slice(3,6).map(THREE.MathUtils.degToRad));part.scale.setScalar(values[6]);
      updateSelect();syncFields(part);stageStatus.textContent='Componente aggiornato · '+part.name;renderer.render(scene,camera);
    }
    function deleteSelected() {
      clearAssemblyExplode();const part=selected();if(!part)throw new Error('Nessun solido selezionato.');modelRoot.remove(part);part.geometry.dispose();part.material.dispose();assemblyBases.delete(part.userData.cadId);parts=parts.filter(p=>p!==part);selectedId=parts.at(-1)?.userData.cadId||'';updateSelect();syncFields(selected());stageStatus.textContent='Componente eliminato · '+parts.length+' solidi rimanenti';renderer.render(scene,camera);
    }
    function duplicateSelected() {
      clearAssemblyExplode();const part=selected();if(!part)throw new Error('Seleziona un solido da duplicare.');
      const spec=serializePart(part);spec.id=makeId();spec.name=part.userData.cadName+' COPIA';spec.transform.position[0]+=part.userData.cadParams.a+10;addPrimitive(spec.type,spec.params,spec);stageStatus.textContent='Componente duplicato.';
    }
    function serializePart(part) { const base=assemblyBases.get(part.userData.cadId)||part.position;return {id:part.userData.cadId,name:part.userData.cadName,type:part.userData.cadType,params:{...part.userData.cadParams},color:part.userData.cadColor,transform:{position:base.toArray(),rotation:part.rotation.toArray().slice(0,3),scale:part.scale.x}}; }
    function frameScene() {
      if(!parts.length){camera.position.set(260,220,320);camera.near=.1;camera.far=10000;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.update();return;}
      modelRoot.updateMatrixWorld(true);
      const bounds=new THREE.Box3().setFromObject(modelRoot);if(bounds.isEmpty())return;
      const sphere=bounds.getBoundingSphere(new THREE.Sphere()),center=sphere.center,radius=Math.max(sphere.radius,15);
      const verticalFov=THREE.MathUtils.degToRad(camera.fov),horizontalFov=2*Math.atan(Math.tan(verticalFov/2)*Math.max(camera.aspect,.1));
      const limitingFov=Math.max(.1,Math.min(verticalFov,horizontalFov));
      const distance=(radius/Math.sin(limitingFov/2))*1.28;
      camera.position.copy(center).add(new THREE.Vector3(distance*.78,distance*.62,distance));
      camera.near=Math.max(.01,distance/10000);camera.far=Math.max(10000,distance*25);camera.updateProjectionMatrix();
      controls.target.copy(center);controls.minDistance=Math.max(.1,radius*.08);controls.maxDistance=Math.max(1000,distance*12);controls.update();
      grid.position.y=bounds.min.y-.25;
    }
    function toggleGrid(){grid.visible=!grid.visible;stageStatus.textContent='Griglia '+(grid.visible?'attiva':'nascosta');}
    function toggleWire(){wire=!wire;for(const part of parts)part.material.wireframe=wire;stageStatus.textContent='Wireframe '+(wire?'attivo':'disattivato');}
    function screenshot(){renderer.domElement.toBlob(blob=>{if(blob)downloadBlob('foglabs-cad-preview.png',blob);else notice('Screenshot non disponibile.',true);},'image/png');}
    async function saveProject(){
      if(!parts.length)throw new Error('Aggiungi almeno un solido prima di salvare.');
      const data={format:'FOGLABS-CAD-PROJECT',version:1,units:'mm',objects:parts.map(serializePart)};
      const content=JSON.stringify(data);if(content.length>95000)throw new Error('Progetto troppo grande per D1. Esporta il progetto GLB per conservare la scena.');
      const item=await save({...(savedId?{id:savedId}:{}),kind:'knowledge',title:'CAD LAB · '+(projectName.value.trim()||'Progetto senza nome'),content,meta:{app:'Fog CAD Lab',format:'application/vnd.foglabs.cad+json',version:1,objectCount:parts.length}});
      savedId=item.id;notice('Progetto CAD salvato in Fog Knowledge / D1.');await refreshProjects();return item;
    }
    async function refreshProjects(){
      projectSelect.replaceChildren(el('option',{value:''},'Seleziona un progetto salvato…'));
      const items=await list('knowledge');
      for(const item of items.filter(x=>x.meta?.app==='Fog CAD Lab'&&x.meta?.format==='application/vnd.foglabs.cad+json'))projectSelect.append(el('option',{value:item.id},item.title));
    }
    async function loadProject(){
      if(!projectSelect.value)throw new Error('Seleziona un progetto CAD salvato.');
      const items=await list('knowledge');const item=items.find(x=>x.id===projectSelect.value);if(!item)throw new Error('Progetto non trovato.');
      const data=JSON.parse(item.content);if(data.format!=='FOGLABS-CAD-PROJECT'||data.version!==1||!Array.isArray(data.objects)||data.objects.length>80)throw new Error('Formato progetto CAD non valido.');
      clearAssemblyExplode();for(const part of [...parts]){modelRoot.remove(part);part.geometry.dispose();part.material.dispose();}parts=[];assemblyBases.clear();selectedId='';
      for(const spec of data.objects){if(!['box','cylinder','sphere','cone','torus'].includes(spec.type))continue;addPrimitive(spec.type,spec.params,spec);}
      savedId=item.id;projectName.value=item.title.replace(/^CAD LAB · /,'');frameScene();notice('Progetto CAD caricato · '+parts.length+' solidi.');
    }
    function moveSelected(axis, delta) {
      clearAssemblyExplode();const part=selected();if(!part)throw new Error('Seleziona un solido.');
      if(!['x','y','z'].includes(axis)||!Number.isFinite(delta)||Math.abs(delta)>10000)throw new Error('Spostamento non valido.');
      part.position[axis]+=delta;assemblyBases.set(part.userData.cadId,part.position.clone());syncFields(part);renderer.render(scene,camera);stageStatus.textContent='Spostato '+part.name+' · '+axis.toUpperCase()+' '+delta+' mm';
    }
    function setDimensions(a,b,c) {
      const part=selected();if(!part)throw new Error('Seleziona un solido.');
      dimA.value=String(a);dimB.value=String(b);dimC.value=String(c);applySelected();
    }
    function setMaterial(name) {
      const part=selected();if(!part)throw new Error('Seleziona un solido.');
      const palette={ambra:'#dca45f',oro:'#f0bd70',bronzo:'#a87435',sabbia:'#e8c58d',avorio:'#f6e8cc',grafite:'#44403a'};
      const hex=palette[String(name||'').toLocaleLowerCase('it-IT')];if(!hex)throw new Error('Colore non riconosciuto.');
      color.value=hex;part.material.color.set(hex);part.userData.cadColor=hex;renderer.render(scene,camera);stageStatus.textContent='Materiale '+name+' applicato a '+part.name;
    }
    function exportSTL(){if(!parts.length)throw new Error('La scena è vuota.');const previous=assemblyFactor;clearAssemblyExplode();try{const data=new STLExporter().parse(modelRoot,{binary:true});downloadBlob((projectName.value.trim()||'foglabs-model').replace(/[^a-z0-9_-]+/gi,'-')+'.stl',new Blob([data],{type:'model/stl'}));notice('Esportazione STL completata in configurazione assemblata.');}finally{if(assemblySlider){assemblySlider.value=String(Math.round(previous*100));updateAssemblyExplode();}}}
    async function exportGLB(){if(!parts.length)throw new Error('La scena è vuota.');const previous=assemblyFactor;clearAssemblyExplode();try{const exporter=new GLTFExporter();const result=await new Promise((resolve,reject)=>exporter.parse(modelRoot,resolve,reject,{binary:true,onlyVisible:true}));const blob=new Blob([result],{type:'model/gltf-binary'});downloadBlob((projectName.value.trim()||'foglabs-model').replace(/[^a-z0-9_-]+/gi,'-')+'.glb',blob);notice('Modello GLB esportato in configurazione assemblata.');}finally{if(assemblySlider){assemblySlider.value=String(Math.round(previous*100));updateAssemblyExplode();}}}
    function updateHandButton(){
      const buttonText='CONTROLLO MANI · '+(handControlEnabled?'ATTIVO':'OFF');
      if(handControlButton.textContent!==buttonText)handControlButton.textContent=buttonText;
      handControlButton.dataset.state=handControlEnabled?'active':'idle';
      const hintText=!cameraLive?'CAMERA SPENTA · DI’ “JARVIS, ATTIVA LA CAMERA” · PINZA = SPOSTA · PALMO = RUOTA · DUE MANI = SCALA':handControlEnabled?'CAMERA ATTIVA · PINZA = SPOSTA · PALMO APERTO = RUOTA · DUE MANI APERTE = SCALA':'CAMERA ATTIVA · CONTROLLO MANI IN PAUSA · PREMI PER RIATTIVARE';
      if(handHelp.textContent!==hintText)handHelp.textContent=hintText;
      window.__jarvisCadHandControlActive=!!(cameraLive&&handControlEnabled);
    }
    function toggleHandControl(){
      if(!cameraLive){notice('Prima attiva la videocamera dicendo «Jarvis, attiva la camera».',true);return;}
      handControlEnabled=!handControlEnabled;handControlManuallyDisabled=!handControlEnabled;handMode='';handAnchor=null;updateHandButton();
      stageStatus.textContent=handControlEnabled?'CONTROLLO MANI ATTIVO · PINZA SPOSTA · PALMO RUOTA · DUE MANI SCALA':'CONTROLLO MANI IN PAUSA';
    }
    const handPointDistance=(a,b)=>Math.hypot(Number(a?.x||0)-Number(b?.x||0),Number(a?.y||0)-Number(b?.y||0));
    function cadHandCenter(hand){const ids=[0,5,9,13,17];let x=0,y=0;for(const id of ids){x+=Number(hand[id]?.x||0);y+=Number(hand[id]?.y||0);}return{x:1-x/ids.length,y:y/ids.length};}
    function cadHandOpen(hand){if(!Array.isArray(hand)||hand.length<21)return false;const wrist=hand[0];let extended=0;for(const [tip,pip] of [[8,6],[12,10],[16,14],[20,18]])if(handPointDistance(hand[tip],wrist)>handPointDistance(hand[pip],wrist)*1.12)extended++;return extended>=3;}
    function cadHandPinch(hand){return Array.isArray(hand)&&hand.length>=21&&handPointDistance(hand[4],hand[8])<.065;}
    function updateCadHandControl(event){
      if(disposed)return;
      const detail=event?.detail||{},wasLive=cameraLive;cameraLive=detail.cameraActive===true;
      if(!cameraLive){handControlEnabled=false;handControlManuallyDisabled=false;handMode='';handAnchor=null;updateHandButton();return;}
      if(!wasLive&&!handControlManuallyDisabled)handControlEnabled=true;
      updateHandButton();
      if(!handControlEnabled)return;
      if(assemblyFactor>0){clearAssemblyExplode();handMode='';handAnchor=null;}
      const hands=(Array.isArray(detail.hands)?detail.hands:[]).filter(hand=>Array.isArray(hand)&&hand.length>=21),part=selected();
      if(!part){handMode='';handAnchor=null;return;}
      const now=performance.now();
      // Two open hands: change uniform scale using the distance between palms.
      if(hands.length>=2&&cadHandOpen(hands[0])&&cadHandOpen(hands[1])&&!cadHandPinch(hands[0])&&!cadHandPinch(hands[1])){
        const a=cadHandCenter(hands[0]),b=cadHandCenter(hands[1]),distance=Math.max(.08,Math.hypot(a.x-b.x,a.y-b.y));
        if(handMode!=='scale'||handAnchor?.part!==part){handMode='scale';handAnchor={part,startDistance:distance,startScale:part.scale.x};}
        else{const next=THREE.MathUtils.clamp(handAnchor.startScale*(distance/handAnchor.startDistance),.15,8);part.scale.setScalar(part.scale.x+(next-part.scale.x)*.38);}
      }else if(hands.length){
        const hand=hands[0],center=cadHandCenter(hand);
        if(cadHandPinch(hand)){
          if(handMode!=='move'||handAnchor?.part!==part){handMode='move';handAnchor={part,center,position:part.position.clone(),span:Math.max(part.userData.cadParams.a,part.userData.cadParams.b,part.userData.cadParams.c,20)};}
          else{const factor=handAnchor.span*4.2,targetX=THREE.MathUtils.clamp(handAnchor.position.x+(center.x-handAnchor.center.x)*factor,-100000,100000),targetY=THREE.MathUtils.clamp(handAnchor.position.y-(center.y-handAnchor.center.y)*factor,-100000,100000);part.position.x+=(targetX-part.position.x)*.42;part.position.y+=(targetY-part.position.y)*.42;}
        }else if(cadHandOpen(hand)){
          if(handMode!=='rotate'||handAnchor?.part!==part){handMode='rotate';handAnchor={part,center,rotation:part.rotation.clone()};}
          else{const targetY=handAnchor.rotation.y+(center.x-handAnchor.center.x)*Math.PI*2.2,targetX=THREE.MathUtils.clamp(handAnchor.rotation.x+(center.y-handAnchor.center.y)*Math.PI*1.7,-Math.PI*2,Math.PI*2);part.rotation.y+=(targetY-part.rotation.y)*.38;part.rotation.x+=(targetX-part.rotation.x)*.38;}
        }else{handMode='';handAnchor=null;}
      }else{handMode='';handAnchor=null;}
      if(handMode){
        assemblyBases.set(part.userData.cadId,part.position.clone());
        if(now-lastHandUiUpdate>90){syncFields(part);lastHandUiUpdate=now;}
        if(now-lastHandStatusUpdate>350){const label=handMode==='move'?'PINZA · SPOSTAMENTO':handMode==='rotate'?'PALMO APERTO · ROTAZIONE':'DUE MANI · SCALA';stageStatus.textContent='GESTIONE MANI · '+label+' · '+part.name;lastHandStatusUpdate=now;}
      }
    }
    const cadHandListener=event=>updateCadHandControl(event);
    window.addEventListener('jarvis:hand-landmarks',cadHandListener);
    function disposeCadHandControl(){window.removeEventListener('jarvis:hand-landmarks',cadHandListener);window.__jarvisCadHandControlActive=false;handControlEnabled=false;handMode='';handAnchor=null;}
    try {
      [THREE,{OrbitControls},{STLExporter},{GLTFExporter}]=await Promise.all([
        import('three'),import('three/addons/controls/OrbitControls.js'),import('three/addons/exporters/STLExporter.js'),import('three/addons/exporters/GLTFExporter.js')
      ]);
    } catch(error) { stageStatus.textContent='MOTORE 3D NON DISPONIBILE';notice('Non riesco a caricare Three.js dal CDN. Verifica la connessione e la Content Security Policy. '+String(error?.message||error).slice(0,180),true);return; }
    try {
      scene=new THREE.Scene();scene.background=new THREE.Color(state.surface==='foglab'?0x030303:0x090d13);camera=new THREE.PerspectiveCamera(48,1,.1,100000);camera.position.set(260,220,320);
      renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));renderer.setSize(stage.clientWidth||640,stage.clientHeight||440,false);renderer.outputColorSpace=THREE.SRGBColorSpace;stage.append(renderer.domElement);
      controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;
      scene.add(new THREE.HemisphereLight(0xffe6c1,0x263344,2.1));const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(250,400,300);scene.add(key);const fill=new THREE.DirectionalLight(0xd38c42,1.1);fill.position.set(-280,160,-260);scene.add(fill);
      grid=new THREE.GridHelper(500,50,0x805b30,0x33302a);grid.position.y=-.2;scene.add(grid);axes=new THREE.AxesHelper(90);if(state.surface==='foglab')axes.visible=false;scene.add(axes);modelRoot=new THREE.Group();scene.add(modelRoot);
      observer=new ResizeObserver(()=>{if(disposed)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(parts.length)frameScene();});observer.observe(stage);
      const animate=()=>{if(disposed)return;controls.update();renderer.render(scene,camera);state.cadFrame=requestAnimationFrame(animate);};state.cadFrame=requestAnimationFrame(animate);
      addPrimitive('box',{a:30,b:30,c:30});assemblySlider.addEventListener('input',updateAssemblyExplode);frameScene();updateHandButton();
      partSelect.addEventListener('change',()=>{selectedId=partSelect.value;syncFields(selected());});
      const updateOnPrimitive=()=>{if(primitive.value==='sphere'){dimB.disabled=true;dimC.disabled=true;}else{dimB.disabled=false;dimC.disabled=false;}};primitive.addEventListener('change',updateOnPrimitive);updateOnPrimitive();
      projectRow.append(button('SALVA PROGETTO D1',saveProject),button('CARICA PROGETTO',loadProject));
      exportRow.append(button('ESPORTA STL',exportSTL),button('ESPORTA GLB',exportGLB));
      exportRow.append(button('ESPORTA JSON',()=>downloadText('foglabs-cad-project.json',JSON.stringify({format:'FOGLABS-CAD-PROJECT',version:1,units:'mm',objects:parts.map(serializePart)},null,2),'application/json')));
      try{await refreshProjects();}catch(error){notice('D1 non disponibile: puoi comunque modellare ed esportare; per salvare online configura AETHER_DB. '+error.message,true);}
      state.cad={addPrimitive,deleteSelected,duplicateSelected,saveProject,exportSTL,exportGLB,moveSelected,setDimensions,setMaterial,frameScene,setHandControlEnabled(value){handControlEnabled=!!value;handControlManuallyDisabled=!handControlEnabled;updateHandButton();},dispose(){disposed=true;disposeCadHandControl();if(assemblyAnimation)cancelAnimationFrame(assemblyAnimation);cancelAnimationFrame(state.cadFrame);observer?.disconnect();controls?.dispose();renderer?.dispose();for(const part of parts){part.geometry.dispose();part.material.dispose();}grid?.geometry?.dispose();if(Array.isArray(grid?.material))grid.material.forEach(m=>m.dispose());else grid?.material?.dispose();axes?.geometry?.dispose();renderer?.forceContextLoss?.();renderer?.domElement?.remove();}};
      stageStatus.textContent='CAD READY · primitive parametriche · '+parts.length+' solido';
    } catch(error) {stageStatus.textContent='ERRORE INIZIALIZZAZIONE CAD';notice('Inizializzazione CAD non riuscita: '+String(error?.message||error).slice(0,240),true);}
  }
  function parseDelimited(text, delimiter) {
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(quoted){if(ch==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=false;else cell+=ch;}
      else if(ch==='"'&&cell==='')quoted=true;
      else if(ch===delimiter){row.push(cell);cell='';}
      else if(ch==='\n'){row.push(cell.replace(/\r$/,''));if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
      else cell+=ch;
    }
    if(cell.length||row.length){row.push(cell.replace(/\r$/,''));if(row.some(v=>v.trim()))rows.push(row);}
    return rows;
  }
  async function renderDataLab(body) {
    const importBox=box(body,'IMPORTA DATI CSV');
    importBox.append(el('p',{},'Carica un CSV locale, visualizza un campione, seleziona le colonne per il grafico e calcola statistiche descrittive. Il file viene elaborato nel browser; il salvataggio D1 è facoltativo.'));
    const file=addField(importBox,'FILE CSV',el('input',{type:'file',accept:'.csv,.tsv,text/csv,text/tab-separated-values',class:'prime-workspace-input'}));
    const status=el('p',{},'Nessun dataset caricato.');importBox.append(status);
    const controls=box(body,'ANALISI');const xSelect=el('select',{class:'prime-workspace-input'}),ySelect=el('select',{class:'prime-workspace-input'});addField(controls,'ASSE X',xSelect);addField(controls,'VALORE NUMERICO Y',ySelect);
    const stats=box(body,'STATISTICHE DESCRITTIVE');const chartBox=box(body,'GRAFICO');const previewBox=box(body,'ANTEPRIMA DATI');
    let headers=[],rows=[],sourceName='dataset.csv',currentText='',savedId='';
    function csvCell(value){const s=String(value??'');return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}
    function renderChart(){
      stats.replaceChildren();chartBox.replaceChildren();previewBox.replaceChildren();
      if(!rows.length)return;
      const yi=headers.indexOf(ySelect.value),xi=headers.indexOf(xSelect.value);if(yi<0)throw new Error('Seleziona una colonna Y.');
      const values=rows.map(r=>Number(String(r[yi]??'').replace(',','.'))).filter(Number.isFinite);
      if(!values.length)throw new Error('La colonna Y non contiene valori numerici.');
      const sorted=[...values].sort((a,b)=>a-b),mean=values.reduce((a,b)=>a+b,0)/values.length,median=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
      for(const [label,value] of [['Valori numerici',values.length],['Minimo',Math.min(...values).toPrecision(6)],['Massimo',Math.max(...values).toPrecision(6)],['Media',mean.toPrecision(6)],['Mediana',median.toPrecision(6)]])stats.append(el('p',{},label+': '+value));
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 760 280');svg.setAttribute('class','prime-data-chart');
      for(let i=0;i<5;i++){const y=24+i*54;const line=document.createElementNS(svg.namespaceURI,'line');line.setAttribute('x1','54');line.setAttribute('x2','738');line.setAttribute('y1',String(y));line.setAttribute('y2',String(y));line.setAttribute('stroke','#35302a');svg.append(line);}
      const min=Math.min(...values),max=Math.max(...values),span=max-min||1,valid=rows.map((r,i)=>({r,i,v:Number(String(r[yi]??'').replace(',','.')),xv:xi>=0?Number(String(r[xi]??'').replace(',','.')):i})).filter(x=>Number.isFinite(x.v)).slice(0,800);
      const numericX=valid.length>0&&valid.every(item=>Number.isFinite(item.xv)),xMin=numericX?Math.min(...valid.map(item=>item.xv)):0,xMax=numericX?Math.max(...valid.map(item=>item.xv)):Math.max(1,valid.length-1),xSpan=xMax-xMin||1;
      const pts=valid.map((item,index)=>{const x=60+((numericX?item.xv-xMin:index)/ (numericX?xSpan:Math.max(1,valid.length-1)))*670;const y=245-((item.v-min)/span)*210;return {x,y};});
      const poly=document.createElementNS(svg.namespaceURI,'polyline');poly.setAttribute('points',pts.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' '));poly.setAttribute('fill','none');poly.setAttribute('stroke','#e8af5d');poly.setAttribute('stroke-width','2.5');svg.append(poly);
      pts.forEach(p=>{const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('cx',String(p.x));dot.setAttribute('cy',String(p.y));dot.setAttribute('r','2.5');dot.setAttribute('fill','#ffe0a6');svg.append(dot);});
      chartBox.append(svg,el('p',{},'Asse X: '+xSelect.value+' · Serie Y: '+ySelect.value+' · '+valid.length+' punti visualizzati (massimo 800).'));
      const table=el('div',{class:'prime-data-scroll'}),t=el('table',{class:'prime-data-table'}),thead=el('tr');headers.forEach(h=>thead.append(el('th',{},h)));const th=el('thead');th.append(thead);t.append(th);const tb=el('tbody');rows.slice(0,25).forEach(r=>{const tr=el('tr');headers.forEach((_,i)=>tr.append(el('td',{},String(r[i]??''))));tb.append(tr);});t.append(tb);table.append(t);previewBox.append(table,el('p',{},'Mostrate '+Math.min(rows.length,25)+' righe su '+rows.length+'.'));
    }
    function loadText(text,name){
      if(text.length>5_000_000)throw new Error('CSV oltre 5 MB. Riduci il file.');
      const first=text.split(/\r?\n/,1)[0]||'';const delimiter=[';',',','\t'].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
      const parsed=parseDelimited(text,delimiter);if(parsed.length<2)throw new Error('CSV vuoto o senza righe dati.');if(parsed.length>10001||parsed[0].length>40)throw new Error('Massimo 10.000 righe e 40 colonne.');
      headers=parsed[0].map((h,i)=>String(h||('Colonna '+(i+1))).trim().slice(0,80));rows=parsed.slice(1).map(r=>headers.map((_,i)=>String(r[i]??'').slice(0,5000)));sourceName=name||'dataset.csv';currentText=text;savedId='';
      xSelect.replaceChildren();ySelect.replaceChildren();headers.forEach((h,i)=>{xSelect.append(el('option',{value:h},h));const vals=rows.slice(0,200).map(r=>r[i]).filter(v=>String(v).trim()!=='');if(vals.length&&vals.every(v=>Number.isFinite(Number(String(v).replace(',','.')))))ySelect.append(el('option',{value:h},h));});
      if(!ySelect.options.length)throw new Error('Nessuna colonna numerica individuata.');status.textContent=sourceName+' · '+rows.length+' righe · '+headers.length+' colonne';renderChart();
    }
    file.addEventListener('change',async()=>{const f=file.files?.[0];if(!f)return;try{loadText(await f.text(),f.name);notice('CSV caricato ed elaborato localmente.');}catch(error){notice(error.message,true);}});
    xSelect.addEventListener('change',()=>{try{renderChart();}catch(error){notice(error.message,true);}});ySelect.addEventListener('change',()=>{try{renderChart();}catch(error){notice(error.message,true);}});
    controls.append(button('AGGIORNA ANALISI',()=>renderChart()),button('ESPORTA CSV',()=>{if(!rows.length)throw new Error('Carica prima un CSV.');const out=[headers,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n');downloadText('foglabs-data-clean.csv',out,'text/csv');}),button('SALVA DATASET SU D1',async()=>{if(!currentText)throw new Error('Carica prima un CSV.');if(currentText.length>95000)throw new Error('Dataset oltre 95 KB: usa Esporta CSV e riduci il file per salvarlo su D1.');const item=await save({...(savedId?{id:savedId}:{}),kind:'knowledge',title:'DATA LAB · '+sourceName,content:currentText,meta:{app:'Fog Data Lab',format:'text/csv',rows:rows.length,columns:headers.length}});savedId=item.id;notice('Dataset salvato su Fog Knowledge / D1.');}));
  }
  async function renderCircuitBuilder(body) {
    const solver = window.FogCircuitSolver;
    if (!solver?.solveCircuit) {
      const unavailable = box(body, 'CIRCUIT BUILDER');
      unavailable.append(el('p', { class: 'prime-tool-note' }, 'Motore simulazione non caricato. Ricarica JARVIS o verifica il file fog-circuit-solver.js.'));
      return;
    }

    const p = profile();
    const accountScope = String(p?.username || p?.identity?.displayName || p?.role || 'local').toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const storageKey = `foglabs.circuit.builder.v1.${accountScope}`;
    let components = [], wires = [], selectedId = '', selectedWireId = '', connectMode = false, pendingPin = '', componentCounter = 1, lastResult = null, savedCircuits = [];
    const names = { battery: 'BATTERIA DC', resistor: 'RESISTORE', led: 'LED', switch: 'INTERRUTTORE' };
    const componentDefaults = {
      battery: () => ({ type: 'battery', value: 5, label: 'SORGENTE 5 V' }),
      resistor: () => ({ type: 'resistor', value: 220, label: 'R 220 Ω' }),
      led: () => ({ type: 'led', color: 'red', vf: 2, label: 'LED ROSSO' }),
      switch: () => ({ type: 'switch', closed: true, label: 'INTERRUTTORE CHIUSO' })
    };
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && Array.isArray(saved.components) && Array.isArray(saved.wires)) {
        ({ components, wires } = normalizeCircuitPayload({ ...saved, format: 'FogLabsCircuit' }));
        componentCounter = Math.max(1, ...components.map(c => Number(String(c.id).replace(/^C/, '')) + 1 || 1));
      }
    } catch { /* Corrupt local draft is ignored; the user can import a backup. */ }

    const intro = box(body, 'FOG CIRCUITS LAB · CIRCUIT BUILDER DC');
    intro.classList.add('fog-circuit-intro');
    intro.append(el('p', { class: 'prime-tool-note' }, 'Costruisci uno schema virtuale, collega i terminali e avvia l’analisi. Il motore risolve reti DC resistive con una sorgente ideale, interruttori e LED a modello lineare semplificato; calcola tensione, corrente e potenza per ogni ramo, segnala circuiti aperti, corti e sovraccarichi. Solo simulazione didattica: alimentazione virtuale massima 12 V, nessun controllo di hardware reale e nessun collegamento alla rete elettrica.'));

    const layout = el('div', { class: 'fog-circuit-layout' }); body.append(layout);
    const work = box(layout, '01 / BANCO DI PROVA'); work.classList.add('fog-circuit-work');
    const tools = el('div', { class: 'fog-circuit-toolbar' }); work.append(tools);
    const typeSelect = el('select', { class: 'prime-workspace-input', 'aria-label': 'Tipo componente' });
    [['battery','Batteria DC'],['resistor','Resistore'],['led','LED'],['switch','Interruttore']].forEach(([value,label]) => typeSelect.append(el('option', { value }, label)));
    tools.append(typeSelect);
    tools.append(button('AGGIUNGI COMPONENTE', () => addComponent(typeSelect.value), 'subbtn primary'));
    const connectionBtn = button('COLLEGA TERMINALI', toggleConnect, 'subbtn'); tools.append(connectionBtn);
    tools.append(button('ESEMPIO LED', loadLedExample, 'subbtn'));
    tools.append(button('SIMULA CIRCUITO', simulate, 'subbtn primary'));

    const secondary = el('div', { class: 'fog-circuit-toolbar fog-circuit-toolbar-secondary' }); work.append(secondary);
    secondary.append(button('ELIMINA FILO SELEZIONATO', removeSelectedWire, 'subbtn'));
    secondary.append(button('SVUOTA BANCO', clearBoard, 'subbtn'));
    secondary.append(button('ESPORTA PROGETTO JSON', exportJson, 'subbtn'));
    const importInput = el('input', { type: 'file', accept: 'application/json,.json', hidden: true }); secondary.append(importInput);
    secondary.append(button('IMPORTA JSON', () => importInput.click(), 'subbtn'));
    secondary.append(button('ARCHIVIA SU FOG KNOWLEDGE', saveToKnowledge, 'subbtn'));
    const boardStatus = el('div', { class: 'fog-circuit-status', role: 'status', 'aria-live': 'polite' }, 'PRONTO · aggiungi una batteria, resistori, LED e collegamenti.'); work.append(boardStatus);

    const boardWrap = el('div', { class: 'fog-circuit-board' });
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 960 560'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Banco virtuale per circuiti elettrici');
    boardWrap.append(svg); work.append(boardWrap);
    const helper = el('p', { class: 'prime-tool-note' }, 'Per collegare: attiva COLLEGA TERMINALI e seleziona due punti terminale. Trascina un componente per riordinare il banco. Seleziona un componente per modificarne i valori.'); work.append(helper);

    const side = box(layout, '02 / COMPONENTE E RISULTATI'); side.classList.add('fog-circuit-side');
    const properties = el('div', { class: 'fog-circuit-properties' }); side.append(properties);
    const results = el('div', { class: 'fog-circuit-results', 'aria-live': 'polite' }); side.append(results);
    const archive = box(body, '03 / CIRCUITI ARCHIVIATI · FOG KNOWLEDGE');
    const archiveRow = el('div', { class: 'fog-circuit-archive-row' }); archive.append(archiveRow);
    const archiveSelect = el('select', { class: 'prime-workspace-input', 'aria-label': 'Circuito archiviato' });
    archiveSelect.append(el('option', { value: '' }, 'Seleziona un circuito archiviato'));
    archiveRow.append(archiveSelect, button('AGGIORNA ELENCO', refreshKnowledgeList), button('CARICA CIRCUITO', loadFromKnowledge, 'subbtn primary'));

    function svgNode(tag, attrs = {}, text = '') {
      const node = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
      if (text) node.textContent = text;
      return node;
    }
    function pinKey(id, sideName) { return `${id}:${sideName}`; }
    function pointFor(key) {
      const [id, sideName] = key.split(':');
      const c = components.find(item => item.id === id);
      if (!c) return null;
      return { x: c.x + (sideName === 'a' ? -54 : 54), y: c.y };
    }
    function componentValue(c) {
      if (c.type === 'battery') return `${Number(c.value).toFixed(1)} V`;
      if (c.type === 'resistor') return `${Number(c.value).toLocaleString('it-IT')} Ω`;
      if (c.type === 'led') return `${String(c.color || 'red').toUpperCase()} · Vf ${Number(c.vf).toFixed(1)} V`;
      return c.closed ? 'CHIUSO' : 'APERTO';
    }
    function persist() {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ format: 'FogLabsCircuit', version: 1, name: 'Circuito FogLabs', components, wires, savedAt: new Date().toISOString() }));
      } catch { boardStatus.textContent = 'Memoria locale piena: esporta il progetto JSON per conservarlo.'; }
    }
    function drawBoard() {
      svg.replaceChildren();
      const defs = svgNode('defs');
      const pattern = svgNode('pattern', { id: 'fogCircuitGrid', width: 24, height: 24, patternUnits: 'userSpaceOnUse' });
      pattern.append(svgNode('path', { d: 'M 24 0 L 0 0 0 24', fill: 'none', stroke: 'rgba(255,177,59,.10)', 'stroke-width': 1 }));
      defs.append(pattern); svg.append(defs);
      svg.append(svgNode('rect', { x: 0, y: 0, width: 960, height: 560, fill: '#050505' }));
      svg.append(svgNode('rect', { x: 0, y: 0, width: 960, height: 560, fill: 'url(#fogCircuitGrid)' }));
      const wireLayer = svgNode('g', { 'data-layer': 'wires' });
      for (const w of wires) {
        const a = pointFor(w.a), b = pointFor(w.b); if (!a || !b) continue;
        wireLayer.append(svgNode('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: w.id === selectedWireId ? '#fff0cc' : '#d99b42', 'stroke-width': w.id === selectedWireId ? 5 : 3, 'stroke-linecap': 'square', 'data-wire-id': w.id, class: 'fog-circuit-wire' }));
        wireLayer.append(svgNode('circle', { cx: (a.x+b.x)/2, cy: (a.y+b.y)/2, r: 3, fill: '#f0b65c', 'pointer-events': 'none' }));
      }
      svg.append(wireLayer);
      if (!components.length) {
        svg.append(svgNode('text', { x: 480, y: 265, fill: '#92754d', 'text-anchor': 'middle', 'font-size': 18, 'font-family': 'monospace' }, 'BANCO VUOTO · AGGIUNGI IL PRIMO COMPONENTE'));
      }
      for (const c of components) {
        const group = svgNode('g', { transform: `translate(${c.x} ${c.y})`, 'data-component-id': c.id, class: `fog-circuit-component${selectedId === c.id ? ' selected' : ''}`, tabindex: 0, role: 'button', 'aria-label': `${names[c.type]} ${componentValue(c)}` });
        const powered = lastResult?.components?.find(item => item.id === c.id);
        let fill = '#11100d', stroke = selectedId === c.id ? '#ffe0a6' : '#bb8437';
        group.append(svgNode('rect', { x: -40, y: -27, width: 80, height: 54, fill, stroke, 'stroke-width': selectedId === c.id ? 2.5 : 1.5 }));
        if (c.type === 'battery') {
          group.append(svgNode('line', { x1: -13, y1: -13, x2: -13, y2: 13, stroke: '#f6c477', 'stroke-width': 4 }));
          group.append(svgNode('line', { x1: 1, y1: -8, x2: 1, y2: 8, stroke: '#f6c477', 'stroke-width': 2 }));
          group.append(svgNode('text', { x: -27, y: 5, fill: '#f6c477', 'font-size': 12 }, '+'));
          group.append(svgNode('text', { x: 20, y: 5, fill: '#f6c477', 'font-size': 12 }, '−'));
        } else if (c.type === 'resistor') {
          group.append(svgNode('path', { d: 'M -31 0 L -23 -12 L -12 12 L 0 -12 L 12 12 L 23 -12 L 31 0', fill: 'none', stroke: '#f0bd70', 'stroke-width': 3, 'stroke-linejoin': 'miter' }));
        } else if (c.type === 'led') {
          const ledOn = powered?.state === 'ACCESO';
          group.append(svgNode('path', { d: 'M -18 -16 L 14 0 L -18 16 Z', fill: ledOn ? 'rgba(255,190,92,.42)' : 'none', stroke: ledOn ? '#ffe0a6' : '#f0bd70', 'stroke-width': 2 }));
          group.append(svgNode('line', { x1: 18, y1: -17, x2: 18, y2: 17, stroke: '#f0bd70', 'stroke-width': 3 }));
          group.append(svgNode('path', { d: 'M 3 -21 L 14 -31 M 10 -12 L 21 -22', stroke: '#f0bd70', 'stroke-width': 1.5, fill: 'none' }));
        } else {
          group.append(svgNode('circle', { cx: -20, cy: 0, r: 3.5, fill: '#f0bd70' }));
          group.append(svgNode('circle', { cx: 20, cy: 0, r: 3.5, fill: '#f0bd70' }));
          group.append(svgNode('line', { x1: -20, y1: 0, x2: c.closed ? 20 : 10, y2: c.closed ? 0 : -18, stroke: '#f0bd70', 'stroke-width': 3 }));
        }
        group.append(svgNode('text', { x: 0, y: -36, fill: '#f6d5a0', 'font-size': 11, 'text-anchor': 'middle', 'font-family': 'monospace' }, c.id));
        group.append(svgNode('text', { x: 0, y: 43, fill: '#cbb18a', 'font-size': 10, 'text-anchor': 'middle', 'font-family': 'monospace' }, componentValue(c)));
        const terminalA = svgNode('circle', { cx: -54, cy: 0, r: pendingPin === pinKey(c.id,'a') ? 9 : 7, fill: pendingPin === pinKey(c.id,'a') ? '#fff0c8' : '#d99b42', stroke: '#070707', 'stroke-width': 2, 'data-pin': pinKey(c.id,'a'), class: 'fog-circuit-terminal' });
        const terminalB = svgNode('circle', { cx: 54, cy: 0, r: pendingPin === pinKey(c.id,'b') ? 9 : 7, fill: pendingPin === pinKey(c.id,'b') ? '#fff0c8' : '#d99b42', stroke: '#070707', 'stroke-width': 2, 'data-pin': pinKey(c.id,'b'), class: 'fog-circuit-terminal' });
        group.append(terminalA, terminalB);
        svg.append(group);
      }
    }
    function setConnectMode(value = !connectMode) {
      connectMode = value; pendingPin = ''; connectionBtn.textContent = connectMode ? 'COLLEGAMENTO ATTIVO · ESCI' : 'COLLEGA TERMINALI';
      connectionBtn.classList.toggle('primary', connectMode);
      boardStatus.textContent = connectMode ? 'COLLEGAMENTO ATTIVO · seleziona il primo terminale e poi il secondo.' : 'Modalità collegamento disattivata.';
      drawBoard();
    }
    function toggleConnect() { setConnectMode(); }
    function selectComponent(id) { selectedId = id; selectedWireId = ''; renderProperties(); drawBoard(); }
    function renderProperties() {
      properties.replaceChildren();
      const c = components.find(item => item.id === selectedId);
      if (!c) {
        properties.append(el('p', { class: 'prime-tool-note' }, 'Seleziona un componente nel banco per modificarne i parametri. Le porte A e B sono i due terminali elettrici.'));
        return;
      }
      properties.append(el('b', { class: 'fog-circuit-selected-title' }, `${c.id} · ${names[c.type]}`));
      if (c.type === 'battery') {
        const value = addField(properties, 'TENSIONE SORGENTE (V · 0,1–12)', nodeInput('5', String(c.value), 'number'));
        value.min = '0.1'; value.max = '12'; value.step = '0.1';
        value.addEventListener('change', () => { const n = Number(value.value); if (!(n >= .1 && n <= 12)) { value.value = c.value; boardStatus.textContent = 'Sorgente non valida: il simulatore è limitato a 12 V.'; return; } c.value = n; lastResult = null; persist(); drawBoard(); boardStatus.textContent = 'Parametro aggiornato · riesegui la simulazione.'; });
      } else if (c.type === 'resistor') {
        const value = addField(properties, 'RESISTENZA (Ω · 1–1.000.000)', nodeInput('220', String(c.value), 'number'));
        value.min = '1'; value.max = '1000000'; value.step = '1';
        value.addEventListener('change', () => { const n = Number(value.value); if (!(n >= 1 && n <= 1e6)) { value.value = c.value; boardStatus.textContent = 'Valore resistore non valido: usa 1 Ω–1 MΩ.'; return; } c.value = n; lastResult = null; persist(); drawBoard(); boardStatus.textContent = 'Parametro aggiornato · riesegui la simulazione.'; });
      } else if (c.type === 'led') {
        const color = el('select', { class: 'prime-workspace-input' });
        [['red','Rosso'],['amber','Ambra'],['yellow','Giallo'],['green','Verde'],['blue','Blu'],['white','Bianco']].forEach(([v,label]) => color.append(el('option',{value:v},label)));
        color.value = c.color || 'red'; addField(properties, 'COLORE LED / MODELLO Vf', color);
        const vf = addField(properties, 'CADUTA DIRETTA Vf (V · 1–3,6)', nodeInput('2.0', String(c.vf), 'number'));
        color.addEventListener('change', () => { c.color = color.value; c.vf = solver.LED_PRESETS[c.color].vf; vf.value = String(c.vf); lastResult = null; persist(); drawBoard(); });
        vf.min = '1'; vf.max = '3.6'; vf.step = '0.05';
        vf.addEventListener('change', () => { const n=Number(vf.value); if(!(n>=1&&n<=3.6)){vf.value=c.vf;boardStatus.textContent='Vf non valida: usa 1–3,6 V.';return;} c.vf=n;lastResult=null;persist();drawBoard();boardStatus.textContent='Parametro aggiornato · riesegui la simulazione.'; });
      } else {
        properties.append(el('p', { class: 'prime-tool-note' }, 'Interruttore virtuale in serie. Aprirlo interrompe il percorso; chiuderlo unisce i terminali.'));
        properties.append(button(c.closed ? 'APRI · INTERROMPI CIRCUITO' : 'CHIUDI INTERRUTTORE', () => { c.closed = !c.closed; lastResult = null; persist(); renderProperties(); drawBoard(); boardStatus.textContent = c.closed ? 'Interruttore chiuso.' : 'Interruttore aperto.'; }));
      }
      properties.append(button('RIMUOVI COMPONENTE', () => { wires = wires.filter(w => !w.a.startsWith(c.id+':') && !w.b.startsWith(c.id+':')); components = components.filter(item => item.id !== c.id); selectedId=''; lastResult=null; persist(); renderProperties(); drawBoard(); boardStatus.textContent='Componente rimosso.'; }));
    }
    function addComponent(type) {
      if (!componentDefaults[type]) throw new Error('Componente non riconosciuto.');
      if (type === 'battery' && components.some(c => c.type === 'battery')) throw new Error('Il simulatore usa una sola sorgente DC per circuito.');
      if (components.length >= 12) throw new Error('Massimo 12 componenti per mantenere il banco leggibile su tutti i dispositivi.');
      const index = components.length, defaults = componentDefaults[type]();
      const id = `C${componentCounter++}`;
      const c = { id, ...defaults, x: 130 + (index % 4) * 230, y: 100 + Math.floor(index / 4) * 170 };
      components.push(c); selectedId=id; lastResult=null; persist(); renderProperties(); drawBoard(); boardStatus.textContent = `${names[type]} ${id} aggiunto. Seleziona i suoi terminali per cablarlo.`;
    }
    function addWire(a, b) {
      if (a === b) throw new Error('Seleziona due terminali diversi.');
      if (wires.length >= 64) throw new Error('Limite raggiunto: massimo 64 collegamenti per circuito.');
      const exists = wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a));
      if (exists) throw new Error('Questi terminali sono già collegati.');
      wires.push({ id: `W${wires.length + 1}-${Date.now().toString(36)}`, a, b });
      lastResult = null; persist(); drawBoard(); boardStatus.textContent = `Collegamento creato: ${a} ↔ ${b}.`;
    }
    function loadLedExample() {
      components = [
        { id:'C1', type:'battery', value:5, label:'SORGENTE 5 V', x:130, y:270 },
        { id:'C2', type:'resistor', value:220, label:'R 220 Ω', x:360, y:270 },
        { id:'C3', type:'led', color:'red', vf:2, label:'LED ROSSO', x:590, y:270 },
        { id:'C4', type:'switch', closed:true, label:'INTERRUTTORE CHIUSO', x:820, y:270 }
      ];
      componentCounter=5; wires=[
        {id:'W1',a:'C1:a',b:'C2:a'}, {id:'W2',a:'C2:b',b:'C3:a'},
        {id:'W3',a:'C3:b',b:'C4:a'}, {id:'W4',a:'C4:b',b:'C1:b'}
      ];
      selectedId='C3'; selectedWireId=''; connectMode=false; pendingPin=''; lastResult=null; setConnectMode(false); persist(); renderProperties(); drawBoard();
      boardStatus.textContent='ESEMPIO PRONTO · sorgente 5 V, resistore 220 Ω, LED e interruttore in serie. Premi SIMULA CIRCUITO.';
    }
    function clearBoard() {
      components=[]; wires=[]; selectedId=''; selectedWireId=''; pendingPin=''; connectMode=false; lastResult=null;
      setConnectMode(false); persist(); renderProperties(); drawBoard(); results.replaceChildren();
      boardStatus.textContent='Banco svuotato. Aggiungi i componenti per costruire un nuovo circuito.';
    }
    function removeSelectedWire() {
      if (!selectedWireId) throw new Error('Seleziona prima un filo nel banco.');
      wires=wires.filter(w=>w.id!==selectedWireId);selectedWireId='';lastResult=null;persist();drawBoard();boardStatus.textContent='Collegamento rimosso.';
    }
    function renderResults(result) {
      results.replaceChildren();
      const metrics=el('div',{class:'fog-circuit-metrics'});
      const efficiency=result.sourcePower>0?Math.min(100,result.totalDissipation/result.sourcePower*100):0;
      const values=[['TENSIONE SORGENTE',`${result.sourceVoltage.toFixed(2)} V`],['CORRENTE TOTALE',`${(result.sourceCurrent*1000).toFixed(3)} mA`],['POTENZA EROGATA',`${(result.sourcePower*1000).toFixed(3)} mW`],['POTENZA DISSIPATA',`${(result.totalDissipation*1000).toFixed(3)} mW`],['LED ACCESI',String(result.ledOn)],['BILANCIO POTENZA',`${efficiency.toFixed(1)}%`]];
      for(const [label,value] of values){const card=el('div',{class:'fog-circuit-metric'});card.append(el('span',{},label),el('b',{},value));metrics.append(card);}
      results.append(metrics);
      const status=el('div',{class:`fog-circuit-status ${result.status}`},result.message);results.append(status);
      if(result.warnings?.length){const list=el('ul',{class:'fog-circuit-warnings'});result.warnings.forEach(w=>list.append(el('li',{},w)));results.append(list);}
      const table=el('div',{class:'fog-circuit-table-wrap'});const tbl=el('table',{class:'prime-data-table fog-circuit-table'});const head=el('tr');['COMPONENTE','VOLT','CORRENTE','POTENZA','STATO'].forEach(h=>head.append(el('th',{},h)));const thead=el('thead');thead.append(head);tbl.append(thead);
      const tb=el('tbody');for(const r of result.components){const c=components.find(item=>item.id===r.id);const row=el('tr');[
        c?`${r.id} · ${names[r.type]}`:r.id,
        r.voltage==null?'—':`${Number(r.voltage).toFixed(3)} V`,
        r.current==null?'—':`${(Number(r.current)*1000).toFixed(3)} mA`,
        `${(Number(r.power)*1000).toFixed(3)} mW`,r.state
      ].forEach(value=>row.append(el('td',{},value)));tb.append(row);}tbl.append(tb);table.append(tbl);results.append(table);
    }
    function simulate() {
      try {
        lastResult=solver.solveCircuit({components,wires});
        renderResults(lastResult);drawBoard();boardStatus.textContent=lastResult.message;
        return lastResult;
      } catch(error) {
        lastResult=null;results.replaceChildren();
        const message=el('div',{class:'fog-circuit-status error'},String(error.message||error));results.append(message);boardStatus.textContent='SIMULAZIONE NON COMPLETATA · correggi il circuito.';
        drawBoard();throw error;
      }
    }
    function exportJson() {
      const payload={format:'FogLabsCircuit',version:1,name:'Circuito FogLabs',components,wires,exportedAt:new Date().toISOString()};
      downloadText('foglabs-circuit.json',JSON.stringify(payload,null,2),'application/json');
    }
    function normalizeCircuitPayload(parsed) {
      if (!parsed || parsed.format !== 'FogLabsCircuit' || !Array.isArray(parsed.components) || !Array.isArray(parsed.wires)) throw new Error('Formato progetto circuito non valido.');
      if (parsed.components.length > 12 || parsed.wires.length > 64) throw new Error('Il progetto supera il limite di 12 componenti o 64 collegamenti.');
      const allowedTypes = new Set(['battery', 'resistor', 'led', 'switch']);
      const seenIds = new Set();
      const normalizedComponents = parsed.components.map((source, index) => {
        if (!source || typeof source !== 'object' || !allowedTypes.has(source.type)) throw new Error('Il progetto contiene un componente non supportato.');
        const id = String(source.id || `C${index + 1}`).slice(0, 24);
        if (!/^[A-Za-z0-9_-]{1,24}$/.test(id) || seenIds.has(id)) throw new Error('Identificativo componente non valido o duplicato.');
        seenIds.add(id);
        const x = Number(source.x), y = Number(source.y);
        const component = { ...source, id, x: Number.isFinite(x) ? Math.max(70, Math.min(890, x)) : 130 + (index % 4) * 230, y: Number.isFinite(y) ? Math.max(65, Math.min(500, y)) : 100 + Math.floor(index / 4) * 170 };
        if (component.type === 'battery') {
          component.value = Number(component.value ?? 5);
          if (!Number.isFinite(component.value) || component.value < .1 || component.value > 12) throw new Error('La sorgente virtuale deve essere compresa tra 0,1 e 12 V.');
        } else if (component.type === 'resistor') {
          component.value = Number(component.value ?? 220);
          if (!Number.isFinite(component.value) || component.value < 1 || component.value > 1e6) throw new Error('Il resistore deve essere compreso tra 1 Ω e 1 MΩ.');
        } else if (component.type === 'led') {
          component.color = solver.LED_PRESETS[component.color] ? component.color : 'red';
          component.vf = Number(component.vf ?? solver.LED_PRESETS[component.color].vf);
          if (!Number.isFinite(component.vf) || component.vf < 1 || component.vf > 3.6) throw new Error('La caduta LED deve essere compresa tra 1 e 3,6 V.');
        } else {
          component.closed = component.closed !== false;
        }
        component.label = String(component.label || names[component.type]).slice(0, 60);
        return component;
      });
      if (normalizedComponents.filter(component => component.type === 'battery').length !== 1) throw new Error('Il progetto deve contenere una sola sorgente DC virtuale.');
      const pins = new Set(normalizedComponents.flatMap(component => [`${component.id}:a`, `${component.id}:b`]));
      const normalizedWires = parsed.wires.map((wire, index) => {
        const a = String(wire?.a || ''), b = String(wire?.b || '');
        if (!pins.has(a) || !pins.has(b) || a === b) throw new Error('Il progetto contiene un collegamento non valido.');
        return { id: String(wire?.id || `W${index + 1}`).slice(0, 32), a, b };
      });
      return { components: normalizedComponents, wires: normalizedWires };
    }

    importInput.addEventListener('change',async()=>{
      const file=importInput.files?.[0];if(!file)return;
      try {
        if(file.size>250000)throw new Error('File circuito troppo grande (massimo 250 KB).');
        const parsed=JSON.parse(await file.text());
        ({ components, wires } = normalizeCircuitPayload(parsed));
        componentCounter=Math.max(1,...components.map(c=>Number(String(c.id).replace(/^C/,''))+1||1));selectedId='';selectedWireId='';lastResult=null;
        persist();renderProperties();drawBoard();boardStatus.textContent='Progetto importato. Premi SIMULA CIRCUITO per verificarlo.';
      } catch(error) { boardStatus.textContent=String(error.message||error); }
      finally { importInput.value=''; }
    });
    async function saveToKnowledge() {
      const title=window.prompt('Nome del circuito da archiviare in Fog Knowledge:', 'Circuito LED '+new Date().toLocaleDateString('it-IT'));
      if(title===null)return;
      if(!title.trim())throw new Error('Inserisci un nome per il circuito.');
      const item=await save({id:'fog-circuit-'+(crypto.randomUUID?.()||Date.now()),kind:'knowledge',title:'[FOG LAB] CIRCUITO · '+title.trim().slice(0,100),content:JSON.stringify({format:'FogLabsCircuit',version:1,components,wires,lastResult, savedAt:new Date().toISOString()},null,2),meta:{labType:'wiring',app:'Fog Circuit Builder',componentCount:components.length,wireCount:wires.length,simulated:!!lastResult}});
      boardStatus.textContent='Circuito archiviato in Fog Knowledge / D1.';return item;
    }
    async function refreshKnowledgeList() {
      const items=await list('knowledge');
      savedCircuits=items.filter(item=>item.meta?.app==='Fog Circuit Builder');
      archiveSelect.replaceChildren(el('option',{value:''},'Seleziona un circuito archiviato'));
      savedCircuits.forEach((item,index)=>archiveSelect.append(el('option',{value:String(index)},item.title.replace(/^\[FOG LAB\]\s*CIRCUITO\s*·\s*/,''))));
      boardStatus.textContent=`Archivio aggiornato · ${savedCircuits.length} circuiti disponibili.`;
    }
    async function loadFromKnowledge() {
      const index=Number(archiveSelect.value);if(!archiveSelect.value||!savedCircuits[index])throw new Error('Aggiorna l’elenco e seleziona un circuito.');
      const item=savedCircuits[index];const parsed=JSON.parse(item.content||'{}');
      ({ components, wires } = normalizeCircuitPayload(parsed));
      componentCounter=Math.max(1,...components.map(c=>Number(String(c.id).replace(/^C/,''))+1||1));selectedId='';selectedWireId='';lastResult=null;persist();renderProperties();drawBoard();boardStatus.textContent='Circuito caricato e validato da Fog Knowledge. Avvia la simulazione per ricalcolare i valori.';
    }

    svg.addEventListener('click', event => {
      const terminal=event.target.closest?.('[data-pin]');
      if(terminal){
        const key=terminal.getAttribute('data-pin');
        if(!connectMode){selectComponent(key.split(':')[0]);boardStatus.textContent='Per creare un collegamento attiva COLLEGA TERMINALI.';return;}
        if(!pendingPin){pendingPin=key;boardStatus.textContent=`Primo terminale ${key} selezionato · scegli il secondo.`;drawBoard();return;}
        const first=pendingPin;pendingPin='';try{addWire(first,key);}catch(error){boardStatus.textContent=error.message;}return;
      }
      const wire=event.target.closest?.('[data-wire-id]');
      if(wire){selectedWireId=wire.getAttribute('data-wire-id');selectedId='';renderProperties();drawBoard();boardStatus.textContent='Filo selezionato · puoi rimuoverlo.';return;}
      const component=event.target.closest?.('[data-component-id]');if(component)selectComponent(component.getAttribute('data-component-id'));
    });

    let drag=null;
    function svgPoint(event){const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;return point.matrixTransform(svg.getScreenCTM().inverse());}
    svg.addEventListener('pointerdown',event=>{
      if(event.target.closest?.('[data-pin]'))return;
      const group=event.target.closest?.('[data-component-id]');if(!group)return;
      const c=components.find(item=>item.id===group.getAttribute('data-component-id'));if(!c)return;
      selectedId=c.id;renderProperties();
      const pt=svgPoint(event);drag={id:c.id,dx:pt.x-c.x,dy:pt.y-c.y,moved:false};svg.setPointerCapture?.(event.pointerId);
    });
    svg.addEventListener('pointermove',event=>{
      if(!drag)return;const c=components.find(item=>item.id===drag.id);if(!c)return;const pt=svgPoint(event);
      const x=Math.max(70,Math.min(890,pt.x-drag.dx)),y=Math.max(65,Math.min(500,pt.y-drag.dy));
      if(Math.abs(x-c.x)+Math.abs(y-c.y)>2)drag.moved=true;c.x=x;c.y=y;drawBoard();
    });
    svg.addEventListener('pointerup',()=>{if(drag?.moved){persist();boardStatus.textContent='Posizione componente aggiornata.';}drag=null;});
    svg.addEventListener('pointercancel',()=>{drag=null;});

    drawBoard();renderProperties();
    if(!components.length)loadLedExample();else { boardStatus.textContent='Progetto locale ripristinato. Se necessario, seleziona un componente e premi SIMULA CIRCUITO.'; }
    state.circuits={
      runDivider(values){}, runRC(values){}, runNetwork(){}, runLed(){},
      simulateBuilder:simulate, loadLedExample,
      dispose(){state.circuitBuilder=null;}
    };
    state.circuitBuilder={simulate,loadLedExample,exportJson};
  }

  async function renderCircuits(body) {
    await renderCircuitBuilder(body);
    const note=box(body,'FOG CIRCUITS LAB · CALCOLATORI DIDATTICI');note.append(el('p',{},'Calcolatori didattici per circuiti a bassa tensione. Non sono strumenti di certificazione o progettazione di impianti di rete: non usare questi calcoli per collegamenti alla tensione di rete.'));
    const divider=box(body,'PARTITORE RESISTIVO');
    const vin=addField(divider,'TENSIONE INGRESSO (V · MAX 12)',nodeInput('5','5','number'));
    const r1=addField(divider,'RESISTENZA R1 (Ω)',nodeInput('10000','10000','number'));
    const r2=addField(divider,'RESISTENZA R2 (Ω)',nodeInput('10000','10000','number'));
    const out=el('div',{class:'prime-workspace-list'});divider.append(out);
    const runDivider=()=>{const v=Number(vin.value),a=Number(r1.value),b=Number(r2.value);if(!(v>0&&v<=12&&a>=1&&a<=1e7&&b>=1&&b<=1e7))throw new Error('Valori non validi: Vin 0–12 V, resistenze 1 Ω–10 MΩ.');const vo=v*b/(a+b),i=v/(a+b);out.replaceChildren(el('p',{},'Uscita teorica: '+vo.toFixed(4)+' V'),el('p',{},'Corrente del ramo: '+(i*1000).toFixed(4)+' mA'),el('p',{},'Potenza R1: '+(i*i*a*1000).toFixed(4)+' mW · Potenza R2: '+(i*i*b*1000).toFixed(4)+' mW'));};
    divider.append(button('CALCOLA PARTITORE',runDivider));runDivider();
    const rc=box(body,'RISPOSTA RC · CARICA CONDENSATORE');
    const rv=addField(rc,'RESISTENZA (Ω)',nodeInput('10000','10000','number'));
    const cv=addField(rc,'CAPACITÀ (µF)',nodeInput('100','100','number'));
    const rvin=addField(rc,'TENSIONE (V · MAX 12)',nodeInput('5','5','number'));
    const result=el('div',{class:'prime-workspace-list'});rc.append(result);
    const runRC=()=>{const r=Number(rv.value),c=Number(cv.value),v=Number(rvin.value);if(!(r>=1&&r<=1e7&&c>=.01&&c<=1e7&&v>0&&v<=12))throw new Error('Parametri non validi. Verifica R, C e tensione massima 12 V.');const tau=r*c*1e-6,total=5*tau,samples=[];for(let i=0;i<=200;i++){const t=total*i/200,vo=v*(1-Math.exp(-t/tau));samples.push({t,vo});}const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 720 240');svg.setAttribute('class','prime-workspace-chart');const path=document.createElementNS(svg.namespaceURI,'polyline');path.setAttribute('fill','none');path.setAttribute('stroke','#e3ad60');path.setAttribute('stroke-width','2.5');path.setAttribute('points',samples.map(p=>(20+p.t/total*680).toFixed(1)+','+(215-p.vo/v*190).toFixed(1)).join(' '));svg.append(path);result.replaceChildren(el('p',{},'Costante di tempo τ: '+tau.toFixed(6)+' s · 5τ: '+total.toFixed(6)+' s · valore a 5τ: '+(samples.at(-1).vo).toFixed(4)+' V'),svg,button('ESPORTA CURVA CSV',()=>downloadText('foglabs-rc-response.csv','time_s,voltage_v\n'+samples.map(p=>p.t.toFixed(6)+','+p.vo.toFixed(6)).join('\n'),'text/csv')));};
    rc.append(button('SIMULA CARICA RC',runRC));runRC();
    const network=box(body,'RETE RESISTIVA · SERIE E PARALLELO');network.append(el('p',{class:'prime-tool-note'},'Calcolo teorico per circuiti didattici a bassa tensione. Non è una verifica di sicurezza o certificazione del circuito.'));
    const nr1=addField(network,'RESISTENZA R1 (Ω)',nodeInput('1000','1000','number')),nr2=addField(network,'RESISTENZA R2 (Ω)',nodeInput('2200','2200','number')),nv=addField(network,'TENSIONE APPLICATA (V · MAX 12)',nodeInput('5','5','number'));const networkResult=el('div',{class:'prime-workspace-list'});network.append(networkResult);
    function runNetwork(){const a=Number(nr1.value),b=Number(nr2.value),v=Number(nv.value);if(!(a>=1&&a<=1e7&&b>=1&&b<=1e7&&v>0&&v<=12))throw new Error('Inserisci resistenze tra 1 Ω e 10 MΩ e tensione tra 0 e 12 V.');const series=a+b,parallel=1/(1/a+1/b);networkResult.replaceChildren(el('p',{},'SERIE · R equivalente '+series.toFixed(2)+' Ω · corrente '+(v/series*1000).toFixed(3)+' mA'),el('p',{},'PARALLELO · R equivalente '+parallel.toFixed(2)+' Ω · corrente totale '+(v/parallel*1000).toFixed(3)+' mA'),el('p',{},'Potenza totale in serie '+(v*v/series*1000).toFixed(3)+' mW · in parallelo '+(v*v/parallel*1000).toFixed(3)+' mW'));
    }
    network.append(button('CALCOLA RETE',runNetwork));runNetwork();
    const led=box(body,'CALCOLATORE LED · BASSA TENSIONE');led.append(el('p',{class:'prime-tool-note'},'Stima didattica per alimentazioni DC fino a 12 V e correnti LED fino a 20 mA. Verifica sempre le specifiche del componente e la potenza nominale del resistore.'));
    const supply=addField(led,'ALIMENTAZIONE DC (V · MAX 12)',nodeInput('5','5','number')),forward=addField(led,'CADUTA LED Vf (V)',nodeInput('2','2','number')),current=addField(led,'CORRENTE DESIDERATA (mA · MAX 20)',nodeInput('10','10','number'));const ledResult=el('div',{class:'prime-workspace-list'});led.append(ledResult);
    function runLed(){const vs=Number(supply.value),vf=Number(forward.value),ma=Number(current.value);if(!(vs>0&&vs<=12&&vf>0&&vf<vs&&ma>0&&ma<=20))throw new Error('Valori non validi: alimentazione 0–12 V, Vf positiva e inferiore all’alimentazione, corrente 0–20 mA.');const ohms=(vs-vf)/(ma/1000),decade=Math.pow(10,Math.floor(Math.log10(ohms))),e12=[10,12,15,18,22,27,33,39,47,56,68,82],normalized=ohms/decade,next=e12.find(value=>value>=normalized),standard=(next||100)*decade,actualCurrent=(vs-vf)/standard,power=actualCurrent*actualCurrent*standard;ledResult.replaceChildren(el('p',{},'Resistenza teorica: '+ohms.toFixed(1)+' Ω'),el('p',{},'Primo valore E12 non inferiore: '+standard.toFixed(1)+' Ω'),el('p',{},'Corrente stimata con il valore E12: '+(actualCurrent*1000).toFixed(2)+' mA · dissipazione: '+(power*1000).toFixed(2)+' mW. Scegli un componente con margine di potenza adeguato.'));
    }
    led.append(button('CALCOLA RESISTENZA LED',runLed));runLed();
    state.circuits={runDivider(values){vin.value=String(values.v);r1.value=String(values.r1);r2.value=String(values.r2);runDivider();},runRC(values){rv.value=String(values.r);cv.value=String(values.c);rvin.value=String(values.v);runRC();},runNetwork,runLed,simulateBuilder:state.circuitBuilder?.simulate,loadLedExample:state.circuitBuilder?.loadLedExample};
  }
  function loadScriptOnce(src, globalName) {
    if (globalName && window[globalName]) return Promise.resolve(window[globalName]);
    const existing = [...document.scripts].find(script => script.src === src);
    if (existing) return new Promise((resolve, reject) => {
      if (globalName && window[globalName]) resolve(window[globalName]);
      else { existing.addEventListener('load', () => resolve(window[globalName]), { once: true }); existing.addEventListener('error', () => reject(new Error('Libreria non raggiungibile: ' + src)), { once: true }); }
    });
    return new Promise((resolve, reject) => {
      const script = document.createElement('script'); script.src = src; script.async = true;
      script.onload = () => globalName && window[globalName] ? resolve(window[globalName]) : resolve(true);
      script.onerror = () => reject(new Error('Download libreria non riuscito: ' + src)); document.head.append(script);
    });
  }
  function canvasBlob(canvas, type = 'image/png', quality) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Il browser non è riuscito a creare il file immagine.')), type, quality));
  }
  async function renderScanner(body) {
    const intro = box(body, 'FOG SCAN LAB · DOCUMENTI E OCR');
    intro.append(el('p', { class: 'prime-tool-note' }, 'Acquisisci una pagina con la fotocamera o carica un’immagine. Puoi ritagliare, correggere luminosità/contrasto, rendere il documento in bianco e nero, estrarre testo OCR in italiano e creare un PDF. Elaborazione locale nel browser; il testo OCR può essere salvato nella tua Fog Knowledge.'));
    const captureBox = box(body, 'ACQUISIZIONE');
    const video = el('video', { class: 'prime-tool-video', autoplay: true, muted: true, playsInline: true });
    const videoWrap = el('div', { class: 'prime-tool-preview' }); videoWrap.append(video); captureBox.append(videoWrap);
    const file = addField(captureBox, 'CARICA FOTO / DOCUMENTO', el('input', { type: 'file', accept: 'image/*', class: 'prime-workspace-input' }));
    const cameraStatus = el('p', { class: 'prime-tool-note' }, 'Fotocamera non avviata. Per usare la fotocamera serve HTTPS e il permesso del browser.'); captureBox.append(cameraStatus);
    const previewBox = box(body, 'ANTEPRIMA E CORREZIONE');
    const preview = el('div', { class: 'prime-tool-preview' }); const canvas = el('canvas'); preview.append(canvas); previewBox.append(preview);
    const filter = el('select', { class: 'prime-workspace-input' });
    for (const [v, label] of [['color','Colore originale'],['gray','Scala di grigi'],['document','Documento / contrasto'],['bw','Bianco e nero']]) filter.append(el('option', { value: v }, label));
    addField(previewBox, 'FILTRO', filter);
    const brightness = addField(previewBox, 'LUMINOSITÀ', el('input', { type: 'range', min: '-60', max: '60', value: '0', class: 'prime-tool-range' }));
    const contrast = addField(previewBox, 'CONTRASTO', el('input', { type: 'range', min: '50', max: '200', value: '115', class: 'prime-tool-range' }));
    const cropRow = box(body, 'RITAGLIO IN PERCENTUALE');
    const cropX = addField(cropRow, 'X INIZIALE %', nodeInput('0', '0', 'number'));
    const cropY = addField(cropRow, 'Y INIZIALE %', nodeInput('0', '0', 'number'));
    const cropW = addField(cropRow, 'LARGHEZZA %', nodeInput('100', '100', 'number'));
    const cropH = addField(cropRow, 'ALTEZZA %', nodeInput('100', '100', 'number'));
    const output = box(body, 'TESTO RICONOSCIUTO');
    const ocrText = nodeArea('Il testo estratto apparirà qui…'); output.append(ocrText);
    let stream = null, source = null, currentBlobUrl = '', worker = null, busy = false;
    const draw = () => {
      if (!source) throw new Error('Prima acquisisci un documento dalla fotocamera o carica un’immagine.');
      const sxp = Math.max(0, Math.min(99, Number(cropX.value) || 0));
      const syp = Math.max(0, Math.min(99, Number(cropY.value) || 0));
      const swp = Math.max(1, Math.min(100 - sxp, Number(cropW.value) || 100));
      const shp = Math.max(1, Math.min(100 - syp, Number(cropH.value) || 100));
      const sx = Math.round(source.width * sxp / 100), sy = Math.round(source.height * syp / 100);
      const sw = Math.max(1, Math.round(source.width * swp / 100)), sh = Math.max(1, Math.round(source.height * shp / 100));
      canvas.width = Math.min(2800, sw); canvas.height = Math.min(3600, sh);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height), data = image.data;
      const bright = Number(brightness.value), factor = Number(contrast.value) / 100;
      for (let i = 0; i < data.length; i += 4) {
        let r = data[i], g = data[i + 1], b = data[i + 2];
        if (filter.value === 'gray' || filter.value === 'document' || filter.value === 'bw') { const gray = .299 * r + .587 * g + .114 * b; r = g = b = gray; }
        r = (r - 128) * factor + 128 + bright; g = (g - 128) * factor + 128 + bright; b = (b - 128) * factor + 128 + bright;
        if (filter.value === 'bw') { const threshold = ((r + g + b) / 3) > 168 ? 255 : 0; r = g = b = threshold; }
        data[i] = Math.max(0, Math.min(255, r)); data[i + 1] = Math.max(0, Math.min(255, g)); data[i + 2] = Math.max(0, Math.min(255, b));
      }
      ctx.putImageData(image, 0, 0);
      cameraStatus.textContent = `Documento pronto · ${canvas.width} × ${canvas.height} px · ritaglio ${sxp},${syp} ${swp}×${shp}%`;
    };
    const setSource = image => { source = image; cropX.value = '0'; cropY.value = '0'; cropW.value = '100'; cropH.value = '100'; draw(); notice('Immagine caricata. Puoi ritagliarla e correggerla.'); };
    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Fotocamera non disponibile: usa HTTPS e un browser compatibile.');
      stopCamera(); stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      video.srcObject = stream; await video.play(); cameraStatus.textContent = 'Fotocamera attiva. Inquadra il documento e premi SCATTA DOCUMENTO.';
    }
    function stopCamera() { if (stream) stream.getTracks().forEach(track => track.stop()); stream = null; video.srcObject = null; }
    function capture() {
      if (!stream || !video.videoWidth) throw new Error('Avvia prima la fotocamera.');
      const shot = document.createElement('canvas'); shot.width = video.videoWidth; shot.height = video.videoHeight;
      shot.getContext('2d').drawImage(video, 0, 0); setSource(shot);
    }
    async function runOCR() {
      if (busy) return; if (!source) throw new Error('Carica o scatta prima un documento.');
      busy = true; output.classList.add('prime-tool-busy');
      try {
        draw(); cameraStatus.textContent = 'Caricamento motore OCR italiano…';
        await loadScriptOnce('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js', 'Tesseract');
        if (!window.Tesseract) throw new Error('Motore OCR non disponibile dal CDN.');
        if (!worker) worker = await window.Tesseract.createWorker('ita', 1, { logger: event => { if (event.status === 'recognizing text' && event.progress) cameraStatus.textContent = 'OCR italiano · ' + Math.round(event.progress * 100) + '%'; } });
        const result = await worker.recognize(canvas);
        ocrText.value = String(result.data?.text || '').trim();
        cameraStatus.textContent = 'OCR completato · ' + (ocrText.value.length) + ' caratteri riconosciuti.';
        notice('Testo riconosciuto. Rileggilo: l’OCR può commettere errori.');
      } finally { busy = false; output.classList.remove('prime-tool-busy'); }
    }
    async function exportPDF() {
      if (!source) throw new Error('Nessuna scansione da esportare.'); draw();
      const { PDFDocument } = await import('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm');
      const pdf = await PDFDocument.create(); const png = await pdf.embedPng(await (await canvasBlob(canvas)).arrayBuffer());
      const pageW = 595.28, pageH = 841.89, scale = Math.min((pageW - 48) / png.width, (pageH - 48) / png.height);
      const page = pdf.addPage([pageW, pageH]); const w = png.width * scale, h = png.height * scale;
      page.drawImage(png, { x: (pageW - w) / 2, y: (pageH - h) / 2, width: w, height: h });
      downloadBlob('foglabs-scan-' + new Date().toISOString().slice(0,10) + '.pdf', new Blob([await pdf.save()], { type: 'application/pdf' })); notice('PDF della scansione creato.');
    }
    file.addEventListener('change', async () => { const f = file.files?.[0]; if (!f) return; if (!f.type.startsWith('image/')) { notice('Seleziona un file immagine.', true); return; } if (f.size > 24 * 1024 * 1024) { notice('Immagine oltre 24 MB: riduci il file prima di importarlo.', true); return; }
      const url = URL.createObjectURL(f); if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl); currentBlobUrl = url;
      const image = new Image(); image.onload = () => { const temp = document.createElement('canvas'); const scale = Math.min(1, 2800 / image.naturalWidth, 3600 / image.naturalHeight); temp.width = Math.max(1, Math.round(image.naturalWidth * scale)); temp.height = Math.max(1, Math.round(image.naturalHeight * scale)); temp.getContext('2d').drawImage(image, 0, 0, temp.width, temp.height); setSource(temp); }; image.onerror = () => notice('Immagine non leggibile.', true); image.src = url;
    });
    [filter, brightness, contrast, cropX, cropY, cropW, cropH].forEach(input => input.addEventListener('change', () => { if (source) try { draw(); } catch (error) { notice(error.message, true); } }));
    captureBox.append(button('AVVIA FOTOCAMERA', startCamera), button('SCATTA DOCUMENTO', capture), button('FERMA FOTOCAMERA', stopCamera));
    previewBox.append(button('APPLICA CORREZIONI', draw), button('ESPORTA PNG', async () => { if (!source) throw new Error('Nessuna scansione.'); draw(); downloadBlob('foglabs-scan.png', await canvasBlob(canvas)); }), button('ESPORTA PDF', exportPDF));
    async function saveOCR() { if (!ocrText.value.trim()) throw new Error('Esegui prima OCR o inserisci il testo.'); await save({ kind: 'knowledge', title: 'SCANSIONE OCR · ' + new Date().toLocaleString('it-IT'), content: ocrText.value.trim(), meta: { app: 'Fog Scan Lab', source: 'ocr' } }); notice('Testo OCR salvato in Fog Knowledge.'); }
    output.append(button('ESTRAI TESTO OCR (ITALIANO)', runOCR), button('SALVA TESTO IN FOG KNOWLEDGE', saveOCR));
    state.scanner = { startCamera, stopCamera, capture, runOCR, exportPDF, saveOCR, dispose() { stopCamera(); if (worker) { void worker.terminate(); worker = null; } if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl); } };
  }
  async function renderQrLab(body) {
    const intro = box(body, 'FOG QR LAB · CODICI E LINK'); intro.append(el('p', { class: 'prime-tool-note' }, 'Legge QR code e, quando supportato dal browser, codici a barre comuni. La scansione è locale: i contenuti non vengono inviati al server. I link letti non vengono aperti automaticamente.'));
    const cameraBox = box(body, 'SCANSIONE FOTOCAMERA');
    const video = el('video', { class: 'prime-tool-video', autoplay: true, muted: true, playsInline: true }); const preview = el('div', { class: 'prime-tool-preview' }); preview.append(video); cameraBox.append(preview);
    const file = addField(cameraBox, 'SCANSIONA DA IMMAGINE', el('input', { type: 'file', accept: 'image/*', class: 'prime-workspace-input' }));
    const resultBox = box(body, 'RISULTATO'); const result = el('div', { class: 'prime-tool-output' }, 'Nessun codice rilevato.'); resultBox.append(result);
    const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 900; const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let stream = null, raf = 0, detector = null, jsQR = null, running = false, scanBusy = false, lastText = '';
    function show(value, format = '') { if (!value) return; lastText = String(value).slice(0, 4000); result.textContent = (format ? format + '\n' : '') + lastText; notice('Codice letto. Controlla il contenuto prima di aprire un link.'); }
    async function getQrDecoder() { if (!jsQR) { await loadScriptOnce('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', 'jsQR'); jsQR = window.jsQR; } if (typeof jsQR !== 'function') throw new Error('Decoder QR non disponibile.'); return jsQR; }
    async function decodeImage(image) {
      if ('BarcodeDetector' in window) {
        try { if (!detector) { const requested = ['qr_code','code_128','code_39','ean_13','ean_8','upc_a','upc_e','codabar','itf']; const supported = await BarcodeDetector.getSupportedFormats(); const formats = requested.filter(format => supported.includes(format)); if (formats.length) detector = new BarcodeDetector({ formats }); } const hits = detector ? await detector.detect(image) : []; if (hits.length) { show(hits[0].rawValue, hits[0].format); return true; } } catch (error) { console.warn('BarcodeDetector:', error); }
      }
      const qr = await getQrDecoder();
      const width = image.videoWidth || image.naturalWidth || image.width, height = image.videoHeight || image.naturalHeight || image.height;
      canvas.width = width; canvas.height = height; ctx.drawImage(image, 0, 0, width, height);
      const data = ctx.getImageData(0, 0, width, height); const hit = qr(data.data, width, height, { inversionAttempts: 'attemptBoth' });
      if (hit?.data) { show(hit.data, 'QR CODE'); return true; } return false;
    }
    async function frame() {
      if (!running || scanBusy) return;
      if (video.readyState >= 2 && video.videoWidth) { scanBusy = true; try { const found = await decodeImage(video); if (found) { stop(); } } catch (error) { result.textContent = 'Errore scansione: ' + String(error.message || error).slice(0,180); } finally { scanBusy = false; } }
      if (running) raf = requestAnimationFrame(frame);
    }
    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Fotocamera non disponibile. Usa HTTPS e un browser compatibile.');
      if (!('BarcodeDetector' in window)) { try { await getQrDecoder(); } catch { throw new Error('Decoder QR non disponibile: verifica la connessione al CDN.'); } }
      stop(); stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); video.srcObject = stream; await video.play(); running = true; result.textContent = 'Inquadra un QR o un codice a barre…'; raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; if (stream) stream.getTracks().forEach(track => track.stop()); stream = null; video.srcObject = null; }
    file.addEventListener('change', async () => { const f = file.files?.[0]; if (!f) return; if (f.size > 16 * 1024 * 1024) { notice('Immagine oltre 16 MB.', true); return; } try { const image = await createImageBitmap(f); const found = await decodeImage(image); image.close?.(); if (!found) result.textContent = 'Nessun QR/codice riconosciuto nell’immagine.'; } catch (error) { notice('Scansione immagine non riuscita: ' + error.message, true); } });
    cameraBox.append(button('AVVIA SCANSIONE', start), button('FERMA', stop));
    async function copyResult() { if (!lastText) throw new Error('Nessun risultato da copiare.'); await navigator.clipboard.writeText(lastText); notice('Risultato copiato.'); }
    function openLink() { if (!/^https?:\/\//i.test(lastText)) throw new Error('Il risultato non è un URL HTTP/HTTPS.'); location.assign(lastText); }
    resultBox.append(button('COPIA RISULTATO', copyResult), button('APRI LINK LETTO', openLink));
    state.qr = { start, stop, getResult: () => lastText, copyResult, openLink, dispose: stop };
  }
  async function renderImageLab(body) {
    const intro = box(body, 'FOG IMAGE LAB · ELABORAZIONE IMMAGINI'); intro.append(el('p', { class: 'prime-tool-note' }, 'Ridimensiona, ruota, comprimi e converti immagini in PNG, JPEG o WebP. Tutto avviene nel browser; il file originale non viene caricato sul server.'));
    const sourceBox = box(body, 'IMMAGINE'); const file = addField(sourceBox, 'SELEZIONA IMMAGINE', el('input', { type: 'file', accept: 'image/*', class: 'prime-workspace-input' }));
    const preview = el('div', { class: 'prime-tool-preview' }); const canvas = el('canvas'); preview.append(canvas); sourceBox.append(preview);
    const width = addField(sourceBox, 'LARGHEZZA OUTPUT (PX)', nodeInput('1600','1600','number'));
    const height = addField(sourceBox, 'ALTEZZA OUTPUT (PX)', nodeInput('1200','1200','number'));
    const format = el('select', { class: 'prime-workspace-input' }); for (const [v,l] of [['image/webp','WebP'],['image/jpeg','JPEG'],['image/png','PNG']]) format.append(el('option',{value:v},l)); addField(sourceBox,'FORMATO',format);
    const quality = addField(sourceBox, 'QUALITÀ JPEG / WEBP', el('input',{type:'range',min:'30',max:'100',value:'85',class:'prime-tool-range'}));
    const status = el('p',{class:'prime-tool-note'},'Nessuna immagine caricata.'); sourceBox.append(status);
    let image=null,angle=0,flip=false;
    function render() {
      if (!image) throw new Error('Carica prima un’immagine.');
      const w = Math.max(1,Math.min(8000,Number(width.value)||image.naturalWidth)); const h=Math.max(1,Math.min(8000,Number(height.value)||image.naturalHeight));
      const swap = Math.abs(angle % 180) === 90; canvas.width=swap?h:w;canvas.height=swap?w:h;
      const ctx=canvas.getContext('2d');ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angle*Math.PI/180);ctx.scale(flip?-1:1,1);ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();status.textContent=`Output ${canvas.width} × ${canvas.height} px · ${format.options[format.selectedIndex].text} · qualità ${quality.value}%`;
    }
    file.addEventListener('change',()=>{const f=file.files?.[0];if(!f)return;if(!f.type.startsWith('image/')){notice('File immagine non valido.',true);return;}if(f.size>32*1024*1024){notice('File oltre 32 MB.',true);return;}const url=URL.createObjectURL(f);const next=new Image();next.onload=()=>{if(image?.src?.startsWith('blob:'))URL.revokeObjectURL(image.src);image=next;angle=0;flip=false;width.value=String(image.naturalWidth);height.value=String(image.naturalHeight);render();};next.onerror=()=>notice('Immagine non leggibile.',true);next.src=url;});
    function rotateImage(){if(!image)throw new Error('Carica prima un’immagine.');angle=(angle+90)%360;render();}
    function mirrorImage(){if(!image)throw new Error('Carica prima un’immagine.');flip=!flip;render();}
    async function exportImage(){render();const blob=await canvasBlob(canvas,format.value,Number(quality.value)/100);const ext=format.value==='image/png'?'png':format.value==='image/jpeg'?'jpg':'webp';downloadBlob('foglabs-image.'+ext,blob);notice('Immagine esportata.');}
    const buttons=box(body,'STRUMENTI');buttons.append(button('APPLICA ANTEPRIMA',render),button('RUOTA 90°',rotateImage),button('SPECCHIA',mirrorImage),button('ESPORTA IMMAGINE',exportImage));
    state.imageLab={render,rotate:rotateImage,mirror:mirrorImage,export:exportImage,dispose(){if(image?.src?.startsWith('blob:'))URL.revokeObjectURL(image.src);}};
  }
  async function renderPdfLab(body) {
    const intro=box(body,'FOG PDF LAB · DOCUMENTI');intro.append(el('p',{class:'prime-tool-note'},'Unisci più PDF o estrai intervalli di pagine in nuovi file. I documenti vengono elaborati localmente nel browser e non vengono caricati su JARVIS. Massimo 10 PDF e 40 MB complessivi per operazione.'));
    const form=box(body,'SELEZIONE FILE');const file=addField(form,'PDF (PUOI SELEZIONARNE PIÙ DI UNO)',el('input',{type:'file',accept:'application/pdf,.pdf',multiple:true,class:'prime-workspace-input'}));
    const status=el('div',{class:'prime-tool-output'},'Nessun PDF selezionato.');form.append(status);
    const splitBox=box(body,'ESTRAI PAGINE DA UN PDF');const range=addField(splitBox,'PAGINE (ESEMPIO: 1,3-5)',nodeInput('1,3-5','1'));
    let files=[],pdfLib=null,info=[];
    async function lib(){if(!pdfLib)pdfLib=await import('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm');return pdfLib;}
    async function loadFiles(){files=Array.from(file.files||[]);if(!files.length){status.textContent='Nessun PDF selezionato.';info=[];return;}if(files.length>10||files.reduce((s,f)=>s+f.size,0)>40*1024*1024)throw new Error('Limite: 10 file e 40 MB complessivi.');for(const f of files)if(f.type!=='application/pdf'&&!f.name.toLowerCase().endsWith('.pdf'))throw new Error('Formato non PDF: '+f.name);const {PDFDocument}=await lib();info=[];for(const f of files){const doc=await PDFDocument.load(await f.arrayBuffer());info.push({name:f.name,pages:doc.getPageCount(),size:f.size});}status.textContent=info.map(x=>`${x.name} · ${x.pages} pagine · ${(x.size/1024/1024).toFixed(2)} MB`).join('\n');}
    file.addEventListener('change',()=>{loadFiles().catch(error=>{status.textContent=error.message;notice(error.message,true);});});
    async function mergePdfs(){if(!files.length)throw new Error('Seleziona prima i PDF.');const {PDFDocument}=await lib();const merged=await PDFDocument.create();for(const f of files){const src=await PDFDocument.load(await f.arrayBuffer());const pages=await merged.copyPages(src,src.getPageIndices());pages.forEach(page=>merged.addPage(page));}downloadBlob('foglabs-merged.pdf',new Blob([await merged.save()],{type:'application/pdf'}));notice('PDF uniti in un solo documento.');}
    async function extractPages(spec=range.value){if(!files.length)throw new Error('Seleziona un PDF.');if(files.length!==1)throw new Error('Per estrarre pagine seleziona un solo PDF.');const src=await (await lib()).PDFDocument.load(await files[0].arrayBuffer());const indexes=new Set();for(const part of String(spec).split(',')){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw new Error('Intervallo pagine non valido. Usa ad esempio 1,3-5.');const a=Number(m[1]),b=Number(m[2]||m[1]);if(a<1||b<a||b>src.getPageCount())throw new Error('Pagine fuori intervallo. Il PDF contiene '+src.getPageCount()+' pagine.');for(let n=a;n<=b;n++)indexes.add(n-1);}const out=await (await lib()).PDFDocument.create();const pages=await out.copyPages(src,[...indexes].sort((a,b)=>a-b));pages.forEach(page=>out.addPage(page));downloadBlob('foglabs-pages.pdf',new Blob([await out.save()],{type:'application/pdf'}));notice('Pagine estratte nel nuovo PDF.');}
    form.append(button('AGGIORNA INFORMAZIONI PDF',loadFiles),button('UNISCI I PDF SELEZIONATI',mergePdfs));
    splitBox.append(button('ESPORTA PAGINE SELEZIONATE',()=>extractPages()));
    state.pdfLab={loadFiles,merge:mergePdfs,extractPages,dispose(){}};
  }
  async function renderConverter(body) {
    const intro=box(body,'FOG CONVERTER · UNITÀ E MISURE');intro.append(el('p',{class:'prime-tool-note'},'Conversioni locali senza chiamate API. Supporta lunghezza, massa, temperatura, volume, velocità, dati digitali, area, pressione e potenza.'));
    const form=box(body,'CONVERTITORE');
    const categories={
      'Lunghezza':{mm:.001,cm:.01,m:1,km:1000,in:0.0254,ft:0.3048},
      'Massa':{mg:.000001,g:.001,kg:1,t:1000,oz:.028349523125,lb:.45359237},
      'Volume':{ml:.001,l:1,m3:1000,gal:3.785411784},
      'Velocità':{'m/s':1,'km/h':1/3.6,mph:.44704},
      'Dati digitali':{B:1,KB:1000,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1048576,GiB:1073741824},
      'Area':{'mm²':.000001,'cm²':.0001,'m²':1,'km²':1e6,'ft²':.09290304},
      'Pressione':{Pa:1,kPa:1000,bar:100000,psi:6894.757293},
      'Potenza':{W:1,kW:1000,MW:1e6,hp:745.6998716}
    };
    const category=el('select',{class:'prime-workspace-input'});Object.keys(categories).concat(['Temperatura']).forEach(x=>category.append(el('option',{value:x},x)));addField(form,'CATEGORIA',category);
    const amount=addField(form,'VALORE',nodeInput('100','100','number'));const from=el('select',{class:'prime-workspace-input'}),to=el('select',{class:'prime-workspace-input'});addField(form,'DA',from);addField(form,'A',to);
    const output=el('div',{class:'prime-tool-output'},'Risultato in attesa.');form.append(output);
    function refreshUnits(){const names=category.value==='Temperatura'?['°C','°F','K']:Object.keys(categories[category.value]);from.replaceChildren();to.replaceChildren();names.forEach(n=>{from.append(el('option',{value:n},n));to.append(el('option',{value:n},n));});if(names.length>1)to.selectedIndex=1;}
    function convert(value,src,dst,cat=category.value){const x=Number(value);if(!Number.isFinite(x))throw new Error('Inserisci un valore numerico valido.');let result;if(cat==='Temperatura'){let k=src==='°C'?x+273.15:src==='°F'?(x-32)*5/9+273.15:x;if(k<0)throw new Error('Temperatura inferiore allo zero assoluto.');result=dst==='°C'?k-273.15:dst==='°F'?(k-273.15)*9/5+32:k;}else{const units=categories[cat];if(!(src in units&&dst in units))throw new Error('Unità non supportata.');result=x*units[src]/units[dst];}return Number(result.toPrecision(10));}
    function run(){const result=convert(amount.value,from.value,to.value);output.textContent=`${amount.value} ${from.value} = ${result} ${to.value}`;return result;}
    category.addEventListener('change',refreshUnits);form.append(button('CONVERTI',run),button('COPIA RISULTATO',async()=>{if(!output.textContent.includes('='))run();await navigator.clipboard.writeText(output.textContent);notice('Conversione copiata.');}));refreshUnits();run();
    state.converter={convert(value,src,dst,cat){category.value=cat||category.value;refreshUnits();from.value=src;to.value=dst;amount.value=String(value);return run();}};
  }

  async function renderNetwork(body) {
    const panel = box(body, 'DIAGNOSTICA CONNETTIVITÀ'); const results = el('div', { class: 'prime-workspace-list' }); panel.append(results);
    results.append(el('p', {}, 'Connessione browser: ' + (navigator.onLine ? 'ONLINE' : 'OFFLINE')));
    const started = performance.now();
    try {
      const data = await ownerFetch('/api/owner/status'); const rtt = Math.round(performance.now() - started);
      results.append(el('p', {}, 'AETHER API: RAGGIUNGIBILE · RTT ' + rtt + ' ms'));
      results.append(el('p', {}, 'D1 workspace: ' + (data.services?.primeWorkspaceBound ? 'CONFIGURATO' : 'NON CONFIGURATO')));
      results.append(el('p', {}, 'Google Chat webhook: ' + (data.services?.googleChatConfigured ? 'CONFIGURATO' : 'ASSENTE')));
    } catch (error) { results.append(el('p', {}, 'AETHER API: NON RAGGIUNGIBILE · ' + error.message)); }
    results.append(el('p', {}, 'Questa diagnostica non esegue scansioni della rete locale e non legge dispositivi non autorizzati.'));
  }
  async function renderWatch(body) {
    const panel = box(body, 'STATO SERVIZI'); const results = el('div', { class: 'prime-workspace-list' }); panel.append(results);
    const [health, status] = await Promise.all([ownerFetch('/api/owner/health'), ownerFetch('/api/owner/status')]);
    for (const item of health.checks || []) results.append(el('p', {}, `${item.label}: ${item.detail}`));
    results.append(el('p', {}, 'Memoria D1 condivisa: ' + (status.services?.cloudMemoryBound ? 'CONFIGURATA' : 'NON CONFIGURATA')));
    results.append(el('p', {}, 'Archivio PRIME D1: ' + (status.services?.primeWorkspaceBound ? 'CONFIGURATO' : 'NON CONFIGURATO')));
    results.append(el('p', {}, 'Verificato: ' + new Date().toLocaleString('it-IT')));
    panel.append(button('AGGIORNA', () => open('watch')));
  }
  async function renderOS(body) {
    const panel = box(body, 'FOGLABS PRIVATE OS');
    const data = await ownerFetch('/api/owner/status');
    const tiles = [
      ['OWNER SESSION', 'VALIDA'], ['GOOGLE CHAT', data.services?.googleChatConfigured ? 'WEBHOOK CONFIGURATO' : 'NON CONFIGURATO'],
      ['MEMORY D1', data.services?.cloudMemoryBound ? 'CONFIGURATA' : 'BROWSER / NON COLLEGATA'],
      ['PRIME WORKSPACE', data.services?.primeWorkspaceBound ? 'D1 ONLINE' : 'D1 DA CONFIGURARE']
    ];
    for (const [name, value] of tiles) panel.append(el('article', { class: 'prime-workspace-item' }, name + ' · ' + value));
    panel.append(button('APRI FOG MEMORY', () => open('memory')), button('APRI AGENT ORCHESTRATOR', () => open('agent-orchestrator')), button('APRI WATCH', () => open('watch')));
  }
  async function renderFogLabXray(body){
    const intro=box(body,'FOG XRAY · AI EXPLODED VIEW');intro.classList.add('foglab-xray-intro');
    intro.append(el('p',{class:'prime-tool-note'},'Carica una o più viste, inserisci le dimensioni reali disponibili e chiedi all’IA una scomposizione in parti. Il modello 3D è una ricostruzione concettuale: quote e componenti nascosti sono stime, non misure certificate. Per precisione di produzione usa CAD/STL o più viste quotate.'));
    const layout=el('div',{class:'foglab-xray-layout'});body.append(layout);
    const controls=box(layout,'01 / INPUT · ANALISI VISIONE');controls.classList.add('foglab-xray-controls');
    const file=el('input',{type:'file',accept:'image/*',class:'prime-workspace-input',multiple:true});addField(controls,'IMMAGINE / VISTE DI RIFERIMENTO · FINO A 4',file);
    const preview=el('img',{class:'foglab-xray-source',alt:'Immagine di riferimento caricata',hidden:true});controls.append(preview);
    const dimension=nodeInput('Es. 120','120','number');dimension.min='1';dimension.max='5000';dimension.step='0.1';addField(controls,'LARGHEZZA REALE NOTA · mm (OBBLIGATORIA)',dimension);
    const dimensionHeight=nodeInput('Es. 80 (facoltativa)','','number');dimensionHeight.min='1';dimensionHeight.max='5000';dimensionHeight.step='0.1';addField(controls,'ALTEZZA REALE NOTA · mm (FACOLTATIVA)',dimensionHeight);
    const dimensionDepth=nodeInput('Es. 35 (facoltativa)','','number');dimensionDepth.min='1';dimensionDepth.max='5000';dimensionDepth.step='0.1';addField(controls,'PROFONDITÀ REALE NOTA · mm (FACOLTATIVA)',dimensionDepth);
    const model=el('select',{class:'prime-workspace-input'});model.append(el('option',{value:''},'Carica modelli vision AI Horde…'));addField(controls,'MODELLO VISIONE AI',model);
    const details=nodeArea('Materiale noto, vista, componenti sospetti, modello o contesto…');addField(controls,'NOTE TECNICHE (FACOLTATIVE)',details);
    const run=button('ANALIZZA IMMAGINE + GENERA ESPLOSO 3D',async()=>{await analyse();},'subbtn primary');controls.append(run);
    const modelStatus=el('p',{class:'prime-tool-note'},'AI HORDE · modelli caricati su richiesta.');controls.append(modelStatus);
    const stageBox=box(layout,'02 / ASSEMBLY VIEW · MODELLO 3D');stageBox.classList.add('foglab-xray-stagebox');
    const stage=el('div',{class:'foglab-xray-stage'});const canvas=el('canvas',{class:'foglab-xray-canvas','aria-label':'Modello 3D esploso interattivo'});const fallbackCanvas=el('canvas',{class:'foglab-xray-fallback','aria-label':'Schema esploso tecnico di riserva'});fallbackCanvas.hidden=true;const labelLayer=el('div',{class:'foglab-xray-label-layer','aria-hidden':'true'});stage.append(canvas,fallbackCanvas,labelLayer);
    const overlay=el('div',{class:'foglab-xray-overlay'},'FOG XRAY / STANDBY · IN ATTESA DI ANALISI');stage.append(overlay);stageBox.append(stage);
    const toolbar=el('div',{class:'foglab-xray-toolbar'});const slider=el('input',{type:'range',min:0,max:100,value:0,class:'prime-tool-range'});addField(toolbar,'ESPLOSIONE · 0% ↔ 100%',slider);const reset=button('RICOMPONI',()=>animateExplosion(0));const explode=button('ESPLODI PARTI',()=>animateExplosion(78));toolbar.append(reset,explode);stageBox.append(toolbar);
    const actionRow=el('div',{class:'foglab-xray-actions'});const labelToggle=button('ETICHETTE · ON',toggleLabels);const wireToggle=button('WIRE · OFF',toggleWireframe);const isolateToggle=button('ISOLA COMPONENTE',toggleIsolation);const showAllButton=button('MOSTRA TUTTO',showAllParts);const viewButton=button('CENTRA MODELLO',frameXrayModel);actionRow.append(labelToggle,wireToggle,isolateToggle,showAllButton,viewButton);stageBox.append(actionRow);
    const scaleInfo=el('div',{class:'foglab-xray-metrics'},'SCALA NON ANCORA CALCOLATA');stageBox.append(scaleInfo);
    const partsBox=box(body,'03 / COMPONENTI · QUOTE · CONFIDENZA');const partsList=el('div',{class:'foglab-xray-parts'},'Nessuna parte analizzata.');partsBox.append(partsList);const selectedInfo=el('div',{class:'foglab-xray-selected'},'Seleziona un componente per isolarlo e consultarne i dati.');partsBox.append(selectedInfo);
    const resultBox=box(body,'04 / SPIEGAZIONE TECNICA');const explanation=el('div',{class:'prime-tool-output'},'Carica un’immagine per ricevere una descrizione tecnica, una lista dei componenti e una vista esplosa schematica.');resultBox.append(explanation);
    const exportRow=el('div',{class:'foglab-xray-actions'});const exportGlbButton=button('ESPORTA MODELLO GLB',exportXrayGlb);const exportBomButton=button('ESPORTA DISTINTA CSV',exportXrayBom);const exportJsonButton=button('ESPORTA ANALISI JSON',exportXrayJson);exportRow.append(exportGlbButton,exportBomButton,exportJsonButton);resultBox.append(exportRow);
    const saveBtn=button('SALVA NEL REGISTRO FOG LAB',async()=>{if(!analysis)throw new Error('Prima genera una vista esplosa.');const id='foglab-xray-'+(crypto.randomUUID?.()||Date.now());const now=new Date().toISOString();const item={id,kind:'knowledge',title:'[FOG LAB] VISTA ESPLOSA AI · '+(analysis.object_name||'Oggetto analizzato'),content:JSON.stringify(analysis,null,2),meta:{labType:'exploded',referenceMm:{width:Number(dimension.value),height:Number(dimensionHeight.value)||null,depth:Number(dimensionDepth.value)||null},measurementBasis:'user-reference-dimensions-and-ai-ratios',approximate:true,partsCount:analysis.parts.length},createdAt:now,updatedAt:now};try{await save(item);notice('Analisi e vista esplosa salvate nel workspace D1.');}catch(error){const key='foglabs.fogLab.records.v1';const rows=JSON.parse(localStorage.getItem(key)||'[]');rows.push({...item,title:item.title.replace(/^\[FOG LAB\]\s*/,''),storage:'LOCAL'});localStorage.setItem(key,JSON.stringify(rows.slice(-300)));notice('Salvata localmente; D1 non disponibile: '+String(error.message||error).slice(0,100),true);}},'subbtn primary');saveBtn.disabled=true;resultBox.append(saveBtn);
    let sourceDataUrl='',analysis=null,three=null,renderer=null,scene=null,camera=null,controls3d=null,group=null,animation=0,resizeObserver=null,partObjects=[],fallbackCleanup=null,rendererCleanup=null,fallbackDraw=null,labelsVisible=true,wireframeEnabled=false,selectedPartIndex=-1,isolatedPartIndex=-1,explosionAnimation=0,GLTFExporterClass=null,raycaster=null,pointerDown=null;
    async function readImage(fileValues){const files=[...fileValues].slice(0,4);if(!files.length)return '';const bitmaps=[];try{for(const imageFile of files){if(!imageFile.type.startsWith('image/'))throw new Error('Tutti i file devono essere immagini.');bitmaps.push(await createImageBitmap(imageFile));}const cellW=680,cellH=480,cols=Math.min(2,bitmaps.length),rows=Math.ceil(bitmaps.length/2),c=document.createElement('canvas');c.width=cellW*cols;c.height=cellH*rows;const ctx=c.getContext('2d',{alpha:false});ctx.fillStyle='#050505';ctx.fillRect(0,0,c.width,c.height);bitmaps.forEach((bitmap,index)=>{const scale=Math.min((cellW-24)/bitmap.width,(cellH-24)/bitmap.height);const w=bitmap.width*scale,h=bitmap.height*scale,x=(index%2)*cellW+(cellW-w)/2,y=Math.floor(index/2)*cellH+(cellH-h)/2;ctx.drawImage(bitmap,x,y,w,h);ctx.strokeStyle='#dca45f';ctx.lineWidth=2;ctx.strokeRect((index%2)*cellW+8,Math.floor(index/2)*cellH+8,cellW-16,cellH-16);});const data=c.toDataURL('image/jpeg',.72);if(data.length>700000)throw new Error('Immagini troppo pesanti: riduci numero o risoluzione delle viste.');return data;}finally{bitmaps.forEach(bitmap=>bitmap.close?.());}}
    async function loadModels(){model.disabled=true;modelStatus.textContent='RICERCA MODELLI VISION AI HORDE…';try{const response=await fetch('/api/ai/vision-models',{credentials:'same-origin',cache:'no-store'});const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok)throw new Error(data.error||'Catalogo modelli vision non disponibile (HTTP '+response.status+').');const available=Array.isArray(data.models)?data.models:[];model.replaceChildren(el('option',{value:''},'Seleziona modello vision…'));for(const m of available){const option=el('option',{value:m.id},m.id+' · '+m.workers+' worker · coda '+m.queued);option.dataset.maxTokens=String(m.max_tokens||1200);option.dataset.json=m.supports_json?'1':'0';model.append(option);}if(available.length){const preferred=available.find(m=>m.supports_json&&m.max_tokens>=1200)||available.find(m=>m.max_tokens>=900)||available[0];model.value=preferred.id;modelStatus.textContent=available.length+' MODELLI VISION ONLINE · PRESELEZIONATO '+preferred.id+(preferred.supports_json?' · JSON STRUTTURATO':' · JSON DA PROMPT')+'.';}else modelStatus.textContent='NESSUN WORKER VISION ONLINE: AI HORDE non ha al momento un modello con ingresso immagine disponibile.';}catch(error){modelStatus.textContent='CATALOGO VISION NON DISPONIBILE · '+String(error.message||error).slice(0,220);}finally{model.disabled=false;}}
    function extractJsonObject(rawText){
      const text=String(rawText||'').replace(/```(?:json)?/gi,'').trim();
      const start=text.indexOf('{');if(start<0)return '';
      let depth=0,inString=false,escaped=false;
      for(let index=start;index<text.length;index++){
        const ch=text[index];
        if(inString){if(escaped){escaped=false;continue;}if(ch==='\\'){escaped=true;continue;}if(ch==='"')inString=false;continue;}
        if(ch==='"'){inString=true;continue;}
        if(ch==='{')depth++;else if(ch==='}'){depth--;if(depth===0)return text.slice(start,index+1);}
      }
      return '';
    }
    function cleanAnalysis(value,references){
      const objectName=String(value.object_name||value.name||'Oggetto non identificato').slice(0,120);const parts=(Array.isArray(value.parts)?value.parts:[]).slice(0,18).map((part,index)=>{
        const ratio=(n,fallback)=>Math.min(1.8,Math.max(.03,Number.isFinite(Number(n))?Number(n):fallback));
        const widthRatio=ratio(part.width_ratio,.25),heightRatio=ratio(part.height_ratio,.16),depthRatio=ratio(part.depth_ratio,.12);const widthMm=references.width*widthRatio,heightMm=(references.height||references.width)*heightRatio,depthMm=(references.depth||references.width)*depthRatio;
        const confidence=Math.max(0,Math.min(1,Number(part.confidence)||.35));
        return {name:String(part.name||'Componente '+(index+1)).slice(0,90),shape:['box','cylinder','sphere','board','cone','torus'].includes(String(part.shape))?String(part.shape):'box',width_ratio:widthRatio,height_ratio:heightRatio,depth_ratio:depthRatio,width_mm:widthMm,height_mm:heightMm,depth_mm:depthMm,x:Math.max(-1,Math.min(1,Number(part.x)||0)),y:Math.max(-1,Math.min(1,Number(part.y)||0)),z:Math.max(-1,Math.min(1,Number(part.z)||0)),description:String(part.description||'Descrizione non disponibile').slice(0,280),confidence,inferred:part.inferred===true||part.hidden===true};
      }).filter(part=>part.width_mm>0&&part.height_mm>0&&part.depth_mm>0);
      if(!parts.length)throw new Error('Il modello non ha restituito parti utilizzabili. Riprova con una foto più nitida e una dimensione di riferimento.');
      return {object_name:objectName,description:String(value.description||'Scomposizione visiva approssimativa.').slice(0,1400),measurement_basis:'Dimensioni note fornite dall’utente: larghezza '+references.width+' mm; altezza '+(references.height||'non fornita')+' mm; profondità '+(references.depth||'non fornita')+' mm. Le quote delle parti derivano da rapporti stimati dall’IA e non sono misure fisiche verificate. Se altezza o profondità non sono fornite, sono stime basate sulla larghezza.',reference_dimensions_mm:references,parts};
    }
    function disposeScene(){
      if(animation)cancelAnimationFrame(animation);animation=0;if(explosionAnimation)cancelAnimationFrame(explosionAnimation);explosionAnimation=0;
      if(resizeObserver)resizeObserver.disconnect();resizeObserver=null;
      if(fallbackCleanup){try{fallbackCleanup();}catch{}fallbackCleanup=null;}if(rendererCleanup){try{rendererCleanup();}catch{}rendererCleanup=null;}fallbackDraw=null;
      if(controls3d)controls3d.dispose();controls3d=null;
      for(const item of partObjects){if(item.connector){scene?.remove(item.connector);item.connector.geometry?.dispose?.();item.connector.material?.dispose?.();}item.label?.remove?.();}
      if(group){group.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material?.dispose?.();});}
      if(renderer){try{renderer.dispose();}catch{}renderer=null;}
      labelLayer.replaceChildren();labelLayer.hidden=false;labelsVisible=true;labelToggle.textContent='ETICHETTE · ON';wireToggle.textContent='WIRE · OFF';isolateToggle.textContent='ISOLA COMPONENTE';scene=null;camera=null;group=null;partObjects=[];three=null;raycaster=null;GLTFExporterClass=null;selectedPartIndex=-1;isolatedPartIndex=-1;wireframeEnabled=false;
      canvas.hidden=false;fallbackCanvas.hidden=true;
    }
    function drawSchematicFallback(data,error){
      const ctx=fallbackCanvas.getContext('2d');if(!ctx)throw new Error('Canvas 2D non disponibile per lo schema di riserva.');
      canvas.hidden=true;fallbackCanvas.hidden=false;labelLayer.hidden=true;
      let rotation=0,dragging=false,lastX=0,lastY=0;
      const draw=()=>{
        const rect=stage.getBoundingClientRect(),width=Math.max(300,rect.width),height=Math.max(280,rect.height),dpr=Math.min(2,window.devicePixelRatio||1);
        if(fallbackCanvas.width!==Math.round(width*dpr)||fallbackCanvas.height!==Math.round(height*dpr)){fallbackCanvas.width=Math.round(width*dpr);fallbackCanvas.height=Math.round(height*dpr);}
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);ctx.fillStyle='#030303';ctx.fillRect(0,0,width,height);
        ctx.strokeStyle='rgba(255,177,59,.13)';ctx.lineWidth=1;for(let x=0;x<width;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke();}for(let y=0;y<height;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke();}
        const cx=width/2,cy=height/2,explode=Number(slider.value)/100,cos=Math.cos(rotation),sin=Math.sin(rotation);
        ctx.strokeStyle='rgba(255,177,59,.48)';ctx.setLineDash([5,5]);ctx.beginPath();ctx.ellipse(cx,cy,width*.28,height*.25,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        data.parts.forEach((part,index)=>{
          const ox=(Number(part.x)||0)*width*.12,oy=-(Number(part.y)||0)*height*.12,oz=(Number(part.z)||0)*32;
          const bx=ox*cos-oz*sin, bz=ox*sin+oz*cos;
          const direction=Math.hypot(bx,oy,bz)||1,spread=explode*(42+index%4*10);
          const x=cx+bx+bx/direction*spread,y=cy+oy+oy/direction*spread;
          const w=Math.max(18,Math.min(90,part.width_ratio*width*.18)),h=Math.max(14,Math.min(72,part.height_ratio*height*.2)),depth=Math.max(7,Math.min(30,part.depth_ratio*35));
          const left=x-w/2,top=y-h/2,skew=depth*.62;
          ctx.strokeStyle='#f0c27b';ctx.fillStyle='rgba(170,105,34,.18)';ctx.lineWidth=1.5;
          ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left+skew,top-depth*.45);ctx.lineTo(left+w+skew,top-depth*.45);ctx.lineTo(left+w,top);ctx.closePath();ctx.fill();ctx.stroke();
          ctx.fillStyle='rgba(110,69,24,.24)';ctx.beginPath();ctx.moveTo(left+w,top);ctx.lineTo(left+w+skew,top-depth*.45);ctx.lineTo(left+w+skew,top+h-depth*.45);ctx.lineTo(left+w,top+h);ctx.closePath();ctx.fill();ctx.stroke();
          ctx.beginPath();ctx.rect(left,top,w,h);ctx.fillStyle='rgba(170,105,34,.16)';ctx.fill();ctx.stroke();
          ctx.strokeStyle='rgba(255,177,59,.38)';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(cx+ox,cy+oy);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='#efd3a4';ctx.font='10px ui-monospace,Consolas,monospace';ctx.fillText(String(index+1).padStart(2,'0')+' · '+part.name.slice(0,22),Math.min(width-165,left),Math.max(16,top-7));
        });
        ctx.fillStyle='#dca45f';ctx.font='9px ui-monospace,Consolas,monospace';ctx.fillText('FOG XRAY / SCHEMATIC FALLBACK · '+data.parts.length+' PARTI',12,height-14);
      };
      fallbackDraw=draw;draw();
      const onDown=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;fallbackCanvas.setPointerCapture?.(e.pointerId);};
      const onMove=e=>{if(!dragging)return;rotation+=(e.clientX-lastX)*.009;lastX=e.clientX;lastY=e.clientY;draw();};
      const onUp=()=>{dragging=false;};
      const onResize=()=>draw();
      fallbackCanvas.addEventListener('pointerdown',onDown);fallbackCanvas.addEventListener('pointermove',onMove);fallbackCanvas.addEventListener('pointerup',onUp);fallbackCanvas.addEventListener('pointercancel',onUp);window.addEventListener('resize',onResize);
      fallbackCleanup=()=>{fallbackCanvas.removeEventListener('pointerdown',onDown);fallbackCanvas.removeEventListener('pointermove',onMove);fallbackCanvas.removeEventListener('pointerup',onUp);fallbackCanvas.removeEventListener('pointercancel',onUp);window.removeEventListener('resize',onResize);};
      overlay.textContent='FOG XRAY / SCHEMA TECNICO · MOTORE 3D NON DISPONIBILE';
      modelStatus.textContent='WEBGL/CDN NON DISPONIBILE · ATTIVA VISTA SCHEMATICA 2D INTERATTIVA · '+String(error?.message||error).slice(0,120);
    }
    async function renderModel(data){
      disposeScene();overlay.textContent='INIZIALIZZAZIONE MOTORE 3D…';
      try{
        const base='https://cdn.jsdelivr.net/npm/three@0.170.0/';
        const THREE=await import(base+'build/three.module.js');
        const {OrbitControls}=await import(base+'examples/jsm/controls/OrbitControls.js');
        const {GLTFExporter}=await import(base+'examples/jsm/exporters/GLTFExporter.js');
        three=THREE;GLTFExporterClass=GLTFExporter;
        const deviceMode=document.documentElement.dataset.deviceMode||'full',liteRender=deviceMode==='lite',balancedRender=deviceMode==='balanced';
        scene=new THREE.Scene();scene.background=new THREE.Color('#030303');camera=new THREE.PerspectiveCamera(42,1,.01,100);camera.position.set(3.2,2.4,4.4);
        renderer=new THREE.WebGLRenderer({canvas,antialias:!liteRender&&!balancedRender,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(liteRender ? 0.78 : (balancedRender ? 1 : 1.35),window.devicePixelRatio||1));renderer.setClearColor(0x030303,1);
        scene.add(new THREE.AmbientLight(0xf0c27b,.82));const key=new THREE.DirectionalLight(0xffe6c1,2.0);key.position.set(4,5,4);scene.add(key);const fill=new THREE.DirectionalLight(0xd38c42,.9);fill.position.set(-4,1,-2);scene.add(fill);
        const grid=new THREE.GridHelper(6,24,0x805b30,0x332a1d);grid.position.y=-1.5;scene.add(grid);
        group=new THREE.Group();scene.add(group);const palette=[0xdca45f,0xb78036,0xffcb73,0x805b30,0xe8c58d,0xa56e2e];
        const maxW=Math.max(...data.parts.map(p=>p.width_mm),1),scale=1.8/maxW;
        const fallbackDirection=index=>{const y=1-2*(index+.5)/data.parts.length;const radius=Math.sqrt(Math.max(0,1-y*y));const angle=index*2.399963229728653;return new THREE.Vector3(Math.cos(angle)*radius,y,Math.sin(angle)*radius);};
        for(let index=0;index<data.parts.length;index++){
          const part=data.parts[index],w=part.width_mm*scale,h=part.height_mm*scale,d=part.depth_mm*scale;
          let geometry;
          if(part.shape==='cylinder')geometry=new THREE.CylinderGeometry(Math.max(w,d)/2,Math.max(w,d)/2,h,28);
          else if(part.shape==='sphere')geometry=new THREE.SphereGeometry(Math.max(w,h,d)/2,24,16);
          else if(part.shape==='cone')geometry=new THREE.ConeGeometry(Math.max(w,d)/2,h,24);
          else if(part.shape==='torus')geometry=new THREE.TorusGeometry(Math.max(w,d)*.34,Math.max(.018,Math.min(w,h,d)*.12),10,28);
          else if(part.shape==='board')geometry=new THREE.BoxGeometry(w,Math.max(.035,Math.min(h,Math.max(w,d)*.09)),d);
          else geometry=new THREE.BoxGeometry(w,h,d);
          const color=palette[index%palette.length];
          const material=new THREE.MeshStandardMaterial({color,metalness:.28,roughness:.48,transparent:true,opacity:.94,emissive:color,emissiveIntensity:.1});
          const mesh=new THREE.Mesh(geometry,material);mesh.name=part.name;
          const pos=new THREE.Vector3(part.x,part.y,part.z);
          if(pos.length()<.08)pos.copy(fallbackDirection(index)).multiplyScalar(.22+index%3*.035);else pos.multiplyScalar(.34);
          mesh.position.copy(pos);
          const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geometry),new THREE.LineBasicMaterial({color:0xffdfaa,transparent:true,opacity:.72}));mesh.add(edges);group.add(mesh);
          const direction=pos.clone();if(direction.length()<.05)direction.copy(fallbackDirection(index));direction.normalize();
          const distance=Math.max(w,h,d)*1.35+.12;
          const connectorGeometry=new THREE.BufferGeometry().setFromPoints([pos,pos.clone()]);
          const connector=new THREE.Line(connectorGeometry,new THREE.LineDashedMaterial({color:0xdca45f,dashSize:.045,gapSize:.035,transparent:true,opacity:.6}));connector.computeLineDistances();scene.add(connector);
          const label=el('div',{class:'foglab-xray-part-label'},String(index+1).padStart(2,'0')+' · '+part.name.slice(0,28));label.dataset.selected='false';labelLayer.append(label);
          partObjects.push({mesh,base:pos.clone(),direction,distance,part,connector,label,color});
        }
        controls3d=new OrbitControls(camera,renderer.domElement);controls3d.enableDamping=!liteRender;controls3d.dampingFactor=.075;controls3d.minDistance=.6;controls3d.maxDistance=18;
        raycaster=new THREE.Raycaster();pointerDown=null;
        const onPointerDown=e=>{pointerDown={x:e.clientX,y:e.clientY};};
        const onPointerUp=e=>{if(!pointerDown||Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y)>6){pointerDown=null;return;}pointerDown=null;const rect=renderer.domElement.getBoundingClientRect();const pointer=new THREE.Vector2(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(partObjects.map(x=>x.mesh),false);if(hits.length){const index=partObjects.findIndex(x=>x.mesh===hits[0].object);if(index>=0)selectXrayPart(index);}};
        renderer.domElement.addEventListener('pointerdown',onPointerDown);renderer.domElement.addEventListener('pointerup',onPointerUp);
        const resize=()=>{const width=Math.max(280,stage.clientWidth),height=Math.max(260,stage.clientHeight);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);updateXrayLabels();};resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);resize();
        frameXrayModel();selectXrayPart(0);
        const renderGap=liteRender?85:(balancedRender?32:0),labelGap=liteRender?210:(balancedRender?130:85);let lastRender=0,lastLabelUpdate=0;
        const animate=now=>{if(document.hidden){animation=0;return;}animation=requestAnimationFrame(animate);controls3d?.update();if(now-lastRender>=renderGap){renderer?.render(scene,camera);lastRender=now;}if(now-lastLabelUpdate>labelGap){updateXrayLabels();lastLabelUpdate=now;}};
        const startAnimation=()=>{if(!animation&&!document.hidden)animation=requestAnimationFrame(animate);};
        const onVisibilityChange=()=>{if(document.hidden){if(animation)cancelAnimationFrame(animation);animation=0;}else startAnimation();};
        document.addEventListener('visibilitychange',onVisibilityChange);
        rendererCleanup=()=>{renderer?.domElement?.removeEventListener('pointerdown',onPointerDown);renderer?.domElement?.removeEventListener('pointerup',onPointerUp);document.removeEventListener('visibilitychange',onVisibilityChange);};
        startAnimation();
        updateExplosion();overlay.textContent='FOG XRAY / LIVE 3D · '+data.parts.length+' COMPONENTI · SELEZIONA UNA PARTE O TRASCINA PER RUOTARE · PROFILO '+deviceMode.toUpperCase();
      }catch(error){disposeScene();drawSchematicFallback(data,error);}
    }
    function updateExplosion(){
      const factor=Number(slider.value)/100;if(fallbackDraw){fallbackDraw();return;}
      for(const item of partObjects){
        const position=item.base.clone().addScaledVector(item.direction,item.distance*factor);item.mesh.position.copy(position);
        if(item.connector){const attr=item.connector.geometry.attributes.position;attr.setXYZ(0,item.base.x,item.base.y,item.base.z);attr.setXYZ(1,position.x,position.y,position.z);attr.needsUpdate=true;item.connector.computeLineDistances();item.connector.visible=factor>.025&&item.mesh.visible;}
      }
      updateXrayLabels();
    }
    function animateExplosion(target){
      if(explosionAnimation)cancelAnimationFrame(explosionAnimation);const from=Number(slider.value),to=Math.max(0,Math.min(100,Number(target)||0)),started=performance.now(),duration=620;
      const step=now=>{const t=Math.min(1,(now-started)/duration),ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;slider.value=String(Math.round(from+(to-from)*ease));updateExplosion();if(t<1)explosionAnimation=requestAnimationFrame(step);else explosionAnimation=0;};explosionAnimation=requestAnimationFrame(step);
    }
    function updateXrayLabels(){
      if(!three||!camera||!partObjects.length||!labelsVisible||labelLayer.hidden)return;const rect=stage.getBoundingClientRect(),width=rect.width,height=rect.height;if(!width||!height)return;
      const point=new three.Vector3();for(const item of partObjects){if(!item.mesh.visible){item.label.hidden=true;continue;}item.mesh.getWorldPosition(point);point.project(camera);const visible=point.z>-1&&point.z<1&&Math.abs(point.x)<1.12&&Math.abs(point.y)<1.12;item.label.hidden=!visible;if(visible){item.label.style.left=((point.x*.5+.5)*width)+'px';item.label.style.top=((-point.y*.5+.5)*height)+'px';}}
    }
    function selectXrayPart(index){
      if(!Number.isInteger(index)||index<0||index>=partObjects.length)return;selectedPartIndex=index;
      for(let i=0;i<partObjects.length;i++){const item=partObjects[i],selected=i===index;item.mesh.material.emissiveIntensity=selected?.48:.1;item.mesh.material.emissive.setHex(selected?0x9b6b27:item.color);item.label.dataset.selected=selected?'true':'false';}
      const part=partObjects[index].part;selectedInfo.textContent=String(index+1).padStart(2,'0')+' · '+part.name+'\nFORMA: '+part.shape.toUpperCase()+'\nDIMENSIONI STIMATE: '+part.width_mm.toFixed(1)+' × '+part.height_mm.toFixed(1)+' × '+part.depth_mm.toFixed(1)+' mm\nCONFIDENZA: '+Math.round(part.confidence*100)+'%'+(part.inferred?' · COMPONENTE INFERITO':' · COMPONENTE OSSERVATO')+'\n'+part.description;
      [...partsList.children].forEach((row,i)=>row.setAttribute('aria-pressed',i===index?'true':'false'));updateXrayLabels();
    }
    function toggleLabels(){labelsVisible=!labelsVisible;labelToggle.textContent='ETICHETTE · '+(labelsVisible?'ON':'OFF');labelLayer.hidden=!labelsVisible;updateXrayLabels();}
    function toggleWireframe(){wireframeEnabled=!wireframeEnabled;for(const item of partObjects)item.mesh.material.wireframe=wireframeEnabled;wireToggle.textContent='WIRE · '+(wireframeEnabled?'ON':'OFF');}
    function toggleIsolation(){if(selectedPartIndex<0||!partObjects.length)throw new Error('Seleziona prima un componente.');isolatedPartIndex=isolatedPartIndex===selectedPartIndex?-1:selectedPartIndex;for(let i=0;i<partObjects.length;i++){const visible=isolatedPartIndex<0||i===isolatedPartIndex;partObjects[i].mesh.visible=visible;if(partObjects[i].connector)partObjects[i].connector.visible=visible&&Number(slider.value)>2;}isolateToggle.textContent=isolatedPartIndex<0?'ISOLA COMPONENTE':'RIPRISTINA ASSIEME';updateXrayLabels();}
    function showAllParts(){isolatedPartIndex=-1;for(const item of partObjects){item.mesh.visible=true;if(item.connector)item.connector.visible=Number(slider.value)>2;}isolateToggle.textContent='ISOLA COMPONENTE';updateXrayLabels();}
    function frameXrayModel(){if(!group||!camera||!three)return;const bounds=new three.Box3().setFromObject(group);if(bounds.isEmpty())return;const sphere=bounds.getBoundingSphere(new three.Sphere()),radius=Math.max(.2,sphere.radius),distance=radius/(2*Math.tan(three.MathUtils.degToRad(camera.fov*.5)))*1.75;camera.position.copy(sphere.center).add(new three.Vector3(distance*.9,distance*.68,distance));camera.near=Math.max(.005,radius/1000);camera.far=Math.max(100,radius*40);camera.updateProjectionMatrix();controls3d?.target.copy(sphere.center);if(controls3d){controls3d.minDistance=radius*.12;controls3d.maxDistance=radius*30;controls3d.update();}}
    async function exportXrayGlb(){
      if(!analysis||!group||!GLTFExporterClass)throw new Error('Prima completa un’analisi con motore 3D WebGL disponibile.');const previous=Number(slider.value),previousIsolation=isolatedPartIndex;
      try{showAllParts();slider.value='0';updateExplosion();const exporter=new GLTFExporterClass();const result=await new Promise((resolve,reject)=>exporter.parse(group,resolve,reject,{binary:true,onlyVisible:true}));downloadBlob('fog-xray-'+(analysis.object_name||'modello').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.glb',new Blob([result],{type:'model/gltf-binary'}));notice('GLB esportato. È una ricostruzione concettuale derivata dall’analisi, non una scansione metrologica.');}finally{slider.value=String(previous);updateExplosion();if(previousIsolation>=0){isolatedPartIndex=previousIsolation;for(let i=0;i<partObjects.length;i++){partObjects[i].mesh.visible=i===previousIsolation;if(partObjects[i].connector)partObjects[i].connector.visible=i===previousIsolation&&Number(slider.value)>2;}isolateToggle.textContent='RIPRISTINA ASSIEME';}else isolateToggle.textContent='ISOLA COMPONENTE';updateXrayLabels(); }
    }
    function exportXrayBom(){if(!analysis)throw new Error('Prima genera una vista esplosa.');const rows=[['Componente','Forma','Larghezza stimata mm','Altezza stimata mm','Profondita stimata mm','Confidenza','Inferito','Descrizione'],...analysis.parts.map(part=>[part.name,part.shape,part.width_mm.toFixed(2),part.height_mm.toFixed(2),part.depth_mm.toFixed(2),Math.round(part.confidence*100)+'%',part.inferred?'SI':'NO',part.description])];const csv=rows.map(row=>row.map(value=>{const text=String(value??'');return /[",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;}).join(',')).join('\r\n');downloadText('fog-xray-distinta-componenti.csv',csv,'text/csv');}
    function exportXrayJson(){if(!analysis)throw new Error('Prima genera una vista esplosa.');downloadText('fog-xray-analysis.json',JSON.stringify({format:'FOGLABS-FOG-XRAY',version:2,generatedAt:new Date().toISOString(),notice:'Quote e geometrie sono stime da immagini e non sono certificate.',...analysis},null,2),'application/json');}
    function drawParts(data){
      partsList.replaceChildren();for(const [index,part] of data.parts.entries()){
        const row=el('article',{class:'prime-workspace-item',role:'button',tabindex:'0','aria-pressed':index===selectedPartIndex?'true':'false'});
        row.append(el('b',{},String(index+1).padStart(2,'0')+' · '+part.name));row.append(el('p',{},`${part.shape.toUpperCase()} · ${part.width_mm.toFixed(1)} × ${part.height_mm.toFixed(1)} × ${part.depth_mm.toFixed(1)} mm`));row.append(el('p',{},part.description));
        const flags=['CONFIDENZA '+Math.round(part.confidence*100)+'%'];if(part.inferred)flags.push('COMPONENTE INFERITO');row.append(el('small',{class:'prime-tool-note'},flags.join(' · ')));
        row.addEventListener('click',()=>selectXrayPart(index));row.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectXrayPart(index);}});partsList.append(row);
      }
      if(data.parts.length)selectXrayPart(0);
    }
    async function analyse(){
      if(!sourceDataUrl)throw new Error('Carica prima una foto dell’oggetto.');const references={width:Number(dimension.value),height:dimensionHeight.value.trim()?Number(dimensionHeight.value):null,depth:dimensionDepth.value.trim()?Number(dimensionDepth.value):null};if(!Number.isFinite(references.width)||references.width<=0||references.width>5000)throw new Error('Inserisci una larghezza di riferimento valida, in millimetri.');for(const key of ['height','depth'])if(references[key]!==null&&(!Number.isFinite(references[key])||references[key]<=0||references[key]>5000))throw new Error('Le dimensioni facoltative devono essere numeri positivi in millimetri.');
      const profiles=JSON.parse(localStorage.getItem(AI_PROFILES_KEY)||'{}');const activeId=String(localStorage.getItem(AI_ACTIVE_KEY)||'').trim();const activeProfile=profiles[activeId]||{};const connectedProfile=(typeof remoteAIProfile!=='undefined'&&remoteAIProfile?.provider==='aihorde')?remoteAIProfile:{};const horde=profiles.aihorde?.api_key?profiles.aihorde:(activeId==='aihorde'&&activeProfile.api_key?activeProfile:connectedProfile);const apiKey=String(horde.api_key||'').trim();if(!apiKey)throw new Error('FOG XRAY richiede una chiave nello slot AI Horde. Apri CONNESSIONE AI, salva lo slot “AI Horde” con la sua API key e riprova. Gli altri provider attivi non vengono usati da questo endpoint Vision.');
      if(!model.options.length||!model.value)await loadModels();if(!model.value)throw new Error('Non è disponibile un modello compatibile con immagini. Riprova il caricamento dei modelli AI Horde.');
      run.disabled=true;overlay.textContent='ANALISI VISIONE AI · RICONOSCIMENTO PARTI…';explanation.textContent='Il modello sta analizzando la foto e stimando i rapporti dimensionali…';
      try{
        const prompt='Analizza questa foto come supporto a una vista esplosa tecnica. Restituisci SOLO JSON valido e nessun markdown con schema: {"object_name":"nome oggetto","description":"spiegazione sintetica di cosa è e cosa fa","parts":[{"name":"parte","shape":"box|cylinder|sphere|board|cone|torus","width_ratio":0.3,"height_ratio":0.2,"depth_ratio":0.1,"x":0,"y":0,"z":0,"description":"funzione visibile o probabile","confidence":0.7,"inferred":false}]}. Massimo 18 parti. Preferisci nomi tecnici leggibili, separa parti realmente distinte e assegna posizioni 3D diverse evitando sovrapposizioni; usa board per PCB o piastre sottili, cylinder per alberi o distanziali, cone o torus solo quando la forma è evidente. I rapporti dimensionali sono riferiti alla LARGHEZZA TOTALE DI RIFERIMENTO fornita dall’utente pari a '+references.width+' mm di larghezza, '+(references.height||'altezza non fornita')+' mm di altezza e '+(references.depth||'profondità non fornita')+' mm di profondità: width_ratio è relativo alla larghezza complessiva; height_ratio all’altezza complessiva; depth_ratio alla profondità complessiva. Se altezza o profondità non sono fornite, stimale con bassa confidenza. Non inventare unità diverse. x,y,z sono posizioni normalizzate tra -1 e 1 rispetto al centro dell’oggetto. Stima profondità solo quando supportata; se un componente è nascosto/non visibile impostalo inferred=true e abbassa confidence. Distingui sempre osservazione e ipotesi. Non affermare che le quote sono accurate o idonee alla produzione. Non identificare persone o caratteristiche personali. Contesto utente: '+details.value.trim().slice(0,700);
        const selectedOption=model.selectedOptions?.[0];const maxTokens=Math.min(2200,Math.max(256,Number(selectedOption?.dataset.maxTokens)||1600));
        const requestVision=async(promptText)=>{const payload={provider:'aihorde',model:model.value,api_key:apiKey,image_data_url:sourceDataUrl,prompt:promptText,max_tokens:maxTokens};if(selectedOption?.dataset.json==='1')payload.response_format={type:'json_object'};const response=await fetch('/api/ai/vision',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});const result=await response.json().catch(()=>({}));if(!response.ok||!result.ok)throw new Error(result.error||'Analisi AI non riuscita (HTTP '+response.status+').');return result;};
        let parsed=null,analysisCandidate=null,lastParseError=null;
        for(let attempt=0;attempt<2&&!analysisCandidate;attempt++){
          const attemptPrompt=attempt===0?prompt:prompt+'\n\nRIPROVA: la risposta precedente non rispettava lo schema. Restituisci un solo oggetto JSON valido, senza markdown o testo prima/dopo. Usa al massimo 14 parti visibili, chiavi esatte object_name, description, parts, name, shape, width_ratio, height_ratio, depth_ratio, x, y, z, description, confidence, inferred; shape deve essere box, cylinder, sphere, board, cone oppure torus. Le posizioni devono separare i componenti. I rapporti devono essere numeri decimali; non usare null. Le posizioni x,y,z devono differenziare i componenti lungo il loro asse di montaggio, evitando di assegnare (0,0,0) a tutte le parti. Se un dato non è noto, usa un valore stimato e imposta inferred=true.';
          const result=await requestVision(attemptPrompt);const jsonText=extractJsonObject(result.content);
          try{if(!jsonText)throw new Error('Il modello non ha restituito un oggetto JSON completo.');parsed=JSON.parse(jsonText);analysisCandidate=cleanAnalysis(parsed,references);}
          catch(error){lastParseError=error;}
        }
        if(!analysisCandidate)throw new Error('FOG XRAY: la risposta del modello non contiene una lista componenti valida anche dopo un secondo tentativo. '+String(lastParseError?.message||'JSON incompleto')+' Prova un altro modello vision con worker online e una foto più nitida.');
        analysis=analysisCandidate;drawParts(analysis);explanation.textContent=analysis.object_name+'\n\n'+analysis.description+'\n\n'+analysis.measurement_basis+'\n\nATTENZIONE: profondità, parti non visibili e geometrie ricostruite sono approssimazioni. Per quote di produzione usa misure reali o CAD.';
        scaleInfo.textContent='RIFERIMENTI · L '+references.width.toFixed(1)+' mm · H '+(references.height?references.height.toFixed(1):'STIMATA')+' · P '+(references.depth?references.depth.toFixed(1):'STIMATA')+' · '+analysis.parts.length+' PARTI · QUOTE IA NON CERTIFICATE';saveBtn.disabled=false;await renderModel(analysis);notice(fallbackDraw?'Analisi IA completata: è attiva la vista schematica 2D di riserva. Controlla quote e confidenza.':'Analisi completata e modello 3D generato. Controlla quote, parti inferite e confidenza prima di riutilizzare i dati.');
      }catch(error){overlay.textContent='XRAY / ERRORE · '+String(error?.message||error).slice(0,150);explanation.textContent='L’analisi non è stata completata. '+String(error?.message||error);throw error;}finally{run.disabled=false;}
    }
    file.addEventListener('change',async()=>{analysis=null;saveBtn.disabled=true;const selected=[...(file.files||[])];if(!selected.length){preview.hidden=true;sourceDataUrl='';return;}try{if(selected.length>4)throw new Error('Puoi caricare al massimo quattro viste per analisi.');if(selected.some(item=>!item.type.startsWith('image/')))throw new Error('Seleziona soltanto file immagine.');sourceDataUrl=await readImage(selected);preview.src=sourceDataUrl;preview.hidden=false;overlay.textContent='IMMAGINI CARICATE · IMPOSTA LA SCALA E AVVIA L’ANALISI';}catch(error){sourceDataUrl='';preview.hidden=true;overlay.textContent='ERRORE INPUT · '+String(error.message||error);notice(String(error.message||error),true);}});
    slider.addEventListener('input',updateExplosion);void loadModels();
    state.exploded={dispose:()=>{disposeScene();state.exploded=null;}};
  }

  const FOG_LAB_LOCAL_KEY = 'foglabs.fogLab.records.v1';
  const FOG_LAB_TYPES = { project:'PROGETTO', experiment:'ESPERIMENTO', inventory:'COMPONENTE', equipment:'ATTREZZATURA', task:'ATTIVITÀ', measurement:'MISURAZIONE', bom:'DISTINTA BASE', test:'VERIFICA TEST', wiring:'MAPPA CABLAGGI', exploded:'VISTA ESPLOSA AI', 'video-event':'EVENTO VIDEO' };
  function readFogLabLocal(){try{const data=JSON.parse(localStorage.getItem(FOG_LAB_LOCAL_KEY)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
  function writeFogLabLocal(items){try{localStorage.setItem(FOG_LAB_LOCAL_KEY,JSON.stringify(items.slice(-300)));return true;}catch{return false;}}
  function fogLabRecordFromItem(item){const meta=item?.meta||{};if(!meta.labType||!FOG_LAB_TYPES[meta.labType])return null;const title=String(item.title||'').replace(/^\[FOG LAB\]\s*[^·]{2,48}\s*·\s*/i,'').replace(/^\[FOG LAB\]\s*/,'').slice(0,180);return {id:String(item.id),kind:'knowledge',title,content:String(item.content||''),meta,createdAt:item.createdAt||new Date().toISOString(),updatedAt:item.updatedAt||item.createdAt||new Date().toISOString(),storage:'D1'};}
  async function renderFogLab(body){
    let records=[], storageMode='LOCAL BROWSER', recordsQuery='', recordsType='all';
    const hero=box(body,'FOGLABS LABORATORY CONTROL SYSTEM');
    hero.classList.add('foglab-hero');
    hero.append(el('p',{class:'prime-tool-note'},'Il centro operativo del laboratorio: progetti, prove, componenti, attrezzature, misure e attività. Gli archivi usano PRIME D1 quando disponibile; in assenza di D1 i nuovi dati vengono conservati soltanto nel browser corrente.'));
    const heroBadges=el('div',{class:'foglab-hero-badges'});
    ['PROJECT MANAGEMENT','BENCH LOG','INVENTORY','BILL OF MATERIALS','TEST PROTOCOLS','PINOUT & WIRING','MAINTENANCE','ENGINEERING TOOLS'].forEach(label=>heroBadges.append(el('span',{class:'foglab-chip'},label)));
    const storageChip=el('span',{class:'foglab-chip'},'ARCHIVIO · '+storageMode);heroBadges.append(storageChip);
    hero.append(heroBadges);

    const statGrid=el('div',{class:'prime-workspace-grid foglab-stats','aria-label':'Riepilogo laboratorio'});body.append(statGrid);
    const quick=box(body,'ACCESSO RAPIDO · STRUMENTI DEL LABORATORIO');
    const quickActions=el('div',{class:'prime-workspace-actions foglab-quick-grid'});
    quickActions.append(
      button('CONTROLLO FINALE MODULI',()=>open('fog-module-readiness',{surface:'foglab'}),'subbtn primary'),
      button('FOG MICRO LAB · CODICE MCU',()=>open('fog-micro-lab',{surface:'foglab'}),'subbtn primary'),
      button('SCHEMATIK · C++ HARDWARE BUILDER',()=>open('fog-schematik-bridge',{surface:'foglab'}),'subbtn primary'),
      button('FOG RESEARCH · RICERCA WEB',()=>open('fog-research',{surface:'foglab'}),'subbtn primary'),
      button('CAD / MODELLAZIONE',()=>open('cad-lab',{surface:'foglab'}),'subbtn primary'),
      button('CIRCUIT BUILDER · LED / V / A / W',()=>open('circuits',{surface:'foglab'}),'subbtn primary'),
      button('DATA LAB',()=>open('data-lab')),
      button('VISUALIZZATORE 3D',()=>window.aetherOpenPrimeModule?.('three-d')),
      button('DISPOSITIVI ESP32',()=>window.aetherOpenPrimeModule?.('control-room')),
      button('MORSECHAT BRIDGE · PANNELLO',()=>open('morsechat')),
      button('APRI MORSECHAT SU CHROME',async()=>{const panelResult=await open('morsechat');if(!panelResult?.ok)throw new Error(panelResult?.message||'Pannello MorseChat non disponibile.');if(!window.JarvisDesktopAgent?.isPaired?.())throw new Error('Associa prima FOG DESKTOP PILOT in STRUMENTI.');const result=await window.JarvisDesktopAgent.morsechatOpen();if(!result?.ok)throw new Error(result?.message||'Apertura Chrome MorseChat non riuscita.');notice(result.message||'Finestra MorseChat in primo piano.');}),
      button('FOG XRAY · ESPLOSO 3D AI',()=>open('foglab-xray',{surface:'foglab'}),'subbtn primary'),
      button('REMOTE LAB CAMERA · TELEFONO',()=>{window.aetherCloseFogLab?.();document.getElementById('cameraBtn')?.click();setTimeout(()=>document.getElementById('remotePhonePanel')?.scrollIntoView({behavior:'smooth',block:'center'}),350);}),
    );
    if(state.accountRole==='owner'){quickActions.append(button('DESKTOP PILOT · WINDOWS',()=>open('fog-desktop-pilot',{surface:'foglab'}),'subbtn'));quickActions.append(button('DESKTOP PILOT · ASSOCIAZIONE',()=>{window.aetherCloseFogLab?.();document.getElementById('toolsBtn')?.click();document.getElementById('desktopAgentSection')?.scrollIntoView({behavior:'smooth',block:'start'});}));}
    quick.append(quickActions);

    const departments=box(body,'DEPARTMENTS · SISTEMI INTEGRATI FOG LAB');
    departments.append(el('p',{class:'prime-tool-note'},'Ogni reparto usa i moduli esistenti, condivide il workspace proprietario e può essere richiamato tramite comandi vocali. Alcune operazioni richiedono provider AI, permessi browser o hardware collegato.'));
    const departmentGrid=el('div',{class:'prime-workspace-grid foglab-department-grid'});
    const departmentCards=[
      ['AETHER CORE','Diagnostica, task manager, risorse browser e stato dei servizi','fog-core'],
      ['FOG RESEARCH','Web Scan, Fact Check, Trend, Link Map, Document AI, Compare e Knowledge','fog-research'],
      ['FOG VISION','Camera remota, scanner, QR, Image Lab e XRAY 3D','fog-vision'],
      ['FOG ROBOTICS','ESP32-S3, T-Embed, mBot, Micro Lab, Schematik C++ Builder e Serial','fog-robotics'],
      ['FOG SCHEMATIK BUILDER','Progetti hardware C/C++, wiring, componenti e importazione firmware in Micro Lab','fog-schematik-bridge'],
      ['FOG AUTOMATION','Automazioni vocali con azioni autorizzate e verificabili','fog-automation'],
      ['FOG KNOWLEDGE','Archivio comune di rapporti, documenti e progetti','fog-knowledge']
    ];
    for(const [title,description,id] of departmentCards){const card=el('article',{class:'prime-workspace-item foglab-department-card'});card.append(el('b',{},title),el('p',{},description),button('APRI REPARTO',()=>open(id,{surface:'foglab'}),'subbtn primary'));departmentGrid.append(card);}
    departments.append(departmentGrid);
    const researchTools=box(body,'FOG RESEARCH · STRUMENTI SPECIALIZZATI');foglabActionGrid(researchTools,[
      {label:'WEB SCAN',run:()=>open('fog-web-scan',{surface:'foglab'})},
      {label:'FACT CHECK',run:()=>open('fog-fact-check',{surface:'foglab'})},
      {label:'TREND ANALYSIS',run:()=>open('fog-trend',{surface:'foglab'})},
      {label:'LINK MAP',run:()=>open('fog-link-map',{surface:'foglab'})},
      {label:'DOCUMENT AI',run:()=>open('fog-doc-ai',{surface:'foglab'})},
      {label:'COMPARE',run:()=>open('fog-compare',{surface:'foglab'})},
      {label:'KNOWLEDGE LIBRARY',run:()=>open('fog-knowledge',{surface:'foglab'})}
    ]);

    const taskSection=box(body,'WORKSHOP BOARD · ATTIVITÀ E SCADENZE');
    taskSection.classList.add('foglab-task-section');
    taskSection.append(el('p',{class:'prime-tool-note'},'Organizza il lavoro in Da fare, In corso e Completato. Le modifiche di stato vengono salvate nell’archivio del laboratorio.'));
    const taskBoard=el('div',{class:'foglab-task-board','aria-live':'polite'});taskSection.append(taskBoard);

    const formGrid=el('div',{class:'prime-workspace-grid foglab-form-grid'});body.append(formGrid);
    const recent=box(body,'REGISTRO LABORATORIO · RICERCA E CRONOLOGIA');recent.classList.add('foglab-recent');
    const filterBar=el('div',{class:'foglab-filterbar'});
    const searchInput=nodeInput('Cerca progetti, componenti, pin, misure, note…','');searchInput.type='search';
    const typeFilter=el('select',{class:'prime-workspace-input'});
    typeFilter.append(el('option',{value:'all'},'Tutte le categorie'));
    for(const [key,label] of Object.entries(FOG_LAB_TYPES))typeFilter.append(el('option',{value:key},label));
    filterBar.append(searchInput,typeFilter);recent.append(filterBar);
    const recentList=el('div',{id:'fogLabRecent',class:'prime-workspace-list','aria-live':'polite'});recent.append(recentList);

    const maintenance=box(body,'MANUTENZIONE E CALIBRAZIONE · PROMEMORIA');
    maintenance.append(el('p',{class:'prime-tool-note'},'Le attrezzature con una data di controllo entro 30 giorni o con stato “Da verificare” compaiono qui. È un promemoria di registro, non una verifica automatica dello strumento.'));
    const maintenanceList=el('div',{class:'foglab-maintenance-list','aria-live':'polite'});maintenance.append(maintenanceList);

    const diagnostics=box(body,'DIAGNOSTICA CONNESSIONI E MODULI');diagnostics.classList.add('foglab-diagnostics');
    diagnostics.append(el('p',{class:'prime-tool-note'},'Controllo non distruttivo della sessione proprietaria, dei servizi cloud, dell’archivio workspace e del Desktop Agent. Non invia messaggi, non modifica dispositivi e non esegue test hardware.'));
    const diagnosticResults=el('div',{class:'prime-workspace-list','aria-live':'polite'},'Diagnostica non ancora eseguita.');diagnostics.append(diagnosticResults);
    async function runFogLabDiagnostics(){
      diagnosticResults.replaceChildren(el('p',{class:'prime-tool-note'},'Verifica in corso…'));
      const addResult=(label,state,detail)=>{const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},label+' · '+state),el('p',{},detail));diagnosticResults.append(row);};
      try{const health=await ownerFetch('/api/owner/health');for(const item of health.checks||[])addResult(item.label,String(item.state||'unknown').toUpperCase(),item.detail||'');}
      catch(error){addResult('Cloudflare / sessione PRIME','ERRORE',String(error.message||error));}
      try{
        const desktop=await window.JarvisDesktopAgent?.morsechatStatus?.();
        if(!desktop)addResult('Desktop Agent','NON DISPONIBILE','Facciata locale non caricata: aggiorna la pagina e verifica la versione pubblicata.');
        else if(desktop.paired===false)addResult('Desktop Agent','RAGGIUNGIBILE · DA ASSOCIARE',desktop.message||'Il servizio locale risponde ma questo browser non ha un token di associazione.');
        else if(desktop.supported===false)addResult('Desktop Agent','LIMITATO',desktop.message||'Bridge MorseChat non supportato su questo sistema.');
        else{addResult('Desktop Agent','COLLEGATO','Build '+String(desktop.build||'1.5.0')+' · dispositivo già associato.');addResult('MorseChat window',desktop.windowFound?'PRONTA':'DA APRIRE',desktop.message||'Apri una sola finestra Chrome MorseChat dedicata: prima dell’invio JARVIS la riporta in primo piano e attende il caricamento.');}
      }catch(error){addResult('Desktop Agent / MorseChat','NON RAGGIUNGIBILE',String(error.message||error));}
      addResult('Hardware laboratorio','NON TESTATO','Per verificare sensori, ESP32, robot o strumenti di misura serve un test specifico con il dispositivo collegato.');
    }
    diagnostics.append(button('ESEGUI DIAGNOSTICA',runFogLabDiagnostics,'subbtn primary'));

    function drawStats(){
      statGrid.replaceChildren();
      const entries=[
        ['PROGETTI',records.filter(r=>r.meta?.labType==='project').length],
        ['ESPERIMENTI',records.filter(r=>r.meta?.labType==='experiment').length],
        ['COMPONENTI',records.filter(r=>r.meta?.labType==='inventory').length],
        ['ATTREZZATURE',records.filter(r=>r.meta?.labType==='equipment').length],
        ['ATTIVITÀ APERTE',records.filter(r=>r.meta?.labType==='task'&&r.meta?.taskStatus!=='done').length],
        ['MISURAZIONI',records.filter(r=>r.meta?.labType==='measurement').length],
        ['RIGHE DISTINTA BASE',records.filter(r=>r.meta?.labType==='bom').length],
        ['TEST REGISTRATI',records.filter(r=>r.meta?.labType==='test').length],
        ['COLLEGAMENTI PIN',records.filter(r=>r.meta?.labType==='wiring').length],
        ['VISTE ESPLOSE AI',records.filter(r=>r.meta?.labType==='exploded').length],
        ['EVENTI VIDEO',records.filter(r=>r.meta?.labType==='video-event').length]
      ];
      storageChip.textContent='ARCHIVIO · '+storageMode;
      for(const [label,value] of entries){const tile=el('article',{class:'prime-workspace-item'});tile.append(el('b',{},label),el('p',{},String(value)));statGrid.append(tile);}
    }
    function drawTaskBoard(){
      taskBoard.replaceChildren();
      const lanes=[['open','DA FARE'],['in-progress','IN CORSO'],['done','COMPLETATO']];
      for(const [status,label] of lanes){
        const lane=el('section',{class:'foglab-task-lane'});lane.append(el('h5',{},label));
        const tasks=records.filter(r=>r.meta?.labType==='task'&&(r.meta?.taskStatus||'open')===status);
        if(!tasks.length)lane.append(el('p',{class:'prime-tool-note'},'Nessuna attività.'));
        for(const task of tasks.slice(0,12)){
          const card=el('article',{class:'prime-workspace-item'});
          card.append(el('b',{},task.title));
          const details=[task.meta?.priority?'Priorità '+task.meta.priority.toUpperCase():'',task.meta?.dueDate?'Scadenza '+task.meta.dueDate:'',task.meta?.projectName||''].filter(Boolean).join(' · ');
          if(details)card.append(el('p',{},details));
          if(task.content)card.append(el('p',{},String(task.content).slice(0,180)));
          const actions=el('div',{class:'prime-workspace-actions'});
          if(status!=='open')actions.append(button('DA FARE',()=>updateRecord(task,{taskStatus:'open'})));
          if(status!=='in-progress')actions.append(button('IN CORSO',()=>updateRecord(task,{taskStatus:'in-progress'})));
          if(status!=='done')actions.append(button('COMPLETA',()=>updateRecord(task,{taskStatus:'done'})));
          card.append(actions);lane.append(card);
        }
        taskBoard.append(lane);
      }
    }
    function drawMaintenance(){
      maintenanceList.replaceChildren();
      const now=new Date();const limit=new Date(now.getTime()+30*86400000);
      const rows=records.filter(r=>r.meta?.labType==='equipment'&&(r.meta?.condition==='maintenance'||r.meta?.condition==='out-of-service'||(r.meta?.nextService&&new Date(r.meta.nextService+'T23:59:59')<=limit)))
        .sort((a,b)=>String(a.meta?.nextService||'9999').localeCompare(String(b.meta?.nextService||'9999')));
      if(!rows.length){maintenanceList.append(el('p',{class:'prime-tool-note'},'Nessuna scadenza imminente registrata. Aggiungi una data di controllo nella scheda dell’attrezzatura.'));return;}
      for(const item of rows){
        const card=el('article',{class:'prime-workspace-item'});card.append(el('b',{},item.title));
        const date=item.meta?.nextService?new Date(item.meta.nextService+'T12:00:00').toLocaleDateString('it-IT'):'Data non impostata';
        const overdue=item.meta?.nextService&&new Date(item.meta.nextService+'T23:59:59')<now;
        card.append(el('p',{},'Controllo: '+date+' · Stato: '+(item.meta?.condition||'non specificato')));
        card.append(el('p',{class:'prime-tool-note'},overdue?'SCADUTO':(item.meta?.condition==='out-of-service'?'FUORI SERVIZIO':item.meta?.condition==='maintenance'?'DA VERIFICARE':'ENTRO 30 GIORNI')));
        maintenanceList.append(card);
      }
    }
    function drawRecent(){
      recentList.replaceChildren();
      const q=recordsQuery.trim().toLocaleLowerCase('it-IT');
      const filtered=records.filter(record=>{
        if(recordsType!=='all'&&record.meta?.labType!==recordsType)return false;
        if(!q)return true;
        return [record.title,record.content,record.meta?.category,record.meta?.area,record.meta?.location,record.meta?.instrument,record.meta?.projectName,record.meta?.reference,record.meta?.result].some(value=>String(value||'').toLocaleLowerCase('it-IT').includes(q));
      });
      if(!filtered.length){recentList.append(el('p',{class:'prime-tool-note'},records.length?'Nessun risultato per i filtri selezionati.':'Nessun elemento registrato. Crea il primo progetto, task, esperimento o elemento di inventario.'));return;}
      for(const record of filtered.slice(0,30)){
        const row=el('article',{class:'prime-workspace-item'});const type=FOG_LAB_TYPES[record.meta?.labType]||'RECORD';
        row.append(el('b',{},type+' · '+record.title),el('p',{},String(record.content||'').slice(0,650)));
        const meta=el('div',{class:'foglab-record-meta'});
        meta.append(el('span',{},record.storage||'LOCAL'),el('span',{},new Date(record.updatedAt||Date.now()).toLocaleString('it-IT')));
        if(record.meta?.state)meta.append(el('span',{},String(record.meta.state).toUpperCase()));
        if(record.meta?.status)meta.append(el('span',{},String(record.meta.status).replace(/-/g,' ').toUpperCase()));
        if(record.meta?.result)meta.append(el('span',{},'ESITO '+String(record.meta.result).toUpperCase()));
        row.append(meta);
        row.append(button('ELIMINA',async()=>{if(!confirm('Eliminare questo elemento dal registro FOG LAB?'))return;await deleteRecord(record);drawStats();drawRecent();drawTaskBoard();drawMaintenance();notice('Elemento eliminato.');}));
        recentList.append(row);
      }
      if(filtered.length>30)recentList.append(el('p',{class:'prime-tool-note'},'Visualizzati 30 di '+filtered.length+' record. Restringi la ricerca per trovare gli altri.'));
    }
    searchInput.addEventListener('input',()=>{recordsQuery=searchInput.value;drawRecent();});
    typeFilter.addEventListener('change',()=>{recordsType=typeFilter.value;drawRecent();});

    async function refreshRecords(){
      const local=readFogLabLocal();let remote=[];
      try{remote=(await list('knowledge')).map(fogLabRecordFromItem).filter(Boolean);storageMode='WORKSPACE D1 + LOCALE';}
      catch{storageMode='SOLO BROWSER (D1 non disponibile)';}
      const merged=new Map();for(const item of local)if(item?.id)merged.set(String(item.id),{...item,storage:'LOCAL'});for(const item of remote)if(item?.id)merged.set(String(item.id),{...item,storage:'D1'});
      records=[...merged.values()].sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
      drawStats();drawRecent();drawTaskBoard();drawMaintenance();
    }
    async function persistRecord(type,title,content,meta={}){
      const id='foglab-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
      const now=new Date().toISOString();const item={id,kind:'knowledge',title:'[FOG LAB] '+FOG_LAB_TYPES[type]+' · '+title,content,meta:{...meta,labType:type,labVersion:2},createdAt:now,updatedAt:now};
      try{const saved=await save(item);const record=fogLabRecordFromItem(saved);records=[record,...records.filter(r=>r.id!==id)];storageMode='WORKSPACE D1 + LOCALE';notice('Salvato nell’archivio workspace D1.');}
      catch(error){const local=readFogLabLocal();local.push({...item,title,storage:'LOCAL',createdAt:now,updatedAt:now});if(!writeFogLabLocal(local))throw new Error('Archivio D1 non disponibile e memoria browser piena: esporta i dati o libera spazio.');records=[{...item,title,storage:'LOCAL',updatedAt:now},...records.filter(r=>r.id!==id)];storageMode='SOLO BROWSER (D1 non disponibile)';notice('Salvato localmente. D1 non disponibile: '+String(error.message||error).slice(0,120),true);}
      drawStats();drawRecent();drawTaskBoard();drawMaintenance();
    }
    async function updateRecord(record,patch){
      const now=new Date().toISOString();const meta={...record.meta,...patch};
      const item={id:record.id,kind:'knowledge',title:'[FOG LAB] '+FOG_LAB_TYPES[meta.labType]+' · '+record.title,content:record.content||'',meta,createdAt:record.createdAt||now,updatedAt:now};
      if(record.storage==='D1'){
        const saved=await save(item);const updated=fogLabRecordFromItem(saved);records=records.map(r=>r.id===record.id?updated:r);
      }else{
        const local=readFogLabLocal();const index=local.findIndex(r=>String(r.id)===String(record.id));
        const localItem={...item,title:record.title,storage:'LOCAL'};
        if(index>=0)local[index]={...local[index],...localItem};else local.push(localItem);
        if(!writeFogLabLocal(local))throw new Error('Impossibile aggiornare il registro locale: spazio browser insufficiente.');
        records=records.map(r=>r.id===record.id?{...record,meta,updatedAt:now}:r);
      }
      records.sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
      drawStats();drawRecent();drawTaskBoard();drawMaintenance();notice('Attività aggiornata.');
    }
    async function deleteRecord(record){
      if(record.storage==='D1'){try{await remove(record.id);}catch(error){throw new Error('Eliminazione D1 non riuscita: '+error.message);}}
      writeFogLabLocal(readFogLabLocal().filter(item=>String(item.id)!==String(record.id)));
      records=records.filter(item=>item.id!==record.id);
    }

    const project=box(formGrid,'NUOVO PROGETTO');project.classList.add('foglab-form-project');
    const projectName=addField(project,'NOME PROGETTO',nodeInput('Es. FogLabs OS',''));
    const projectArea=el('select',{class:'prime-workspace-input'});for(const value of ['Elettronica','Robotica','Software / AI','CAD / Stampa 3D','Automazione','Ricerca / Prototipazione'])projectArea.append(el('option',{value},value));addField(project,'AREA',projectArea);
    const projectState=el('select',{class:'prime-workspace-input'});for(const [v,t] of [['idea','IDEA'],['active','IN SVILUPPO'],['paused','IN PAUSA'],['completed','COMPLETATO']])projectState.append(el('option',{value:v},t));addField(project,'STATO',projectState);
    const projectGoal=addField(project,'OBIETTIVO / DESCRIZIONE',nodeArea('Risultato atteso, requisiti e note…'));
    project.append(button('REGISTRA PROGETTO',async()=>{const title=projectName.value.trim();if(title.length<3)throw new Error('Inserisci un nome progetto di almeno 3 caratteri.');await persistRecord('project',title,projectGoal.value.trim()||'Progetto creato nel laboratorio FogLabs.',{area:projectArea.value,state:projectState.value,tags:[]});projectName.value='';projectGoal.value='';}));

    const experiment=box(formGrid,'NUOVO ESPERIMENTO / TEST');
    const experimentName=addField(experiment,'NOME TEST',nodeInput('Es. Test sensore temperatura',''));
    const experimentProject=el('select',{class:'prime-workspace-input'});experimentProject.append(el('option',{value:''},'Nessun progetto collegato'));addField(experiment,'PROGETTO COLLEGATO',experimentProject);
    const hypothesis=addField(experiment,'IPOTESI',nodeArea('Cosa vuoi verificare?'));
    const procedure=addField(experiment,'PROCEDURA / CONDIZIONI',nodeArea('Strumenti, parametri e metodo…'));
    const outcome=addField(experiment,'RISULTATO / OSSERVAZIONI',nodeArea('Lascia vuoto se il test è ancora da eseguire…'));
    experiment.append(button('REGISTRA ESPERIMENTO',async()=>{const title=experimentName.value.trim();if(title.length<3)throw new Error('Inserisci il nome del test.');const details=['IPOTESI: '+hypothesis.value.trim(),'PROCEDURA: '+procedure.value.trim(),'RISULTATO: '+(outcome.value.trim()||'Da eseguire')].join('\n\n');await persistRecord('experiment',title,details,{projectId:experimentProject.value,projectName:records.find(r=>r.id===experimentProject.value)?.title||'',state:outcome.value.trim()?'recorded':'planned'});experimentName.value='';hypothesis.value='';procedure.value='';outcome.value='';}));

    const inventory=box(formGrid,'INVENTARIO COMPONENTI');
    const componentName=addField(inventory,'COMPONENTE',nodeInput('Es. Resistenza 220 Ω',''));
    const componentCategory=el('select',{class:'prime-workspace-input'});for(const v of ['Resistore','Condensatore','Semiconduttore','Sensore','Modulo','Cavo / Connettore','Meccanica','Altro'])componentCategory.append(el('option',{value:v},v));addField(inventory,'CATEGORIA',componentCategory);
    const componentQty=addField(inventory,'QUANTITÀ',nodeInput('0','1','number'));componentQty.min='0';componentQty.step='1';
    const componentUnit=addField(inventory,'UNITÀ',nodeInput('pezzi','pezzi'));
    const componentLocation=addField(inventory,'POSIZIONE',nodeInput('Es. Cassetto A3',''));
    const componentNotes=addField(inventory,'NOTE / VALORI',nodeArea('Valore, tolleranza, codice o note…'));
    inventory.append(button('AGGIUNGI INVENTARIO',async()=>{const title=componentName.value.trim();const qty=Number(componentQty.value);if(title.length<2)throw new Error('Inserisci il nome del componente.');if(!Number.isFinite(qty)||qty<0||qty>1000000)throw new Error('Quantità non valida.');await persistRecord('inventory',title,`Quantità: ${qty} ${componentUnit.value.trim()||'pezzi'}\nPosizione: ${componentLocation.value.trim()||'Non indicata'}\nNote: ${componentNotes.value.trim()}`,{category:componentCategory.value,quantity:qty,unit:componentUnit.value.trim()||'pezzi',location:componentLocation.value.trim()});componentName.value='';componentQty.value='1';componentLocation.value='';componentNotes.value='';}));

    const task=box(formGrid,'NUOVA ATTIVITÀ / TASK');
    const taskName=addField(task,'ATTIVITÀ',nodeInput('Es. Completare cablaggio prototipo',''));
    const taskProject=el('select',{class:'prime-workspace-input'});taskProject.append(el('option',{value:''},'Nessun progetto collegato'));addField(task,'PROGETTO',taskProject);
    const taskPriority=el('select',{class:'prime-workspace-input'});for(const [v,t] of [['low','Bassa'],['normal','Normale'],['high','Alta'],['urgent','Urgente']])taskPriority.append(el('option',{value:v},t));addField(task,'PRIORITÀ',taskPriority);
    const taskDue=addField(task,'SCADENZA',nodeInput('','', 'date'));
    const taskNotes=addField(task,'NOTE',nodeArea('Descrizione, materiali o dipendenze…'));
    task.append(button('AGGIUNGI AL WORKSHOP BOARD',async()=>{const title=taskName.value.trim();if(title.length<3)throw new Error('Inserisci una descrizione di almeno 3 caratteri.');const linked=records.find(r=>r.id===taskProject.value);await persistRecord('task',title,taskNotes.value.trim()||'Attività registrata nel workshop board.',{taskStatus:'open',priority:taskPriority.value,dueDate:taskDue.value,projectId:taskProject.value,projectName:linked?.title||''});taskName.value='';taskDue.value='';taskNotes.value='';}));

    const measurement=box(formGrid,'NUOVA MISURAZIONE / BENCH LOG');
    const measurementName=addField(measurement,'PROVA / GRANDEZZA',nodeInput('Es. Tensione alimentazione',''));
    const measurementProject=el('select',{class:'prime-workspace-input'});measurementProject.append(el('option',{value:''},'Nessun progetto collegato'));addField(measurement,'PROGETTO',measurementProject);
    const measurementValue=addField(measurement,'VALORE MISURATO',nodeInput('0','', 'number'));
    const measurementUnit=addField(measurement,'UNITÀ',nodeInput('Es. V, A, Ω, °C',''));
    const measurementInstrument=addField(measurement,'STRUMENTO',nodeInput('Es. Multimetro digitale',''));
    const measurementNotes=addField(measurement,'CONDIZIONI / NOTE',nodeArea('Punti di misura, condizioni ambientali, tolleranza…'));
    measurement.append(button('REGISTRA MISURAZIONE',async()=>{const title=measurementName.value.trim();const value=Number(measurementValue.value);if(title.length<2)throw new Error('Inserisci la grandezza o il nome della prova.');if(measurementValue.value.trim()===''||!Number.isFinite(value))throw new Error('Inserisci un valore numerico valido.');const linked=records.find(r=>r.id===measurementProject.value);const measuredAt=new Date().toISOString();await persistRecord('measurement',title,`Valore: ${value} ${measurementUnit.value.trim()}\nStrumento: ${measurementInstrument.value.trim()||'Non indicato'}\nData: ${new Date(measuredAt).toLocaleString('it-IT')}\nNote: ${measurementNotes.value.trim()}`,{value,unit:measurementUnit.value.trim(),instrument:measurementInstrument.value.trim(),measuredAt,projectId:measurementProject.value,projectName:linked?.title||''});measurementName.value='';measurementValue.value='';measurementNotes.value='';}));

    const bom=box(formGrid,'DISTINTA BASE · BILL OF MATERIALS');
    const bomName=addField(bom,'COMPONENTE / RICAMBIO',nodeInput('Es. Resistenza 220 Ω / sensore',''));
    const bomProject=el('select',{class:'prime-workspace-input'});bomProject.append(el('option',{value:''},'Nessun progetto collegato'));addField(bom,'PROGETTO',bomProject);
    const bomQuantity=addField(bom,'QUANTITÀ NECESSARIA',nodeInput('1','', 'number'));bomQuantity.min='1';bomQuantity.step='1';
    const bomUnit=addField(bom,'UNITÀ',nodeInput('pezzi',''));
    const bomReference=addField(bom,'CODICE / RIFERIMENTO',nodeInput('Es. R12 · BOM-001',''));
    const bomStatus=el('select',{class:'prime-workspace-input'});for(const [v,t] of [['needed','Da reperire'],['ordered','Ordinato'],['available','Disponibile']])bomStatus.append(el('option',{value:v},t));addField(bom,'DISPONIBILITÀ',bomStatus);
    const bomNotes=addField(bom,'NOTE',nodeArea('Fornitore, specifiche, tolleranza o alternative…'));
    bom.append(button('AGGIUNGI ALLA DISTINTA BASE',async()=>{const title=bomName.value.trim();const quantity=Number(bomQuantity.value);if(title.length<2)throw new Error('Inserisci il nome del componente.');if(!Number.isInteger(quantity)||quantity<1||quantity>100000)throw new Error('La quantità deve essere un numero intero positivo.');const linked=records.find(r=>r.id===bomProject.value);await persistRecord('bom',title,bomNotes.value.trim()||'Componente aggiunto alla distinta base.',{quantity,unit:bomUnit.value.trim()||'pezzi',reference:bomReference.value.trim(),status:bomStatus.value,projectId:bomProject.value,projectName:linked?.title||''});bomName.value='';bomQuantity.value='1';bomReference.value='';bomNotes.value='';}));

    const test=box(formGrid,'PROTOCOLLO DI TEST · VERIFICA PROTOTIPO');
    const testName=addField(test,'PROVA / PROCEDURA',nodeInput('Es. Verifica continuità cablaggio',''));
    const testProject=el('select',{class:'prime-workspace-input'});testProject.append(el('option',{value:''},'Nessun progetto collegato'));addField(test,'PROGETTO',testProject);
    const testCriteria=addField(test,'CRITERIO DI ACCETTAZIONE',nodeArea('Descrivi il risultato atteso…'));
    const testResult=el('select',{class:'prime-workspace-input'});for(const [v,t] of [['planned','Pianificato'],['passed','Superato'],['failed','Non superato'],['blocked','Bloccato']])testResult.append(el('option',{value:v},t));addField(test,'ESITO',testResult);
    const testNotes=addField(test,'RISULTATO / OSSERVAZIONI',nodeArea('Valore osservato, differenze e prossimi passi…'));
    test.append(button('REGISTRA ESITO TEST',async()=>{const title=testName.value.trim();if(title.length<3)throw new Error('Inserisci il nome della prova.');if(!testCriteria.value.trim())throw new Error('Descrivi il criterio di accettazione.');const linked=records.find(r=>r.id===testProject.value);await persistRecord('test',title,'Criterio: '+testCriteria.value.trim()+'\nEsito: '+testResult.value+'\nRisultato: '+testNotes.value.trim(),{result:testResult.value,criteria:testCriteria.value.trim(),projectId:testProject.value,projectName:linked?.title||''});testName.value='';testCriteria.value='';testNotes.value='';}));

    const wiring=box(formGrid,'WIRING MAP · MAPPATURA PIN E COLLEGAMENTI');
    wiring.append(el('p',{class:'prime-tool-note'},'Registra cablaggi di sviluppo a bassissima tensione DC per ESP32, T-Embed e prototipi. Non usare questa scheda per lavori sulla rete elettrica o su tensioni di rete.'));
    const wiringBoard=addField(wiring,'SCHEDA / DISPOSITIVO',nodeInput('Es. ESP32-S3 / T-Embed',''));
    const wiringProject=el('select',{class:'prime-workspace-input'});wiringProject.append(el('option',{value:''},'Nessun progetto collegato'));addField(wiring,'PROGETTO',wiringProject);
    const wiringPin=addField(wiring,'PIN / MORSETTO',nodeInput('Es. GPIO 4 / SDA',''));
    const wiringSignal=addField(wiring,'SEGNALE / COMPONENTE',nodeInput('Es. Sensore I2C · SDA',''));
    const wiringVoltage=el('select',{class:'prime-workspace-input'});for(const v of ['3.3 V DC','5 V DC','Altro / da verificare','Non applicabile'])wiringVoltage.append(el('option',{value:v},v));addField(wiring,'LIVELLO LOGICO / ALIMENTAZIONE',wiringVoltage);
    const wiringDirection=el('select',{class:'prime-workspace-input'});for(const v of ['Input','Output','Bidirezionale','Alimentazione','Massa / GND','Non definito'])wiringDirection.append(el('option',{value:v},v));addField(wiring,'DIREZIONE',wiringDirection);
    const wiringNotes=addField(wiring,'NOTE / COLORE CAVO',nodeArea('Annota collegamenti, riferimenti e controlli da eseguire…'));
    wiring.append(button('REGISTRA COLLEGAMENTO',async()=>{const board=wiringBoard.value.trim(),pin=wiringPin.value.trim(),signal=wiringSignal.value.trim();if(board.length<2||pin.length<1||signal.length<2)throw new Error('Compila scheda, pin e segnale prima di registrare.');const linked=records.find(r=>r.id===wiringProject.value);const title=board+' · '+pin+' → '+signal;await persistRecord('wiring',title,'Scheda: '+board+'\nPin: '+pin+'\nSegnale: '+signal+'\nLivello: '+wiringVoltage.value+'\nDirezione: '+wiringDirection.value+'\nNote: '+wiringNotes.value.trim(),{board,pin,signal,voltage:wiringVoltage.value,direction:wiringDirection.value,projectId:wiringProject.value,projectName:linked?.title||''});wiringBoard.value='';wiringPin.value='';wiringSignal.value='';wiringNotes.value='';}));

    const equipment=box(formGrid,'REGISTRO ATTREZZATURE');
    const equipmentName=addField(equipment,'STRUMENTO / DISPOSITIVO',nodeInput('Es. Multimetro digitale',''));
    const equipmentType=el('select',{class:'prime-workspace-input'});for(const v of ['Misura','Saldatura','Alimentazione','Robotica','Stampa 3D','Computer / Rete','Altro'])equipmentType.append(el('option',{value:v},v));addField(equipment,'TIPO',equipmentType);
    const equipmentLocation=addField(equipment,'POSIZIONE',nodeInput('Banco 1 / Armadio B',''));
    const equipmentCondition=el('select',{class:'prime-workspace-input'});for(const [v,t] of [['available','Disponibile'],['in-use','In uso'],['maintenance','Da verificare'],['out-of-service','Fuori servizio']])equipmentCondition.append(el('option',{value:v},t));addField(equipment,'STATO',equipmentCondition);
    const equipmentNextService=addField(equipment,'PROSSIMO CONTROLLO / CALIBRAZIONE',nodeInput('','', 'date'));
    const equipmentNotes=addField(equipment,'NOTE / CONTROLLO',nodeArea('Modello, controllo eseguito, manutenzione o note…'));
    equipment.append(button('REGISTRA ATTREZZATURA',async()=>{const title=equipmentName.value.trim();if(title.length<2)throw new Error('Inserisci il nome dello strumento.');await persistRecord('equipment',title,equipmentNotes.value.trim()||'Attrezzatura registrata.',{category:equipmentType.value,location:equipmentLocation.value.trim(),condition:equipmentCondition.value,nextService:equipmentNextService.value});equipmentName.value='';equipmentLocation.value='';equipmentNextService.value='';equipmentNotes.value='';}));

    const exportBox=box(body,'BACKUP E REPORT DEL LABORATORIO');
    exportBox.append(el('p',{class:'prime-tool-note'},'Esporta i record FOG LAB per archiviarli o trasferirli. I backup non includono credenziali API o password.'));
    exportBox.append(button('ESPORTA BACKUP JSON',()=>{if(!records.length)throw new Error('Non ci sono record da esportare.');downloadText('FOGLABS-LAB-BACKUP-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({format:'foglabs-lab-v2',exportedAt:new Date().toISOString(),records},null,2),'application/json');}));
    const csvQuote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    exportBox.append(button('ESPORTA INVENTARIO CSV',()=>{const items=records.filter(r=>r.meta?.labType==='inventory');if(!items.length)throw new Error('Inventario vuoto.');const rows=[['Componente','Categoria','Quantita','Unita','Posizione','Note'],...items.map(r=>[r.title,r.meta.category,r.meta.quantity,r.meta.unit,r.meta.location,r.content])];downloadText('FOGLABS-INVENTARIO.csv',rows.map(row=>row.map(csvQuote).join(';')).join('\r\n'),'text/csv');}));
    exportBox.append(button('ESPORTA MISURAZIONI CSV',()=>{const items=records.filter(r=>r.meta?.labType==='measurement');if(!items.length)throw new Error('Non ci sono misurazioni registrate.');const rows=[['Prova','Valore','Unita','Strumento','Progetto','Data','Note'],...items.map(r=>[r.title,r.meta.value,r.meta.unit,r.meta.instrument,r.meta.projectName,r.meta.measuredAt,r.content])];downloadText('FOGLABS-MISURAZIONI.csv',rows.map(row=>row.map(csvQuote).join(';')).join('\r\n'),'text/csv');}));
    exportBox.append(button('ESPORTA ATTIVITÀ CSV',()=>{const items=records.filter(r=>r.meta?.labType==='task');if(!items.length)throw new Error('Non ci sono attività registrate.');const rows=[['Attivita','Stato','Priorita','Scadenza','Progetto','Note'],...items.map(r=>[r.title,r.meta.taskStatus,r.meta.priority,r.meta.dueDate,r.meta.projectName,r.content])];downloadText('FOGLABS-ATTIVITA.csv',rows.map(row=>row.map(csvQuote).join(';')).join('\r\n'),'text/csv');}));
    exportBox.append(button('ESPORTA DISTINTA BASE CSV',()=>{const items=records.filter(r=>r.meta?.labType==='bom');if(!items.length)throw new Error('La distinta base è vuota.');const rows=[['Componente','Quantita','Unita','Riferimento','Disponibilita','Progetto','Note'],...items.map(r=>[r.title,r.meta.quantity,r.meta.unit,r.meta.reference,r.meta.status,r.meta.projectName,r.content])];downloadText('FOGLABS-BOM.csv',rows.map(row=>row.map(csvQuote).join(';')).join('\r\n'),'text/csv');}));
    exportBox.append(button('ESPORTA VERIFICHE TEST CSV',()=>{const items=records.filter(r=>r.meta?.labType==='test');if(!items.length)throw new Error('Non ci sono test registrati.');const rows=[['Prova','Esito','Criterio','Progetto','Osservazioni'],...items.map(r=>[r.title,r.meta.result,r.meta.criteria,r.meta.projectName,r.content])];downloadText('FOGLABS-TEST-REPORT.csv',rows.map(row=>row.map(csvQuote).join(';')).join('\r\n'),'text/csv');}));
    exportBox.append(button('ESPORTA MAPPA CABLAGGI CSV',()=>{const items=records.filter(r=>r.meta?.labType==='wiring');if(!items.length)throw new Error('Non ci sono collegamenti registrati.');const rows=[['Scheda','Pin','Segnale','Livello','Direzione','Progetto','Note'],...items.map(r=>[r.meta.board,r.meta.pin,r.meta.signal,r.meta.voltage,r.meta.direction,r.meta.projectName,r.content])];downloadText('FOGLABS-WIRING-MAP.csv',rows.map(row=>row.map(csvQuote).join(';')).join('\r\n'),'text/csv');}));
    const importInput=el('input',{type:'file',accept:'application/json,.json',class:'prime-workspace-input'});importInput.hidden=true;exportBox.append(importInput);
    exportBox.append(button('IMPORTA BACKUP JSON',()=>importInput.click()));
    importInput.addEventListener('change',async()=>{
      const file=importInput.files?.[0];if(!file)return;
      try{
        if(file.size>2_000_000)throw new Error('Backup troppo grande (massimo 2 MB).');
        const parsed=JSON.parse(await file.text());const incoming=Array.isArray(parsed.records)?parsed.records:[];
        const valid=incoming.filter(item=>item&&item.meta&&FOG_LAB_TYPES[item.meta.labType]&&String(item.title||'').trim()&&String(item.id||'').length>=8).slice(0,100);
        if(!valid.length)throw new Error('Il file non contiene record FOG LAB validi.');
        const normalized=valid.map(item=>({id:String(item.id),kind:'knowledge',title:String(item.title).replace(/^\[FOG LAB\]\s*/,'').slice(0,180),content:String(item.content||'').slice(0,80000),meta:item.meta,createdAt:item.createdAt||new Date().toISOString(),updatedAt:item.updatedAt||new Date().toISOString()}));
        try{for(let offset=0;offset<normalized.length;offset+=8){await ownerFetch('/api/owner/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'import',items:normalized.slice(offset,offset+8)})});}notice('Importati '+normalized.length+' record nel workspace D1.');}
        catch(error){const local=readFogLabLocal();if(!writeFogLabLocal([...local,...normalized.map(item=>({...item,title:item.title.replace(/^\[FOG LAB\]\s*/,''),storage:'LOCAL',updatedAt:new Date().toISOString()}))]))throw new Error('D1 non disponibile e memoria browser piena: '+String(error.message||error));notice('Importati '+normalized.length+' record nel browser; alcuni potrebbero essere già stati copiati in D1: '+String(error.message||error).slice(0,100),true);}
        await refreshRecords();
      }catch(error){notice('Importazione non riuscita: '+String(error.message||error),true);}
      finally{importInput.value='';}
    });
    await refreshRecords();
    const projects=records.filter(r=>r.meta?.labType==='project');
    const projectOptions=()=>[el('option',{value:''},'Nessun progetto collegato'),...projects.map(item=>el('option',{value:item.id},item.title))];
    experimentProject.replaceChildren(...projectOptions());taskProject.replaceChildren(...projectOptions());measurementProject.replaceChildren(...projectOptions());bomProject.replaceChildren(...projectOptions());testProject.replaceChildren(...projectOptions());wiringProject.replaceChildren(...projectOptions());
  }

  function foglabActionGrid(parent, actions) {
    const grid=el('div',{class:'prime-workspace-actions foglab-quick-grid foglab-department-actions'});
    for(const action of actions)grid.append(button(action.label,action.run,action.primary?'subbtn primary':'subbtn'));
    parent.append(grid);return grid;
  }
  function foglabActivityRows(limit=16){
    try{const rows=JSON.parse(localStorage.getItem('foglabs.jarvis.prime.activity.v1')||'[]');return Array.isArray(rows)?rows.slice(-limit).reverse():[];}catch{return [];}
  }
  async function renderFogCore(body){
    const hero=box(body,'AETHER CORE · SYSTEM CONTROL');hero.append(el('p',{class:'prime-tool-note'},'Diagnostica e osservabilità del browser e dei servizi collegati. Le informazioni hardware sono quelle esposte dal browser, non una lettura completa del sistema operativo. Le riparazioni distruttive o esterne non vengono eseguite automaticamente.'));
    const metrics=el('div',{class:'prime-workspace-grid foglab-stats'});body.append(metrics);
    const results=box(body,'01 / DIAGNOSTICA SERVIZI');const resultList=el('div',{class:'prime-workspace-list','aria-live':'polite'});results.append(resultList);
    const resources=box(body,'02 / RISORSE E CAPACITÀ DEL BROWSER');const resourceList=el('div',{class:'prime-workspace-list'});resources.append(resourceList);
    const logs=box(body,'03 / TASK MANAGER · ATTIVITÀ RECENTI');const logList=el('div',{class:'prime-workspace-list'});logs.append(logList);
    function drawResources(){
      resourceList.replaceChildren();
      const rows=[['THREAD CPU ESPOSTI',navigator.hardwareConcurrency?String(navigator.hardwareConcurrency):'NON DISPONIBILE'],['MEMORIA DISPOSITIVO',navigator.deviceMemory?String(navigator.deviceMemory)+' GB (STIMA BROWSER)':'NON ESPOSTA DAL BROWSER'],['MEMORIA JS',performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' / '+Math.round(performance.memory.jsHeapSizeLimit/1048576)+' MB':'NON ESPOSTA DA QUESTO BROWSER'],['CONNESSIONE',navigator.onLine?'ONLINE':'OFFLINE'],['VISIBILITÀ PAGINA',document.visibilityState.toUpperCase()],['MODULO ATTIVO',state.active||'NESSUNO']];
      for(const [label,value] of rows){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},label),el('p',{},value));resourceList.append(row);}
      metrics.replaceChildren();for(const [label,value] of [['THREAD',navigator.hardwareConcurrency||'—'],['RAM BROWSER',navigator.deviceMemory?navigator.deviceMemory+' GB':'—'],['STATO RETE',navigator.onLine?'ONLINE':'OFFLINE'],['MODULO',state.active||'CORE']]){const card=el('article',{class:'prime-workspace-item'});card.append(el('b',{},label),el('p',{},String(value)));metrics.append(card);}
    }
    function drawLogs(){logList.replaceChildren();const rows=foglabActivityRows(20);if(!rows.length)logList.append(el('p',{class:'prime-tool-note'},'Nessuna attività locale registrata.'));for(const row of rows){const item=el('article',{class:'prime-workspace-item'});item.append(el('b',{},String(row.label||row.action||'Attività')),el('p',{},String(row.action||'evento')+' · '+(row.at?new Date(row.at).toLocaleString('it-IT'):'data non disponibile')));logList.append(item);}}
    async function diagnostics(){resultList.replaceChildren(el('p',{class:'prime-tool-note'},'Controllo servizi in corso…'));const add=(name,status,detail)=>{const item=el('article',{class:'prime-workspace-item'});item.append(el('b',{},name+' · '+status),el('p',{},detail||''));resultList.append(item);};
      try{const [health,status]=await Promise.all([ownerFetch('/api/owner/health'),ownerFetch('/api/owner/status')]);for(const check of health.checks||[])add(check.label,String(check.state||'UNKNOWN').toUpperCase(),check.detail||'');add('WORKSPACE D1',status.services?.primeWorkspaceBound?'CONFIGURATO':'NON CONFIGURATO',status.services?.primeWorkspaceBound?'Binding workspace disponibile.':'Controlla il binding AETHER_DB.');}
      catch(error){add('CLOUD / SESSIONE','ERRORE',String(error.message||error));}
      const profiles=(()=>{try{return JSON.parse(localStorage.getItem(AI_PROFILES_KEY)||'{}');}catch{return {};}})();const active=String(localStorage.getItem(AI_ACTIVE_KEY)||'');const cfg=profiles[active]||{};add('PROVIDER AI',cfg.api_key&&cfg.model?'CONFIGURATO':'DA CONFIGURARE',cfg.api_key&&cfg.model?active+' · '+cfg.model:'Seleziona un provider e configura modello/credenziale in CONNESSIONE AI.');
      if(state.accountRole==='owner'){try{const desktop=await window.JarvisDesktopAgent?.morsechatStatus?.();if(!desktop)add('DESKTOP AGENT','NON DISPONIBILE','Bridge locale non caricato.');else add('DESKTOP AGENT',desktop.paired?'COLLEGATO':desktop.supported===false?'LIMITATO':'DA ASSOCIARE',desktop.message||('Build '+(desktop.build||'sconosciuta')));}catch(error){add('DESKTOP AGENT','NON RAGGIUNGIBILE',String(error.message||error));}}
      add('HARDWARE','NON TESTATO','La presenza e il funzionamento di ESP32, sensori e strumenti richiedono un test fisico dedicato.');
    }
    drawResources();drawLogs();await diagnostics();
    const actions=box(body,'04 / AZIONI DI RECUPERO');
    const recoveryActions=[{label:'RIPETI DIAGNOSTICA',primary:true,run:diagnostics},{label:'CONTROLLO FINALE MODULI',run:()=>open('fog-module-readiness',{surface:'foglab'})},{label:'APRI FOG VISION',run:()=>open('fog-vision',{surface:'foglab'})},{label:'APRI FOG ROBOTICS',run:()=>open('fog-robotics',{surface:'foglab'})},{label:'APRI REGISTRO ATTIVITÀ',run:()=>open('activity-stream',{surface:'foglab'})},{label:'RICARICA INTERFACCIA',run:()=>{if(confirm('Ricaricare Aether? Le modifiche non salvate nei moduli aperti potrebbero andare perse.'))location.reload();}}];
    if(state.accountRole==='owner')recoveryActions.splice(2,0,{label:'APRI DESKTOP PILOT',run:()=>open('fog-desktop-pilot',{surface:'foglab'})});
    foglabActionGrid(actions,recoveryActions);
  }
  async function renderFogModuleReadiness(body){
    const hero=box(body,'FOG MODULE READINESS · FINALIZATION CONTROL');
    hero.append(el('p',{class:'prime-tool-note'},'Controllo non distruttivo per preparare la release finale. Verifica sessione, API, archivio, provider configurati e capacità esposte dal browser; controlla inoltre che i moduli abbiano una rotta di apertura. Non avvia fotocamera, microfono, USB, Bluetooth o hardware senza un tuo comando esplicito.'));
    const stats=el('div',{class:'prime-workspace-grid foglab-stats','aria-label':'Riepilogo completamento moduli'});body.append(stats);
    const controls=box(body,'01 / CONTROLLO PRE-RILASCIO');
    const results=el('div',{class:'prime-workspace-list','aria-live':'polite'});controls.append(results);
    const modulesBox=box(body,'02 / INVENTARIO MODULI · STATO REALE');
    modulesBox.append(el('p',{class:'prime-tool-note'},'INTEGRATO significa che il modulo è registrato e dispone di una funzione; non certifica l’hardware. PARZIALE indica funzionalità o dipendenze mancanti. FONDAMENTA indica una base tecnica. PIANIFICATO significa che non è ancora attivo e il relativo pulsante resta disabilitato.'));
    const filterBar=el('div',{class:'prime-workspace-grid foglab-form-grid'});
    const search=nodeInput('Cerca un modulo, una funzione o un requisito…');search.type='search';
    const statusFilter=el('select',{class:'prime-workspace-input'});
    for(const [value,label] of [['all','TUTTI GLI STATI'],['ready','INTEGRATI'],['limited','PARZIALI / REQUISITI'],['foundation','FONDAMENTA'],['planned','PIANIFICATI'],['route-error','ROUTE NON REGISTRATA']])statusFilter.append(el('option',{value},label));
    filterBar.append(search,statusFilter);modulesBox.append(filterBar);
    const moduleList=el('div',{class:'prime-workspace-list','aria-live':'polite'});modulesBox.append(moduleList);
    const moreRow=el('div',{class:'prime-workspace-actions'});const moreButton=button('CARICA ALTRI MODULI',()=>{pageLimit=Math.min(pageLimit+24,filteredModules().length);drawModules();});moreRow.append(moreButton);modulesBox.append(moreRow);
    const reportBox=box(body,'03 / RAPPORTO DI COMPLETAMENTO');
    const reportText=el('pre',{class:'prime-tool-note'},'Esegui il controllo per generare il rapporto.');reportBox.append(reportText);
    const reportActions=el('div',{class:'prime-workspace-actions'});
    const runButton=button('ESEGUI CONTROLLO COMPLETO',runAudit,'subbtn primary');
    const exportJson=button('ESPORTA RAPPORTO JSON',()=>{if(!lastReport)throw new Error('Esegui prima il controllo.');downloadText('FOGLABS-MODULE-READINESS-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(lastReport,null,2),'application/json');});
    const exportText=button('ESPORTA RAPPORTO TXT',()=>{if(!lastReport)throw new Error('Esegui prima il controllo.');downloadText('FOGLABS-MODULE-READINESS-'+new Date().toISOString().slice(0,10)+'.txt',lastReport.text,'text/plain');});
    reportActions.append(runButton,exportJson,exportText);reportBox.append(reportActions);

    let modules=[],moduleAudit=[],lastReport=null,pageLimit=24;
    const statusNames={ready:'INTEGRATO',limited:'PARZIALE / REQUISITI',foundation:'FONDAMENTA',planned:'PIANIFICATO'};
    function filteredModules(){
      const q=search.value.trim().toLocaleLowerCase('it-IT');const stateFilter=statusFilter.value;
      return modules.filter(module=>{
        const audit=moduleAudit.find(item=>item.id===module.id);const effective=audit?.routeReady===false?'route-error':module.status;
        if(stateFilter!=='all'&&stateFilter!==effective)return false;
        return !q||[module.title,module.subtitle,module.description,module.group,module.id].join(' ').toLocaleLowerCase('it-IT').includes(q);
      });
    }
    function drawStats(counts={}){
      stats.replaceChildren();
      const rows=[['MODULI VISIBILI',modules.length],['INTEGRATI',counts.ready||0],['PARZIALI',counts.limited||0],['FONDAMENTA',counts.foundation||0],['PIANIFICATI',counts.planned||0],['ROTTE DA CORREGGERE',moduleAudit.filter(item=>item.routeReady===false).length]];
      for(const [label,value] of rows){const card=el('article',{class:'prime-workspace-item'});card.append(el('b',{},label),el('p',{},String(value)));stats.append(card);}
    }
    async function launchModule(module){
      if(module.status==='planned')throw new Error('Questo modulo è pianificato e non è ancora attivo.');
      const route=module.workspace?canOpenWorkspaceTarget(module.workspace):typeof window.aetherCanOpenPrimeModule==='function'&&window.aetherCanOpenPrimeModule(module.id);
      if(!route)throw new Error('La rotta di questo modulo non è disponibile in questa build. Esporta il rapporto e correggi il modulo prima della release.');
      const result=module.workspace?await open(module.workspace,{surface:'foglab'}):await window.aetherOpenPrimeModule?.(module.id);
      if(!result?.ok)throw new Error(result?.message||'Apertura del modulo non riuscita.');
    }
    function drawModules(){
      moduleList.replaceChildren();const filtered=filteredModules();const visible=filtered.slice(0,pageLimit);
      if(!visible.length)moduleList.append(el('p',{class:'prime-tool-note'},'Nessun modulo corrisponde al filtro selezionato.'));
      for(const module of visible){
        const audit=moduleAudit.find(item=>item.id===module.id);const routeReady=audit?.routeReady!==false;const effective=routeReady?module.status:'route-error';
        const row=el('article',{class:'prime-workspace-item foglab-module-readiness-item'});
        const status=effective==='route-error'?'ROUTE NON REGISTRATA':statusNames[module.status]||'STATO SCONOSCIUTO';
        row.append(el('b',{},String(module.title||module.id)+' · '+status));
        row.append(el('p',{},String(module.description||module.subtitle||'Descrizione non disponibile.')));
        row.append(el('p',{class:'prime-tool-note'},String(module.group||'PRIME')+' · '+String(module.id)+' · '+(module.workspace||module.action||'nessuna rotta')));
        const actions=el('div',{class:'prime-workspace-actions'});
        const openButton=button(module.status==='planned'?'NON ANCORA ATTIVO':routeReady?'APRI MODULO':'ROUTING DA CORREGGERE',()=>launchModule(module));
        openButton.disabled=module.status==='planned'||!routeReady;actions.append(openButton);row.append(actions);moduleList.append(row);
      }
      moreButton.hidden=visible.length>=filtered.length;
      moreButton.textContent='CARICA ALTRI MODULI · '+Math.max(0,filtered.length-visible.length)+' RIMANENTI';
    }
    search.addEventListener('input',()=>{pageLimit=24;drawModules();});statusFilter.addEventListener('change',()=>{pageLimit=24;drawModules();});

    async function safePermission(name){
      try{if(!navigator.permissions?.query)return 'non esposto dal browser';return (await navigator.permissions.query({name})).state.toUpperCase();}
      catch{return 'da chiedere al primo utilizzo';}
    }
    function storageProbe(){
      const key='foglab.readiness.probe.'+(crypto.randomUUID?.()||Date.now());
      try{localStorage.setItem(key,'ok');const ok=localStorage.getItem(key)==='ok';localStorage.removeItem(key);return ok;}
      catch{try{localStorage.removeItem(key);}catch{}return false;}
    }
    function webglProbe(){
      let gl=null;try{const canvas=document.createElement('canvas');gl=canvas.getContext('webgl2')||canvas.getContext('webgl');if(!gl)return false;const ext=gl.getExtension('WEBGL_lose_context');ext?.loseContext();return true;}catch{return false;}
    }
    async function runAudit(){
      runButton.disabled=true;runButton.textContent='CONTROLLO IN CORSO…';results.replaceChildren(el('p',{class:'prime-tool-note'},'Verifica sessione, servizi e capacità locali…'));
      const checks=[];const add=(label,state,detail,group='BROWSER')=>checks.push({label,state,detail,group});
      let status=null,health=null,manifestData=null;const errors=[];
      const responses=await Promise.allSettled([ownerFetch('/api/owner/status'),ownerFetch('/api/owner/health'),ownerFetch('/api/owner/manifest')]);
      if(responses[0].status==='fulfilled')status=responses[0].value;else errors.push('Sessione / status: '+String(responses[0].reason?.message||responses[0].reason));
      if(responses[1].status==='fulfilled')health=responses[1].value;else errors.push('Health API: '+String(responses[1].reason?.message||responses[1].reason));
      if(responses[2].status==='fulfilled')manifestData=responses[2].value;else errors.push('Manifest moduli: '+String(responses[2].reason?.message||responses[2].reason));
      if(status?.authorized){add('SESSIONE JARVIS PRIME','OK','Sessione server verificata · '+String(status.owner?.identity?.displayName||status.owner?.username||'account')+' · '+String(status.owner?.role||'ruolo n/d'),'CLOUD');}
      else add('SESSIONE JARVIS PRIME','ERRORE','Il server non ha confermato una sessione valida.','CLOUD');
      if(health?.checks?.length){
        for(const item of health.checks){
          if(status?.owner?.role!=='owner'&&['google-chat','gmail'].includes(item.id))continue;
          add(String(item.label||item.id),String(item.state||'unknown').toUpperCase(),String(item.detail||''),'CLOUD');
        }
      }
      const services=status?.services||{};
      add('WORKSPACE D1',services.primeWorkspaceBound?'CONFIGURATO':'NON CONFIGURATO',services.primeWorkspaceBound?'Binding disponibile; accesso e migrazioni da verificare sulle funzioni che lo richiedono.':'Manca il binding AETHER_DB. Alcuni archivi cloud resteranno locali o non disponibili.','CLOUD');
      add('SICUREZZA HTTPS',window.isSecureContext?'OK':'LIMITATO',window.isSecureContext?'Contesto sicuro: API media e periferiche possono essere richieste dal browser.':'Apri JARVIS tramite HTTPS o localhost per le API che richiedono un contesto sicuro.');
      add('RETE',navigator.onLine?'ONLINE':'OFFLINE',navigator.onLine?'Browser segnala connettività di rete.':'Browser segnala assenza rete; le funzioni cloud non sono raggiungibili.');
      const localStorageOk=storageProbe();
      add('LOCAL STORAGE',localStorageOk?'OK':'NON DISPONIBILE',localStorageOk?'Lettura e scrittura locale verificate.':'Il browser non consente una scrittura temporanea in localStorage.');
      add('INDEXEDDB',window.indexedDB?'API PRESENTE':'NON SUPPORTATO',window.indexedDB?'L’archivio locale IndexedDB è esposto dal browser.':'I moduli che richiedono IndexedDB potrebbero non funzionare.');
      let storage=null;try{storage=await navigator.storage?.estimate?.()||null;}catch{}
      add('QUOTA STORAGE',storage?`${Math.round((storage.usage||0)/1048576)} MB USATI / ${Math.round((storage.quota||0)/1048576)} MB STIMATI`:'NON ESPOSTA',storage?'Stima del browser; la quota effettiva può variare.':'Il browser non espone la stima di spazio.');
      const webglAvailable=webglProbe();
      add('WEBGL',webglAvailable?'DISPONIBILE':'NON DISPONIBILE',webglAvailable?'Contesto grafico WebGL creato e rilasciato correttamente.':'Il browser o la GPU non espongono WebGL.','BROWSER');
      let gpuState='NON DISPONIBILE',gpuDetail='WebGPU non esposto: l’IA locale WebGPU non è utilizzabile in questo browser.';
      if(navigator.gpu?.requestAdapter){try{const adapter=await Promise.race([navigator.gpu.requestAdapter({powerPreference:'low-power'}),new Promise(resolve=>setTimeout(()=>resolve(null),2200))]);if(adapter){gpuState='ADAPTER DISPONIBILE';gpuDetail='WebGPU risponde; modello locale non ancora avviato da questo controllo.';}else{gpuState='NON RILEVATO';gpuDetail='Nessun adapter WebGPU disponibile o risposta oltre 2,2 secondi.';}}catch(error){gpuState='ERRORE';gpuDetail=String(error.message||error).slice(0,180);}}
      add('WEBGPU',gpuState,gpuDetail);
      add('WEBSERIAL / USB',navigator.serial?'API PRESENTE · PERMESSO SU AZIONE':'NON ESPOSTO',navigator.serial?'Il browser espone Web Serial; richiede selezione esplicita di una porta e autorizzazione.':'Web Serial non è disponibile qui; usa un browser desktop compatibile per collegamenti USB.');
      add('BLUETOOTH WEB',navigator.bluetooth?'API PRESENTE · PERMESSO SU AZIONE':'NON ESPOSTO',navigator.bluetooth?'L’API è disponibile; i dispositivi richiedono scelta e permesso espliciti.':'Bluetooth Web non è esposto da questo browser.');
      const mediaApi=!!navigator.mediaDevices?.getUserMedia;
      add('FOTOCAMERA',mediaApi?'API PRESENTE':'NON SUPPORTATA',mediaApi?'La camera verrà richiesta soltanto quando avvii un modulo visivo.':'MediaDevices / getUserMedia non è disponibile in questo contesto.');
      add('PERMESSO CAMERA',await safePermission('camera'),'Stato informativo; non è stato chiesto né aperto il flusso video.');
      add('MICROFONO',mediaApi?'API PRESENTE':'NON SUPPORTATO',mediaApi?'Il microfono può essere richiesto dal controllo vocale in pagina.':'MediaDevices / getUserMedia non è disponibile in questo contesto.');
      add('PERMESSO MICROFONO',await safePermission('microphone'),'Stato informativo; nessuna registrazione è stata avviata.');
      const nativeSpeech=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
      const recorder=typeof window.MediaRecorder==='function';
      add('RICONOSCIMENTO VOCALE',nativeSpeech?'SPEECH API PRESENTE':recorder?'FALLBACK AUDIO DISPONIBILE':'NON DISPONIBILE',nativeSpeech?'Il browser espone SpeechRecognition; disponibilità e wake word dipendono dal sistema.':recorder?'La registrazione in pagina è disponibile; la trascrizione richiede un provider STT configurato.':'Non è esposto né SpeechRecognition né MediaRecorder.');
      add('SINTESI VOCALE',('speechSynthesis' in window)?'DISPONIBILE':'NON DISPONIBILE','La voce di sistema dipende dalle voci installate nel dispositivo.');
      add('WEB AUDIO',typeof (window.AudioContext||window.webkitAudioContext)==='function'?'DISPONIBILE':'NON DISPONIBILE','Necessario per decoding audio, waveform e analisi locali.');
      add('SERVICE WORKER',('serviceWorker' in navigator)?'API PRESENTE':'NON DISPONIBILE',('serviceWorker' in navigator)?'Il browser supporta la registrazione del service worker; non è stata modificata la registrazione.':'Service Worker non supportato.');
      add('CLIPBOARD',navigator.clipboard?.writeText?'API PRESENTE':'NON DISPONIBILE','La copia può comunque essere bloccata dal browser finché non avviene un gesto utente.');
      add('CPU / RAM BROWSER',(navigator.hardwareConcurrency||'?')+' thread · '+(navigator.deviceMemory?navigator.deviceMemory+' GB stimati':'RAM non esposta'), 'Sono stime parziali fornite dal browser, non una lettura completa del sistema.');
      const profiles=(()=>{try{const value=JSON.parse(localStorage.getItem(AI_PROFILES_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}})();
      let active='local_qwen';try{active=String(localStorage.getItem(AI_ACTIVE_KEY)||'local_qwen');}catch{}const cfg=profiles[active]||{};
      if(active==='local_qwen')add('PROVIDER AI','IA LOCALE · WEBGPU',navigator.gpu?'Verifica adapter sopra; il modello va caricato manualmente e la memoria GPU può essere insufficiente.':'WebGPU non disponibile: seleziona un provider cloud configurato per la chat.','AI');
      else if(active==='ollama_local')add('PROVIDER AI','AGENTE LOCALE',cfg.model?'Modello selezionato: '+cfg.model+'. Richiede endpoint Ollama locale raggiungibile.':'Configura il modello nell’agente desktop.','AI');
      else add('PROVIDER AI',cfg.api_key&&cfg.model?'CONFIGURATO · NON TESTATO':'DA CONFIGURARE',cfg.api_key&&cfg.model?active+' · '+cfg.model+' · la chiave non viene mostrata e non è stata inviata.':'Slot attivo senza modello e/o credenziale salvati.','AI');
      if(status?.owner?.role==='owner'){
        try{const desktop=window.JarvisDesktopAgent?.isPaired?.()?await window.JarvisDesktopAgent.status():await window.JarvisDesktopAgent?.morsechatStatus?.();
          if(!desktop)add('FOG DESKTOP PILOT','NON ASSOCIATO / NON RAGGIUNGIBILE','Avvia il companion Windows sullo stesso PC e associalo tramite PIN.','HARDWARE');
          else add('FOG DESKTOP PILOT',desktop.paired?'COLLEGATO':desktop.supported?'AGENTE RAGGIUNGIBILE · DA ASSOCIARE':'NON DISPONIBILE',desktop.message||('Build '+(desktop.build||'n/d')+(desktop.actions?.length?' · '+desktop.actions.length+' azioni allowlist':'')),'HARDWARE');
        }catch(error){add('FOG DESKTOP PILOT','NON RAGGIUNGIBILE',String(error.message||error),'HARDWARE');}
      }
      modules=Array.isArray(manifestData?.modules)?manifestData.modules:[];
      moduleAudit=modules.map(module=>{
        const routeReady=module.workspace?canOpenWorkspaceTarget(module.workspace):typeof window.aetherCanOpenPrimeModule==='function'&&window.aetherCanOpenPrimeModule(module.id);
        return {id:module.id,routeReady:!!routeReady,status:module.status||'unknown',target:module.workspace||module.action||''};
      });
      const counts={ready:0,limited:0,foundation:0,planned:0};for(const item of modules)if(Object.prototype.hasOwnProperty.call(counts,item.status))counts[item.status]++;
      drawStats(counts);drawModules();
      for(const item of checks){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},item.label+' · '+item.state),el('p',{},item.detail));results.append(row);}
      const routeFailures=moduleAudit.filter(item=>!item.routeReady&&item.status!=='planned');
      const lines=[
        'FOGLABS MODULE READINESS',
        'Data controllo: '+new Date().toLocaleString('it-IT'),
        'Account: '+String(status?.owner?.identity?.displayName||status?.owner?.username||'non verificato')+' · '+String(status?.owner?.role||'ruolo non disponibile'),
        'MODULI: '+modules.length+' · integrati '+counts.ready+' · parziali '+counts.limited+' · fondamenta '+counts.foundation+' · pianificati '+counts.planned,
        'ROUTE MANCANTI (non pianificati): '+routeFailures.length,
        '', 'PRE-FLIGHT', ...checks.map(item=>'- ['+item.group+'] '+item.label+': '+item.state+' — '+item.detail),
        '', 'MODULI CON ROTTA NON REGISTRATA', ...(routeFailures.length?routeFailures.map(item=>'- '+item.id+' → '+item.target):['Nessuno rilevato']),
        '', 'NOTA: un modulo “integrato” non equivale a test hardware o a un test remoto live. I moduli pianificati sono disabilitati; servizi esterni, credenziali, browser e periferiche richiedono prove nel loro ambiente reale.'
      ];
      const text=lines.join('\n');reportText.textContent=text;
      lastReport={createdAt:new Date().toISOString(),account:{displayName:status?.owner?.identity?.displayName||status?.owner?.username||'',role:status?.owner?.role||''},modules:{total:modules.length,counts,routeFailures},checks,errors,text};
      notice('Controllo completato: '+modules.length+' moduli analizzati · '+routeFailures.length+' rotte da correggere.');
      runButton.textContent='RIPETI CONTROLLO COMPLETO';runButton.disabled=false;
    }
    await runAudit();
  }

  async function renderFogDesktopPilot(body){
    const hero=box(body,'FOG COMPUTER PILOT · AUTOPILOT');
    hero.append(el('p',{class:'prime-tool-note'},'Assegna un obiettivo e una durata: JARVIS può eseguire passaggi ripetuti senza chiedere conferma per ogni clic. Una sola autorizzazione iniziale vale per la missione; il comando «Jarvis, fermati», il pulsante STOP e la scorciatoia globale Windows interrompono tutto. Il companion resta locale su questo PC.'));
    const statusBox=box(body,'STATO AGENTE LOCALE');const statusList=el('div',{class:'prime-workspace-list','aria-live':'polite'});statusBox.append(statusList);
    statusList.append(el('p',{class:'prime-tool-note'},'PRONTO · Premi VERIFICA AGENTE LOCALE per avviare il primo controllo. Il browser può chiedere il permesso Loopback per collegare il companion su questo PC.'));
    const actions=box(body,'GESTIONE E ASSOCIAZIONE');
    function line(label,value){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},label),el('p',{},value));statusList.append(row);}
    async function refresh(){
      statusList.replaceChildren();line('STATO','Controllo del companion locale…');
      const agent=window.JarvisDesktopAgent;
      if(!agent){statusList.replaceChildren();line('BRIDGE','Bridge non caricato in questa build.');return null;}
      try{
        const paired=!!agent.isPaired?.();let data=paired?await agent.status():await agent.morsechatStatus();
        statusList.replaceChildren();line('HOST','127.0.0.1 · porta 18765 · connessione locale');
        line('ASSOCIAZIONE',paired?'DISPOSITIVO RICORDATO IN QUESTO BROWSER':'NON ASSOCIATO');
        if(!data){line('AGENTE','Non raggiungibile. Avvia AVVIA-AGENTE-DESKTOP.bat sul PC e consenti l’accesso loopback al sito.');return null;}
        line('BUILD',String(data.build||'non dichiarata'));line('PIATTAFORMA',String(data.platform||'Windows companion'));
        line('AZIONI',Array.isArray(data.actions)?data.actions.join(', '):'Disponibili dopo l’associazione.');
        line('RISPOSTA',String(data.message||(paired?'Companion collegato e autenticato.':'Companion raggiungibile; inserisci il PIN nella schermata Strumenti.')));
        try{const computer=await agent.computerStatus();line('COMPUTER PILOT',computer.autopilotActive?'AUTOPILOT '+String(computer.autopilotMode).toUpperCase()+' · '+computer.remainingSeconds+' secondi · '+computer.autopilotSteps+' input':computer.active?'SESSIONE MANUALE · '+computer.remainingSeconds+' secondi':'SESSIONE NON ATTIVA');line('STOP GLOBALE',computer.emergencyHotkeyAvailable?'CTRL + ALT + F12 ATTIVO':'HOTKEY NON DISPONIBILE · usa STOP nel pannello o STOP vocale quando JARVIS ascolta');}catch(error){line('COMPUTER PILOT',String(error.message||error));}
        return data;
      }catch(error){statusList.replaceChildren();line('ERRORE',String(error.message||error));return null;}
    }
    foglabActionGrid(actions,[
      {label:'VERIFICA AGENTE LOCALE',primary:true,run:refresh},
      {label:'APRI STRUMENTI · ASSOCIA CON PIN',run:()=>{const target=$('toolsBtn');if(!target)throw new Error('Pannello Strumenti non disponibile.');target.click();setTimeout(()=>$('desktopAgentSection')?.scrollIntoView({behavior:'smooth',block:'start'}),250);}},
      {label:'APRI MORSECHAT BRIDGE',run:()=>open('morsechat',{surface:'foglab'})}
    ]);

    const taskBox=box(body,'01 / OBIETTIVO DELLA MISSIONE');
    const pendingComputerTask=String(state.pendingComputerTask||'');state.pendingComputerTask='';
    const task=addField(taskBox,'COSA DEVE FARE JARVIS',nodeArea('Esempio: apri Minecraft, entra nel mio mondo e raccogli legna per 60 minuti…',pendingComputerTask));task.rows=3;
    const modeRow=el('div',{class:'prime-workspace-grid'});
    const modeSelect=el('select',{class:'prime-workspace-input'});modeSelect.append(el('option',{value:'desktop'},'AUTOPILOT DESKTOP · attività generiche a basso rischio'),el('option',{value:'game'},'GAME AUTOPILOT · Minecraft single-player'),el('option',{value:'game_observer'},'FOG GAME OBJECTIVE TRACKER · tutti i giochi, sola osservazione'));
    modeSelect.value=state.pendingComputerMode||'desktop';state.pendingComputerMode='';modeRow.append(modeSelect);
    const targetSelect=el('select',{class:'prime-workspace-input'});
    for(const [value,label] of [['desktop','Finestra attiva / desktop'],['active_game','Finestra di gioco attiva · sola osservazione'],['minecraft','Minecraft'],['chrome','Google Chrome'],['edge','Microsoft Edge'],['notepad','Blocco note'],['vscode','Visual Studio Code'],['blender','Blender']])targetSelect.append(el('option',{value},label));
    targetSelect.value=state.pendingComputerTargetApp|| (modeSelect.value==='game'?'minecraft':modeSelect.value==='game_observer'?'active_game':'desktop');state.pendingComputerTargetApp='';modeRow.append(targetSelect);taskBox.append(modeRow);
    const durationRow=el('div',{class:'prime-workspace-grid'});const durationSelect=el('select',{class:'prime-workspace-input'});
    for(const [value,label] of [[600,'10 MINUTI'],[1800,'30 MINUTI'],[3600,'60 MINUTI · MASSIMO']])durationSelect.append(el('option',{value},label));
    durationSelect.value=String(Number(state.pendingComputerDuration)||600);state.pendingComputerDuration=0;durationRow.append(durationSelect);taskBox.append(durationRow);
    modeSelect.addEventListener('change',()=>{
      if(modeSelect.value==='game')targetSelect.value='minecraft';
      else if(modeSelect.value==='game_observer')targetSelect.value='active_game';
      else if(['minecraft','active_game'].includes(targetSelect.value))targetSelect.value='desktop';
      syncMissionModeCopy();
    });

    const modelBox=box(body,'02 / MODELLO VISIVO');const modelRow=el('div',{class:'prime-workspace-grid'});const modelSelect=el('select',{class:'prime-workspace-input'});modelSelect.append(el('option',{value:''},'Carica modelli vision AI Horde…'));modelRow.append(modelSelect);modelBox.append(modelRow);
    const modelActions=el('div',{class:'prime-workspace-actions'});const loadModelsButton=button('CARICA MODELLI VISION',async()=>{
      if(!window.JarvisComputerVision?.listModels)throw new Error('Modulo AI vision non disponibile.');loadModelsButton.disabled=true;loadModelsButton.textContent='CARICAMENTO…';
      try{const models=await window.JarvisComputerVision.listModels();modelSelect.replaceChildren(el('option',{value:''},'Seleziona modello vision…'));for(const item of models.slice(0,40)){const option=el('option',{value:String(item.id)},String(item.id)+' · '+Number(item.workers||0)+' worker · coda '+Number(item.queued||0));modelSelect.append(option);}if(!models.length)throw new Error('Nessun modello vision disponibile al momento.');notice(models.length+' modelli vision disponibili.');}
      finally{loadModelsButton.disabled=false;loadModelsButton.textContent='AGGIORNA MODELLI VISION';}
    },'subbtn');modelActions.append(loadModelsButton);modelBox.append(modelActions);

    const consentBox=box(body,'03 / AUTORIZZAZIONE UNICA DELLA MISSIONE');
    const consentWrap=el('label',{class:'prime-tool-note'});const sessionConsent=el('input',{type:'checkbox'});sessionConsent.style.marginRight='8px';
    const sessionConsentText=el('span');consentWrap.append(sessionConsent,sessionConsentText);consentBox.append(consentWrap);
    const sessionConsentNote=el('p',{class:'prime-tool-note'});consentBox.append(sessionConsentNote);
    const missionStatus=el('p',{class:'prime-tool-note','aria-live':'polite'});missionStatus.textContent='MISSIONE NON ATTIVA';consentBox.append(missionStatus);
    const missionLog=el('div',{class:'prime-workspace-list','aria-live':'polite'});consentBox.append(missionLog);
    const gameObjectiveBox=box(body,'04 / FOG GAME OBJECTIVE TRACKER');gameObjectiveBox.hidden=!['game','game_observer'].includes(modeSelect.value);
    gameObjectiveBox.append(el('p',{class:'prime-tool-note'},'Legge obiettivi, waypoint, timer e progressi HUD. FOG SCENE MARKERS può evidenziare soltanto oggetti ambientali non viventi collegati alla missione (risorse, oggetti, porte, uscite, terminali e interruttori). Non rileva né marca mostri, creature, NPC o player; non muove il puntatore e non controlla la mira. In modalità “tutti i giochi” resta in sola osservazione.'));
    const objectiveTitle=el('b',{},'OBIETTIVO NON ANCORA RILEVATO');gameObjectiveBox.append(objectiveTitle);
    const objectiveStatus=el('p',{class:'prime-tool-note'},'STATO · IN ATTESA');gameObjectiveBox.append(objectiveStatus);
    const objectiveProgressTrack=el('div',{class:'prime-objective-progress'});objectiveProgressTrack.style.cssText='height:9px;border:1px solid var(--fog-amber,#c28a42);background:#080808;margin:8px 0;overflow:hidden';
    const objectiveProgressFill=el('div');objectiveProgressFill.style.cssText='height:100%;width:0%;background:var(--fog-amber,#c28a42);transition:width .2s ease';objectiveProgressTrack.append(objectiveProgressFill);gameObjectiveBox.append(objectiveProgressTrack);
    const objectiveWaypoint=el('p',{class:'prime-tool-note'},'WAYPOINT · NON RILEVATO');gameObjectiveBox.append(objectiveWaypoint);
    const objectiveEvidence=el('p',{class:'prime-tool-note'},'EVIDENZA · —');gameObjectiveBox.append(objectiveEvidence);
    const objectiveCoach=el('p',{class:'prime-tool-note'},'PRO COACH · In attesa dell’analisi del gioco.');gameObjectiveBox.append(objectiveCoach);
    const targetHeader=el('b',{},'FOG SCENE MARKERS · OGGETTI NON COMBATTENTI');gameObjectiveBox.append(targetHeader);
    const objectiveTargets=el('div',{class:'prime-workspace-list','aria-live':'polite'});objectiveTargets.textContent='Nessun oggetto ambientale ancora rilevato.';gameObjectiveBox.append(objectiveTargets);
    const objectiveHistory=el('div',{class:'prime-workspace-list','aria-live':'polite'});gameObjectiveBox.append(objectiveHistory);
    function updateGameObjective(data,observation,nextStep){
      const item=data&&typeof data==='object'?data:{};
      const safe=(value,fallback='—',max=180)=>{const text=String(value??'').replace(/[<>]/g,'').trim();return text?text.slice(0,max):fallback;};
      const titleText=safe(item.title,'OBIETTIVO NON RILEVATO',120);
      const statusText=safe(item.status,'unknown',24).toUpperCase();
      const progress=Number.isFinite(Number(item.progressPercent))&&item.progressPercent!==null&&item.progressPercent!==''?Math.max(0,Math.min(100,Number(item.progressPercent))):null;
      const waypoint=safe(item.waypointLabel,'Nessun waypoint visibile',120);
      const direction=safe(item.waypointDirection,'direzione non disponibile',80);
      const evidence=safe(item.evidence||observation,'Nessuna evidenza HUD disponibile',220);
      const coach=safe(item.coachTip||nextStep,'Nessun suggerimento disponibile',220);
      objectiveTitle.textContent=titleText;
      objectiveStatus.textContent='STATO · '+statusText+(progress===null?'':' · '+Math.round(progress)+'%');
      objectiveProgressFill.style.width=(progress===null?0:progress)+'%';
      objectiveWaypoint.textContent='WAYPOINT · '+waypoint+' · '+direction;
      objectiveEvidence.textContent='EVIDENZA · '+evidence;
      objectiveCoach.textContent='PRO COACH · '+coach;
      const allowedTypes=new Set(['quest_item','collectible','resource','exit','door','switch','terminal','landmark','interactable']);
      const typeLabels={quest_item:'OGGETTO QUEST',collectible:'COLLEZIONABILE',resource:'RISORSA',exit:'USCITA',door:'PORTA',switch:'INTERRUTTORE',terminal:'TERMINALE',landmark:'PUNTO DI RIFERIMENTO',interactable:'OGGETTO INTERATTIVO'};
      const allowedRegions=new Set(['alto-sinistra','alto-centro','alto-destra','centro-sinistra','centro','centro-destra','basso-sinistra','basso-centro','basso-destra']);
      const excludedEntityPattern=/(?:\bmonster\b|\bmostr[oi]\b|\bcreatur[ae]\b|\benem(?:y|ies)\b|\bnemic[oi]\b|\bplayer\b|\bgiocator[ei]\b|\bopponent\b|\bavversar[io]\b|\bnpc\b|\bavatar\b|\bcharacter\b|\bpersonagg[io]\b|\bpvp\b|\bboss\b|\bmob\b)/i;
      const targets=Array.isArray(item.targets)?item.targets.filter(target=>target&&typeof target==='object'&&allowedTypes.has(String(target.type||''))&&!excludedEntityPattern.test(String(target.label||'')+' '+String(target.evidence||''))).slice(0,8):[];
      objectiveTargets.replaceChildren();
      if(!targets.length){objectiveTargets.textContent='Nessun oggetto ambientale non combattente chiaramente riconoscibile.';}
      for(const target of targets){
        const label=safe(target.label,'Oggetto non identificato',90);
        const region=allowedRegions.has(String(target.region||''))?String(target.region):'zona non determinata';
        const confidence=target.confidence!==null&&target.confidence!==''&&Number.isFinite(Number(target.confidence))?Math.max(0,Math.min(1,Number(target.confidence))):null;
        const evidenceText=safe(target.evidence,'Evidenza visiva non specificata',140);
        const card=el('article',{class:'prime-workspace-item'});
        const meta=typeLabels[String(target.type)]+' · '+region+(confidence===null?'':' · '+Math.round(confidence*100)+'% confidenza');
        card.append(el('b',{},label),el('p',{},meta+' · '+evidenceText));objectiveTargets.append(card);
      }
      const entry=el('article',{class:'prime-workspace-item'});entry.append(el('b',{},new Date().toLocaleTimeString()+' · '+titleText),el('p',{},'STATO '+statusText+(progress===null?'':' · '+Math.round(progress)+'%')+' · '+waypoint));objectiveHistory.prepend(entry);while(objectiveHistory.children.length>6)objectiveHistory.lastChild.remove();
    }
    const missionActions=el('div',{class:'prime-workspace-actions'});
    const startAutoButton=button('AVVIA AUTOPILOT',async()=>{await startAutopilot();},'subbtn primary');
    const stopAutoButton=button('STOP · JARVIS FERMATI',async()=>{await stopAutopilot('STOP richiesto dal pulsante');},'subbtn');stopAutoButton.disabled=true;
    missionActions.append(startAutoButton,stopAutoButton);consentBox.append(missionActions);
    function syncMissionModeCopy(){
      const observer=modeSelect.value==='game_observer';
      const game=modeSelect.value==='game';
      gameObjectiveBox.hidden=!(observer||game);
      sessionConsentText.textContent=observer
        ? ' AUTORIZZO JARVIS, PER QUESTA SOLA MISSIONE, A INVIARE GLI SNAPSHOT DELLO SCHERMO AL MODELLO VISION SELEZIONATO PER LEGGERE OBIETTIVI, WAYPOINT E PROGRESSI. QUESTA MODALITÀ È SOLO OSSERVAZIONE: NON INVIA TASTI, CLIC O MOVIMENTI DEL MOUSE.'
        : game
          ? ' AUTORIZZO JARVIS, PER QUESTA SOLA MISSIONE, A INVIARE GLI SNAPSHOT AL MODELLO VISION E A ESEGUIRE INPUT DI GIOCO BREVI E LIMITATI IN MINECRAFT SINGLE-PLAYER, SENZA CONFERMARE OGNI SINGOLO INPUT.'
          : ' AUTORIZZO JARVIS, PER QUESTA SOLA MISSIONE, A INVIARE GLI SNAPSHOT AL MODELLO VISION E A ESEGUIRE AUTOMATICAMENTE LE AZIONI DESKTOP A BASSO RISCHIO, SENZA CHIEDERE CONFERMA PER OGNI PASSAGGIO.';
      sessionConsentNote.textContent=observer
        ? 'Il tracker acquisisce uno snapshot circa ogni 10 secondi e invia l’immagine al provider vision per leggere soltanto l’HUD del gioco in primo piano. Nessun input viene inviato. Chiudi o nascondi prima password, codici, chat private e documenti riservati: lo snapshot può includere altre finestre visibili.'
        : 'Gli snapshot saranno acquisiti a intervalli e inviati al provider vision; il companion non li archivia su disco. Prima di iniziare, chiudi o nascondi password, codici, chat private e documenti riservati. Le azioni non consentite o sensibili vengono messe in pausa.';
      startAutoButton.textContent=observer?'AVVIA GAME TRACKER':game?'AVVIA GAME AUTOPILOT':'AVVIA AUTOPILOT';
    }
    syncMissionModeCopy();

    const screenBox=box(body,'04 / ANTEPRIMA DEL DESKTOP');const screenMeta=el('p',{class:'prime-tool-note'});screenMeta.textContent='Nessuna schermata acquisita.';screenBox.append(screenMeta);
    const screenImage=el('img',{alt:'Anteprima dello schermo del PC associato',hidden:true});screenImage.style.width='100%';screenImage.style.maxHeight='520px';screenImage.style.objectFit='contain';screenImage.style.background='#050505';screenImage.style.border='1px solid var(--fog-amber,#c28a42)';screenBox.append(screenImage);
    const manualBox=box(body,'05 / MODALITÀ MANUALE · UN SINGOLO PASSAGGIO');
    const manualActions=el('div',{class:'prime-workspace-actions'});
    const startManualButton=button('AVVIA SESSIONE MANUALE',async()=>{if(state.accountRole!=='owner')throw new Error('FOG COMPUTER PILOT è riservato al proprietario principale.');if(!window.JarvisDesktopAgent?.isPaired?.())throw new Error('Prima collega il companion Windows con il PIN nella sezione Strumenti.');const result=await window.JarvisDesktopAgent.computerStart();missionStatus.textContent='SESSIONE MANUALE ATTIVA · '+String(result.message||'');await refresh();},'subbtn');
    const captureButton=button('CATTURA SCHERMO',async()=>{await captureScreen();},'subbtn');
    manualActions.append(startManualButton,captureButton);manualBox.append(manualActions);
    const manualConsentWrap=el('label',{class:'prime-tool-note'});const manualConsent=el('input',{type:'checkbox'});manualConsent.style.marginRight='8px';manualConsentWrap.append(manualConsent,document.createTextNode('AUTORIZZO L’INVIO DI QUESTO SINGOLO SNAPSHOT AL MODELLO AI HORDE.'));manualBox.append(manualConsentWrap);
    const manualStatus=el('p',{class:'prime-tool-note'});manualStatus.textContent='Modalità manuale: verifica ogni proposta.';manualBox.append(manualStatus);
    const manualProposal=el('div',{class:'prime-tool-note'});manualProposal.textContent='Nessuna proposta.';manualBox.append(manualProposal);
    const analyzeManualButton=button('ANALIZZA E PROPONI',async()=>{if(!screenDataUrl)throw new Error('Acquisisci prima uno screenshot.');if(!manualConsent.checked)throw new Error('Autorizza l’invio di questo singolo snapshot.');if(!task.value.trim())throw new Error('Descrivi prima l’obiettivo.');if(!modelSelect.value)throw new Error('Seleziona un modello vision.');manualConsent.checked=false;analyzeManualButton.disabled=true;try{const jpeg=await imageToJpeg(screenDataUrl);const result=await window.JarvisComputerVision.analyze(jpeg,task.value.trim(),modelSelect.value,{mode:'desktop',targetApp:targetSelect.value});const parsed=parseVision(result.content);const action=parsed?.action||{};manualProposal.textContent='RISCHIO: '+String(parsed?.risk||'non dichiarato')+' · '+String(parsed?.observation||'')+'\nPROSSIMO PASSO: '+String(parsed?.nextStep||'')+'\nAZIONE: '+JSON.stringify(action);if(parsed?.risk==='low'&&parsed?.requiresConfirmation===false&&['click','type_text','scroll','press_key'].includes(action.type)){const yes=confirm('Eseguire questa singola azione?\n'+JSON.stringify(action));if(yes){const detail=action.type==='click'?{x:Number(action.x),y:Number(action.y)}:action.type==='type_text'?{text:String(action.text||'')}:action.type==='scroll'?{delta:Number(action.delta)}:{key:String(action.key||'')};await window.JarvisDesktopAgent.computerAction(action.type,detail);await captureScreen();}}manualStatus.textContent='Analisi completata. Modalità manuale: nessuna azione è stata eseguita senza conferma.';}finally{analyzeManualButton.disabled=false;}},'subbtn');manualBox.append(analyzeManualButton);

    let screenDataUrl='';let autopilotActive=false;let stopRequested=false;let autopilotDeadline=0;let autopilotSteps=0;let stopPromise=null;
    function parseVision(content){try{return JSON.parse(String(content||''));}catch{const found=String(content||'').match(/\{[\s\S]*\}/);if(found){try{return JSON.parse(found[0]);}catch{}}return null;}}
    async function imageToJpeg(dataUrl){const blob=await fetch(dataUrl).then(response=>response.blob());const bitmap=await createImageBitmap(blob);try{const scale=Math.min(1,1024/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const context=canvas.getContext('2d',{alpha:false});if(!context)throw new Error('Canvas per snapshot non disponibile.');context.drawImage(bitmap,0,0,canvas.width,canvas.height);const jpeg=canvas.toDataURL('image/jpeg',0.62);if(jpeg.length>680000)throw new Error('Screenshot troppo grande per il servizio vision.');return jpeg;}finally{bitmap.close?.();}}
    async function captureScreen(){const agent=window.JarvisDesktopAgent;if(!agent?.computerCapture)throw new Error('Aggiorna il companion Windows.');const shot=await agent.computerCapture();if(!shot?.dataUrl||!String(shot.dataUrl).startsWith('data:image/bmp;base64,'))throw new Error('Il companion non ha restituito uno screenshot valido.');screenDataUrl=shot.dataUrl;screenImage.src=shot.dataUrl;screenImage.hidden=false;screenMeta.textContent='SNAPSHOT · '+shot.width+' × '+shot.height+' px · '+new Date(shot.capturedAt||Date.now()).toLocaleTimeString()+' · NON SALVATO SU DISCO';return shot;}
    function logMission(message){const row=el('article',{class:'prime-workspace-item'});row.append(el('p',{},new Date().toLocaleTimeString()+' · '+String(message).slice(0,500)));missionLog.prepend(row);while(missionLog.children.length>8)missionLog.lastChild.remove();}
    function delay(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
    async function stopAutopilot(reason='STOP richiesto'){
      if(stopPromise)return stopPromise;
      stopRequested=true;autopilotActive=false;startAutoButton.disabled=false;stopAutoButton.disabled=true;sessionConsent.disabled=false;
      stopPromise=(async()=>{try{await window.JarvisDesktopAgent?.computerAutopilotStop?.();}catch(error){logMission('STOP locale richiesto; verifica companion: '+String(error.message||error));}missionStatus.textContent='MISSIONE FERMATA · '+reason;logMission('STOP · '+reason);await refresh();})();
      try{return await stopPromise;}finally{stopPromise=null;}
    }
    async function runAutopilot(){
      const goal=task.value.trim();const mode=modeSelect.value;const targetApp=targetSelect.value;const model=String(modelSelect.value||'');
      try{
        while(autopilotActive&&!stopRequested&&Date.now()<autopilotDeadline&&autopilotSteps<2400){
          missionStatus.textContent=(mode==='game_observer'?'GAME TRACKER ATTIVO · SOLA OSSERVAZIONE · ':'MISSIONE ATTIVA · ')+Math.max(0,Math.ceil((autopilotDeadline-Date.now())/1000))+'s'+(mode==='game_observer'?' · ANALISI '+autopilotSteps:' · INPUT '+autopilotSteps);
          const shot=await captureScreen();if(!autopilotActive||stopRequested)break;
          const jpeg=await imageToJpeg(shot.dataUrl);const result=await window.JarvisComputerVision.analyze(jpeg,goal,model,{mode,targetApp});if(!autopilotActive||stopRequested)break;
          const parsed=parseVision(result.content);if(!parsed||typeof parsed!=='object')throw new Error('Il modello vision non ha restituito JSON valido. Missione fermata.');
          const action=parsed.action&&typeof parsed.action==='object'?parsed.action:{};
          if(['game','game_observer'].includes(mode))updateGameObjective(parsed.objective,parsed.observation,parsed.nextStep);
          if(parsed.risk!=='low'||parsed.requiresConfirmation!==false||['ask_user','done'].includes(String(action.type||''))){logMission('PAUSA DI SICUREZZA · '+String(parsed.nextStep||action.reason||'Il modello richiede un intervento manuale.'));missionStatus.textContent='MISSIONE IN PAUSA · SERVE IL TUO INTERVENTO';break;}
          let actionType=String(action.type||'');let details={};
          if(mode==='game_observer'){
            if(actionType!=='observe')throw new Error('Il Game Objective Tracker accetta soltanto osservazione senza input.');
            autopilotSteps++;logMission(String(parsed.nextStep||action.reason||'Obiettivi e HUD aggiornati; nessun input inviato al gioco.'));
            missionStatus.textContent='GAME TRACKER ATTIVO · SOLA OSSERVAZIONE · '+Math.max(0,Math.ceil((autopilotDeadline-Date.now())/1000))+'s';
            await delay(10000);continue;
          }
          if(mode==='game'){
            if(actionType!=='game_input')throw new Error('Il modello non ha fornito un input gioco valido. Missione fermata.');
            details={keys:Array.isArray(action.keys)?action.keys.slice(0,4):[],durationMs:Number(action.durationMs)||350,mouseDx:Number(action.mouseDx)||0,mouseDy:Number(action.mouseDy)||0,click:String(action.click||'none')};
          }else{
            if(!['click','type_text','scroll','press_key'].includes(actionType))throw new Error('Il modello non ha fornito un’azione desktop consentita. Missione fermata.');
            details=actionType==='click'?{x:Number(action.x),y:Number(action.y)}:actionType==='type_text'?{text:String(action.text||'')}:actionType==='scroll'?{delta:Number(action.delta)}:{key:String(action.key||'')};
          }
          if(!autopilotActive||stopRequested)break;
          const executed=await window.JarvisDesktopAgent.computerAutopilotAction(actionType,details);autopilotSteps++;
          logMission(String(parsed.nextStep||action.reason||executed.message||actionType));
          await delay(mode==='game'?280:450);
        }
        if(autopilotActive&&!stopRequested){const reason=Date.now()>=autopilotDeadline?'LIMITE DI TEMPO RAGGIUNTO':autopilotSteps>=2400?'LIMITE INPUT RAGGIUNTO':'ATTIVITÀ COMPLETATA / IN PAUSA';await stopAutopilot(reason);}
      }catch(error){logMission('ERRORE · '+String(error.message||error));if(autopilotActive)await stopAutopilot('Errore o azione non disponibile');}
    }
    async function startAutopilot(){
      if(state.accountRole!=='owner')throw new Error('FOG COMPUTER PILOT è riservato al proprietario principale.');
      if(!window.JarvisDesktopAgent?.isPaired?.())throw new Error('Prima collega il companion Windows con il PIN nella sezione Strumenti.');
      const goal=task.value.trim();if(goal.length<5)throw new Error('Descrivi un obiettivo concreto.');
      const model=String(modelSelect.value||'');if(!model)throw new Error('Seleziona prima un modello vision.');
      if(!sessionConsent.checked)throw new Error('Seleziona l’autorizzazione unica della missione: gli snapshot verranno inviati al provider vision per tutta la durata scelta.');
      const mode=modeSelect.value;const targetApp=targetSelect.value;const durationSeconds=Math.min(3600,Math.max(60,Number(durationSelect.value)||600));
      if(mode==='game'&&targetApp!=='minecraft')throw new Error('La modalità Game Autopilot con input è limitata a Minecraft single-player.');
      if(mode==='game_observer'&&targetApp!=='active_game')throw new Error('Il Game Objective Tracker richiede la finestra di gioco attiva in sola osservazione.');
      startAutoButton.disabled=true;stopAutoButton.disabled=false;sessionConsent.disabled=true;stopRequested=false;autopilotSteps=0;missionLog.replaceChildren();objectiveHistory.replaceChildren();updateGameObjective(null,'In attesa della prima schermata.','');missionStatus.textContent='PREPARAZIONE MISSIONE…';
      let serverMissionStarted=false;
      try{
        // Il companion verifica prima la sessione OWNER e crea il timer server-side.
        // Soltanto dopo apre l'app selezionata: un profilo non autorizzato non può
        // provocare neppure l'avvio di un'applicazione attraverso il flusso Autopilot.
        const started=await window.JarvisDesktopAgent.computerAutopilotStart({mode,targetApp,durationSeconds,taskConsent:true});
        serverMissionStarted=true;autopilotActive=true;autopilotDeadline=Date.now()+durationSeconds*1000;
        if(started.appMessage)logMission(started.appMessage);
        if(started.emergencyHotkeyAvailable===false)logMission('AVVISO · Hotkey globale CTRL+ALT+F12 non registrata; usa STOP nel pannello o comando vocale mentre JARVIS ascolta.');
        if(targetApp==='minecraft')await delay(3500);else if(!['desktop','active_game'].includes(targetApp))await delay(900);
        if(!autopilotActive||stopRequested)throw new Error('Missione fermata durante l’avvio dell’applicazione.');
        missionStatus.textContent='AUTOPILOT ATTIVO · '+mode.toUpperCase()+' · '+Math.round(durationSeconds/60)+' MINUTI';logMission(started.message||'Missione avviata.');
        void runAutopilot();
      }catch(error){
        if(serverMissionStarted){try{await window.JarvisDesktopAgent.computerAutopilotStop();}catch{}}
        autopilotActive=false;stopRequested=true;startAutoButton.disabled=false;stopAutoButton.disabled=true;sessionConsent.disabled=false;missionStatus.textContent='AVVIO NON RIUSCITO · '+String(error.message||error);throw error;
      }
    }
    window.JarvisComputerPilot={active:()=>autopilotActive,stop:async(reason)=>{if(!autopilotActive){try{await window.JarvisDesktopAgent?.computerAutopilotStop?.();}catch{}return true;}await stopAutopilot(reason||'Comando vocale JARVIS');return true;}};
    const stopNote=box(body,'06 / CONTROLLO E SICUREZZA');stopNote.append(el('p',{class:'prime-tool-note'},'Il Computer Pilot esegue automaticamente i passaggi a basso rischio della missione, senza conferme per ogni input. Non esegue shell, PowerShell, script arbitrari, installazioni, acquisti, invii email/messaggi, eliminazioni, sovrascritture o modifiche agli account. Se una schermata richiede credenziali, una scelta sensibile o un’azione non consentita, si mette in pausa. Minecraft usa soltanto input di gioco brevi e limitati; non compila sequenze macro.'));
    stopNote.append(el('p',{class:'prime-tool-note'},'STOP VOCALE: «Jarvis, fermati» quando il riconoscimento vocale è attivo. STOP GLOBALE WINDOWS: CTRL + ALT + F12, anche quando Minecraft è in primo piano e il browser non è attivo. Il timer è applicato dal companion e non supera 60 minuti. Ogni input gioco dura al massimo 1,5 secondi e rilascia sempre i tasti.'));
    const requirements=box(body,'07 / PREREQUISITI');requirements.append(el('p',{class:'prime-tool-note'},'1. Windows 10/11 con desktop sbloccato. 2. Avvia AVVIA-AGENTE-DESKTOP.bat sullo stesso PC. 3. Collega l’agente con PIN e autorizza Loopback. 4. Accedi con l’account proprietario Giovanni. 5. Configura AI Horde e carica un modello vision. 6. Scrivi l’obiettivo, scegli modalità e durata, seleziona il consenso unico della missione e premi AVVIA AUTOPILOT. Greg e gli account standard non possono controllare il PC.'));
    if(state.accountRole!=='owner')throw new Error('FOG COMPUTER PILOT è riservato all’account proprietario principale.');
    async function captureScreen(){const agent=window.JarvisDesktopAgent;if(!agent?.computerCapture)throw new Error('Aggiorna il companion Windows alla versione che supporta Computer Pilot.');const shot=await agent.computerCapture();if(!shot?.dataUrl||!String(shot.dataUrl).startsWith('data:image/bmp;base64,'))throw new Error('Screenshot locale non valido.');screenDataUrl=shot.dataUrl;screenImage.src=shot.dataUrl;screenImage.hidden=false;screenMeta.textContent='SNAPSHOT · '+shot.width+' × '+shot.height+' px · '+new Date(shot.capturedAt||Date.now()).toLocaleTimeString()+' · NON SALVATO SU DISCO';return shot;}
    // Do not probe 127.0.0.1 on render: Chrome's first Loopback permission request must be user-initiated.
  }

  async function renderFogVision(body){
    const hero=box(body,'FOG VISION · VISUAL INTELLIGENCE');hero.append(el('p',{class:'prime-tool-note'},'Punto di accesso agli strumenti visuali già presenti: camera del laboratorio, camera remota del telefono, scansione documenti, QR, immagini e FOG XRAY. Il flusso video remoto richiede una sessione telefono attiva e i permessi della fotocamera.'));
    const status=box(body,'STATO SESSIONE VISIVA');const statusText=el('p',{class:'prime-tool-note'},'Stato camera non ancora verificato.');status.append(statusText);
    const actions=box(body,'STRUMENTI VISUALI');foglabActionGrid(actions,[
      {label:'CAMERA / REMOTE LAB PHONE',primary:true,run:()=>{window.aetherCloseFogLab?.();const target=$('cameraBtn');if(!target)throw new Error('Comando fotocamera non disponibile in questa pagina.');target.click();setTimeout(()=>$('remotePhonePanel')?.scrollIntoView({behavior:'smooth',block:'center'}),300);}},
      {label:'FOG XRAY · ESPLOSO 3D AI',run:()=>open('foglab-xray',{surface:'foglab'})},
      {label:'SCANNER DOCUMENTI',run:()=>open('scanner',{surface:'foglab'})},
      {label:'QR / BARCODE',run:()=>open('qr-lab',{surface:'foglab'})},
      {label:'IMAGE LAB',run:()=>open('image-lab',{surface:'foglab'})},
      {label:'PDF LAB',run:()=>open('pdf-lab',{surface:'foglab'})}
    ]);
    try{const permissions=await navigator.permissions?.query?.({name:'camera'});statusText.textContent='PERMESSO CAMERA · '+(permissions?.state||'DA VERIFICARE').toUpperCase()+'. La fotocamera parte soltanto dopo un comando esplicito.';}catch{statusText.textContent='PERMESSO CAMERA · NON ESPOSTO DAL BROWSER. La richiesta verrà mostrata quando avvii la fotocamera.';}
    const archive=box(body,'EVENTI VISIVI ARCHIVIATI');const listBox=el('div',{class:'prime-workspace-list'});archive.append(listBox);
    try{const items=(await list('knowledge')).filter(item=>['video-event','exploded'].includes(item.meta?.labType)).slice(0,20);if(!items.length)listBox.append(el('p',{class:'prime-tool-note'},'Nessun evento video o XRAY archiviato.'));for(const item of items){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},item.title.replace(/^\[FOG LAB\]\s*/,'')),el('p',{},String(item.content||'').slice(0,220)));listBox.append(row);}}
    catch(error){listBox.append(el('p',{class:'prime-tool-note'},'Archivio non raggiungibile: '+String(error.message||error)));}
  }
  async function renderFogRobotics(body){
    const hero=box(body,'FOG ROBOTICS · EMBEDDED & DEVICES');hero.append(el('p',{class:'prime-tool-note'},'Gestione coordinata dei progetti embedded e delle schede. Le connessioni fisiche vengono mostrate come operative soltanto quando il browser o l’agente locale le confermano.'));
    const boardGrid=box(body,'BOARD MANAGER · TARGET SUPPORTATI');const boards=el('div',{class:'prime-workspace-grid foglab-stats'});boardGrid.append(boards);
    for(const [label,detail] of [['ESP32-S3 / T-EMBED','Wi-Fi · BLE · USB · GPIO 3,3 V'],['ARDUINO UNO / MEGA','Sketch .ino · C/C++'],['RP2040 / PICO','MicroPython / C++'],['MAKEBLOCK mCORE','mBot · firmware Arduino']]){const card=el('article',{class:'prime-workspace-item'});card.append(el('b',{},label),el('p',{},detail));boards.append(card);}
    const actions=box(body,'STRUMENTI DI SVILUPPO');foglabActionGrid(actions,[
      {label:'FOG MICRO LAB · IDE',primary:true,run:()=>open('fog-micro-lab',{surface:'foglab'})},
      {label:'ESP32-S3 CONTROL CENTER',run:()=>{window.aetherCloseFogLab?.();const target=$('esp32Btn');if(!target)throw new Error('Pannello ESP32 non disponibile in questa pagina.');target.click();}},
      {label:'FOG CIRCUITS / SCHEMATIC',run:()=>open('circuits',{surface:'foglab'})},
      {label:'FOG CAD LAB',run:()=>open('cad-lab',{surface:'foglab'})},
      {label:'SERIAL / BUILD PREFLIGHT',run:()=>open('fog-micro-lab',{surface:'foglab'})},
      {label:'3D / MODEL VIEWER',run:()=>{window.aetherCloseFogLab?.();if(typeof window.aetherOpenPrimeModule!=='function')throw new Error('Visualizzatore 3D non disponibile in questa build.');return window.aetherOpenPrimeModule('three-d');}}
    ]);
    const caveat=box(body,'STATO E PREREQUISITI');caveat.append(el('p',{class:'prime-tool-note'},'FOG MICRO LAB salva ed esegue controlli statici sui sorgenti. La compilazione Arduino CLI / ESP-IDF e il flash firmware richiedono il toolchain installato e la scheda collegata. Il browser non può leggere una porta seriale senza un’azione esplicita e un permesso USB/Seriale.'));
  }
  async function renderFogAutomation(body){
    const hero=box(body,'FOG AUTOMATION · WORKFLOW CONTROL');hero.append(el('p',{class:'prime-tool-note'},'Crea frasi vocali che attivano azioni già autorizzate. Le azioni disponibili sono limitate ai moduli che Aether può realmente aprire o controllare; non vengono eseguiti comandi arbitrari del sistema operativo.'));
    await renderAutomation(body);
  }
  async function fetchResearchSources(queryText){
    const response=await fetch('/api/research',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query:String(queryText||'').slice(0,320),limit:5})});
    const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok||!Array.isArray(data.results)||!data.results.length)throw new Error(data.error||data.message||'Nessuna fonte web utilizzabile.');
    return data.results.slice(0,5).map((item,index)=>({index:index+1,title:String(item.title||'Fonte '+(index+1)).slice(0,180),url:String(item.url||''),snippet:String(item.snippet||'').slice(0,420)}));
  }
  async function runResearchSpecial(queryText,mode,resultsBox,analysisBox,extra={}){
    const query=String(queryText||'').trim();if(query.length<3)throw new Error('Inserisci un argomento di almeno tre caratteri.');
    resultsBox.replaceChildren(el('p',{class:'prime-tool-note'},'RICERCA FONTI IN CORSO…'));
    const searchQuery=mode==='fact-check'?'verifica fonti e fact check: '+query:mode==='trend'?'tendenze recenti e sviluppi: '+query:mode==='compare'?'confronto tecnico tra: '+query:query;
    const sources=await fetchResearchSources(searchQuery);resultsBox.replaceChildren();
    for(const source of sources){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},'['+source.index+'] '+source.title),el('p',{},source.snippet));try{const url=new URL(source.url);if(['https:','http:'].includes(url.protocol))row.append(el('a',{href:url.href,target:'_blank',rel:'noopener noreferrer'},'APRI FONTE'));}catch{}resultsBox.append(row);}
    const modeInstruction={
      'web-scan':'Organizza una scansione delle fonti: riassunto di ogni pagina in base agli estratti disponibili, temi ricorrenti e link. Non fingere di aver aperto il testo integrale se è disponibile solo lo snippet.',
      'fact-check':'Verifica la seguente affermazione. Restituisci: affermazione precisa, evidenze a favore, evidenze contrarie, esito (supportata / contraddetta / non determinabile), limiti degli estratti. Non chiamare falso ciò che è soltanto non verificato.',
      'trend':'Analizza gli sviluppi e le tendenze supportati dalle fonti. Non dedurre un trend temporale da risultati senza date: dichiara quando la data non è disponibile e separa segnale, ipotesi e incertezza.',
      'compare':'Confronta i due elementi solo sulle caratteristiche effettivamente presenti nelle fonti. Usa una tabella testuale di punti comparabili, lacune e differenze non verificabili; non inventare parametri.',
      'link-map':'Individua relazioni tematiche e domini comuni tra le fonti. Distingui la semplice somiglianza lessicale da un collegamento verificato; non dedurre rapporti personali o societari non esplicitamente documentati.'
    }[mode]||'Analizza le fonti in modo documentato.';
    analysisBox.replaceChildren(el('p',{class:'prime-tool-note'},'ANALISI AI IN CORSO…'));
    let synthesis='',provider='';
    try{const ai=await requestWorkspaceAI('Sei FOG RESEARCH di FogLabs, assistente specialistico di Aether. Rispondi in italiano, con titoli brevi e conclusioni caute. '+modeInstruction+' Cita le fonti con [1], [2]. Distingui fatti, inferenze e informazioni mancanti. Non inventare URL, date, entità o citazioni.', 'QUERY: '+query+'\nFONTI:\n'+sources.map(source=>'['+source.index+'] '+source.title+'\nURL: '+source.url+'\nEstratto: '+source.snippet).join('\n\n'),850);synthesis=ai.content;provider=ai.provider;}
    catch(error){synthesis='Sintesi AI non disponibile: '+String(error.message||error)+'\nLe fonti restano consultabili sopra.';}
    analysisBox.replaceChildren(el('pre',{class:'prime-tool-note fog-research-synthesis'},synthesis));
    state.lastResearchReport={query,kind:mode,sources,synthesis,provider,createdAt:new Date().toISOString()};
    return state.lastResearchReport;
  }
  async function renderFogResearchSpecial(body,mode){
    const labels={'web-scan':'FOG WEB SCAN','fact-check':'FOG FACT CHECK','trend':'FOG TREND','compare':'FOG COMPARE'};
    const hero=box(body,labels[mode]||'FOG RESEARCH');hero.append(el('p',{class:'prime-tool-note'},mode==='fact-check'?'Confronta un’affermazione con le fonti disponibili. “Non determinabile” non significa falso.':mode==='trend'?'Esplora sviluppi e tendenze, tenendo conto delle date effettivamente presenti nelle fonti.':mode==='compare'?'Inserisci due elementi separati da “con” per confrontarli con dati documentati.':'Cerca pagine web, raccogli link e sintetizza gli estratti recuperati.'));
    const form=box(body,'01 / RICHIESTA');const placeholder=mode==='fact-check'?'Es. “ESP32-S3 supporta Wi-Fi 6”':mode==='compare'?'Es. ESP32-S3 con RP2040':mode==='trend'?'Es. tendenze microcontrollori 2026':'Es. datasheet ESP32-S3';
    const query=addField(form,mode==='fact-check'?'AFFERMAZIONE DA VERIFICARE':mode==='compare'?'ELEMENTO A CON ELEMENTO B':'ARGOMENTO',nodeArea(placeholder,state.pendingResearchQuery||''));
    const pending=state.pendingResearchQuery;state.pendingResearchQuery='';
    const resultsBox=box(body,'02 / FONTI E LINK');const resultList=el('div',{class:'prime-workspace-list'});resultsBox.append(resultList);
    const analysis=box(body,'03 / REPORT E BRAINSTORM');const output=el('div',{class:'prime-workspace-list'});analysis.append(output);
    const run=async()=>{const text=query.value.trim();if(mode==='compare'&&!/\bcon\b|\bvs\.?\b|\bversus\b/i.test(text))throw new Error('Per il confronto inserisci due elementi separati da “con” o “vs”.');return runResearchSpecial(text,mode,resultList,output);};
    form.append(button('ESEGUI ANALISI',run,'subbtn primary'));
    const saveBox=box(body,'04 / ARCHIVIO');saveBox.append(button('SALVA RAPPORTO IN FOG KNOWLEDGE',async()=>{const report=state.lastResearchReport;if(!report||report.kind!==mode)throw new Error('Esegui prima questa analisi.');await save({id:'fog-research-'+(crypto.randomUUID?.()||Date.now()),kind:'knowledge',title:'[FOG RESEARCH] '+labels[mode]+' · '+report.query,content:JSON.stringify(report,null,2),meta:{module:'fog-research',researchKind:mode,sourceCount:report.sources.length,provider:report.provider}});notice('Rapporto salvato in FOG KNOWLEDGE.');}));
    if(pending){query.value=pending;await run();}
  }
  async function renderFogLinkMap(body){
    const hero=box(body,'FOG LINK MAP · SOURCE RELATIONSHIPS');hero.append(el('p',{class:'prime-tool-note'},'Visualizza collegamenti tematici tra fonti raccolte. I collegamenti sono euristiche basate su dominio e parole condivise, non prova di una relazione reale tra soggetti.'));
    const graph=box(body,'MAPPA FONTI');const listBox=el('div',{class:'prime-workspace-list'});graph.append(listBox);
    let report=state.lastResearchReport;
    if(!report){try{const saved=(await list('knowledge')).filter(item=>item.meta?.module==='fog-research').sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));if(saved.length){const parsed=JSON.parse(saved[0].content||'{}');if(Array.isArray(parsed.sources))report=parsed;}}catch{}}
    if(!report?.sources?.length){listBox.append(el('p',{class:'prime-tool-note'},'Non ci sono fonti recenti. Esegui prima FOG RESEARCH o FOG WEB SCAN.'));return;}
    const sources=report.sources.slice(0,5).map((source,index)=>({...source,index:index+1,host:(()=>{try{return new URL(source.url).hostname.replace(/^www\./,'');}catch{return 'dominio sconosciuto';}})(),terms:new Set((String(source.title||'')+' '+String(source.snippet||'')).toLocaleLowerCase('it-IT').split(/[^a-z0-9à-ÿ]+/).filter(word=>word.length>4))}));
    for(const source of sources){const links=sources.filter(other=>other.index!==source.index&&(other.host===source.host||[...source.terms].filter(term=>other.terms.has(term)).length>=2));const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},'NODO '+source.index+' · '+source.title),el('p',{},source.host+' · '+source.url),el('p',{},links.length?'Collegamenti euristici: '+links.map(item=>'['+item.index+'] '+item.title).join('; '):'Nessun collegamento euristico rilevato.'));try{const url=new URL(source.url);row.append(el('a',{href:url.href,target:'_blank',rel:'noopener noreferrer'},'APRI FONTE'));}catch{}listBox.append(row);}
  }
  async function renderFogDocumentAI(body){
    const intro=box(body,'FOG DOCUMENT AI · LOCAL DOCUMENT ANALYSIS');intro.append(el('p',{class:'prime-tool-note'},'Il file viene letto nel browser e il solo testo estratto viene inviato al provider AI configurato per l’analisi. Non caricare password, documenti identificativi o dati personali non necessari. PDF fino a 8 MB e 25 pagine; TXT, MD, CSV, JSON, HTML e YAML fino a 200 KB.'));
    const form=box(body,'01 / IMPORTA DOCUMENTO');const input=addField(form,'FILE LOCALE',el('input',{type:'file',accept:'.pdf,.txt,.md,.csv,.json,.html,.xml,.yaml,.yml,text/plain,application/pdf,application/json',class:'prime-workspace-input'}));const title=addField(form,'TITOLO',nodeInput('Nome documento'));const task=addField(form,'COSA DEVO ESTRARRE?',nodeArea('Riassunto, punti chiave, requisiti, tabelle, problemi, elenco componenti…'));
    const output=box(body,'02 / ANALISI');const outputText=el('pre',{class:'prime-tool-note fog-research-synthesis'},'Seleziona un documento e avvia l’analisi.');output.append(outputText);let extracted='';
    input.addEventListener('change',()=>{const file=input.files?.[0];if(file&&!title.value.trim())title.value=file.name;});
    async function extractFile(file){const name=file.name.toLowerCase();if(name.endsWith('.pdf')){if(file.size>8*1024*1024)throw new Error('PDF oltre 8 MB.');const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;if(doc.numPages>25)throw new Error('PDF oltre 25 pagine: suddividilo prima di importarlo.');let text='';for(let pageNo=1;pageNo<=doc.numPages;pageNo++){const page=await doc.getPage(pageNo);const content=await page.getTextContent();text+='\n\n[PAGINA '+pageNo+']\n'+content.items.map(item=>item.str||'').join(' ');if(text.length>50000)break;}return text.slice(0,50000);}if(file.size>200000)throw new Error('Documento testuale oltre 200 KB.');return (await file.text()).slice(0,50000);}
    form.append(button('ESTRAI E ANALIZZA CON AI',async()=>{const file=input.files?.[0];if(!file)throw new Error('Seleziona prima un file.');outputText.textContent='ESTRAZIONE DOCUMENTO…';extracted=await extractFile(file);if(extracted.trim().length<20)throw new Error('Non è stato possibile estrarre testo. Il PDF potrebbe essere una scansione senza livello testuale: usa FOG SCAN/OCR.');outputText.textContent='ANALISI AI IN CORSO…';const result=await requestWorkspaceAI('Sei FOG DOCUMENT AI. Analizza il testo fornito in italiano. Segnala contenuti, requisiti, valori, entità e contraddizioni. Cita le pagine/righe se incluse. Non inventare testo assente e dichiara che l’estrazione può essere incompleta.','DOCUMENTO: '+(title.value.trim()||file.name)+'\nRICHIESTA: '+(task.value.trim()||'Riassumi e identifica i punti chiave.')+'\nTESTO ESTRATTO:\n'+extracted,1100);outputText.textContent=result.content;state.lastDocumentAnalysis={title:title.value.trim()||file.name,request:task.value.trim(),analysis:result.content,provider:result.provider,createdAt:new Date().toISOString()};notice('Documento analizzato con '+result.provider+'.');}));
    const archive=box(body,'03 / SALVA');archive.append(button('SALVA NEL FOG KNOWLEDGE',async()=>{const report=state.lastDocumentAnalysis;if(!report)throw new Error('Prima analizza un documento.');await save({id:'fog-doc-'+(crypto.randomUUID?.()||Date.now()),kind:'knowledge',title:'[FOG DOCUMENT AI] '+report.title,content:JSON.stringify(report,null,2),meta:{module:'fog-document-ai',provider:report.provider}});notice('Analisi documento archiviata.');}));
  }
  async function renderFogKnowledge(body){
    const hero=box(body,'FOG KNOWLEDGE INTELLIGENCE · PRIVATE KNOWLEDGE GRAPH');
    hero.append(el('p',{class:'prime-tool-note'},'Biblioteca privata dei contenuti JARVIS e FogLabs. Ricerca e collegamenti sono testuali/lessicali: non vengono presentati come comprensione semantica o relazioni verificate. I dati restano nel workspace proprietario.'));
    const create=box(body,'01 / ACQUISISCI CONOSCENZA');
    const title=addField(create,'TITOLO',nodeInput('Titolo della nota o del progetto'));
    const tags=addField(create,'TAG (SEPARATI DA VIRGOLA)',nodeInput('es. ESP32, firmware, ricerca'));
    const project=addField(create,'PROGETTO COLLEGATO (FACOLTATIVO)',nodeInput('es. FogLabs OS'));
    const content=addField(create,'CONTENUTO',nodeArea('Incolla note, requisiti, misurazioni o decisioni…'));
    create.append(button('ARCHIVIA NELLA KNOWLEDGE BASE',async()=>{
      const name=title.value.trim(),text=content.value.trim();
      if(name.length<2||text.length<3)throw new Error('Inserisci un titolo e un contenuto.');
      const tagList=[...new Set(tags.value.split(',').map(value=>value.trim().toLocaleLowerCase('it-IT')).filter(Boolean))].slice(0,12);
      await save({id:'fog-knowledge-'+(crypto.randomUUID?.()||Date.now()),kind:'knowledge',title:name,content:text,meta:{module:'fog-knowledge',source:'manual-entry',tags:tagList,project:project.value.trim().slice(0,120)}});
      title.value='';tags.value='';project.value='';content.value='';notice('Elemento archiviato nella knowledge base privata.');await refresh();
    },'subbtn primary'));

    const search=box(body,'02 / RICERCA E FILTRI');
    const query=addField(search,'CERCA NEL CONTENUTO',nodeInput('Parole, frasi, progetto o tag…'));
    const filter=el('select',{class:'prime-workspace-input'});
    for(const [value,label] of [['all','TUTTE LE CATEGORIE'],['fog-research','FOG RESEARCH'],['fog-document-ai','DOCUMENT AI'],['fog-micro-lab','MICRO LAB / FIRMWARE'],['fog-workflow-studio','WORKFLOW'],['fog-intelligence-briefing','BRIEFING'],['manual-entry','NOTE MANUALI']])filter.append(el('option',{value},label));
    addField(search,'TIPO CONTENUTO',filter);
    const results=el('div',{class:'prime-workspace-list'});search.append(results);
    let lastItems=[];
    const tokenize=item=>new Set((String(item.title||'')+' '+String(item.meta?.project||'')+' '+(item.meta?.tags||[]).join(' ')+' '+String(item.meta?.module||'')).toLocaleLowerCase('it-IT').split(/[^a-z0-9à-ÿ]+/).filter(word=>word.length>3));
    async function refresh(){
      const q=query.value.trim().toLocaleLowerCase('it-IT');
      const all=await list('knowledge');
      lastItems=all.filter(item=>item.kind==='knowledge'&&!item.meta?.sensitive);
      let visible=lastItems.filter(item=>{
        const haystack=(String(item.title||'')+' '+String(item.content||'')+' '+JSON.stringify(item.meta||{})).toLocaleLowerCase('it-IT');
        const module=String(item.meta?.module||item.meta?.provider||'');
        const category=filter.value;
        const categoryOk=category==='all'||(category==='manual-entry'?item.meta?.source==='manual-entry':module===category|| (category==='fog-document-ai'&&module==='fog-document-ai'));
        return categoryOk&&(!q||haystack.includes(q));
      }).slice(0,80);
      results.replaceChildren();
      if(!visible.length){results.append(el('p',{class:'prime-tool-note'},'Nessun elemento corrisponde ai filtri.'));return;}
      for(const item of visible){
        const row=el('article',{class:'prime-workspace-item'});
        const tagList=Array.isArray(item.meta?.tags)?item.meta.tags:[];
        const module=String(item.meta?.module||item.meta?.provider||item.meta?.source||'ARCHIVIO');
        row.append(el('b',{},item.title),el('p',{},module.toUpperCase()+' · '+(item.updatedAt?new Date(item.updatedAt).toLocaleString('it-IT'):'data non disponibile')));
        if(tagList.length)row.append(el('p',{},'TAG · '+tagList.join(' · ')));
        if(item.meta?.project)row.append(el('p',{},'PROGETTO · '+String(item.meta.project)));
        const detail=el('pre',{class:'prime-tool-output'},String(item.content||'').slice(0,30000));detail.hidden=true;row.append(detail);
        const actions=el('div',{class:'prime-workspace-actions'});
        actions.append(button('APRI CONTENUTO',()=>{detail.hidden=!detail.hidden;}));
        actions.append(button('COLLEGAMENTI LESSICALI',()=>{
          const base=tokenize(item);const linked=lastItems.filter(other=>other.id!==item.id).map(other=>({item:other,score:[...base].filter(term=>tokenize(other).has(term)).length})).filter(entry=>entry.score>=2).sort((a,b)=>b.score-a.score).slice(0,4);
          const links=el('div',{class:'prime-tool-output'});links.textContent=linked.length?linked.map(entry=>entry.item.title+' · '+entry.score+' termini in comune').join('\n'):'Nessun collegamento lessicale significativo trovato.';row.append(links);
        }));
        const tagInput=nodeInput('Aggiungi tag…');actions.append(tagInput);
        actions.append(button('SALVA TAG',async()=>{const extra=tagInput.value.split(',').map(value=>value.trim().toLocaleLowerCase('it-IT')).filter(Boolean);if(!extra.length)throw new Error('Inserisci almeno un tag.');const merged=[...new Set([...tagList,...extra])].slice(0,20);await save({...item,meta:{...(item.meta||{}),tags:merged}});notice('Tag aggiornati.');await refresh();}));
        actions.append(button('ELIMINA',async()=>{if(!confirm('Eliminare “'+item.title+'” dalla biblioteca?'))return;await remove(item.id);await refresh();notice('Elemento eliminato.');}));
        row.append(actions);results.append(row);
      }
      notice(visible.length+' elementi mostrati · '+lastItems.length+' elementi caricati.');
    }
    filter.addEventListener('change',()=>void refresh().catch(error=>notice(error.message,true)));
    query.addEventListener('input',()=>{clearTimeout(query._fogTimer);query._fogTimer=setTimeout(()=>void refresh().catch(error=>notice(error.message,true)),180);});
    const actions=el('div',{class:'prime-workspace-actions'});
    actions.append(button('AGGIORNA BIBLIOTECA',refresh),button('ESPORTA RISULTATI JSON',()=>{const q=query.value.trim().toLocaleLowerCase('it-IT');const filtered=lastItems.filter(item=>!q||(item.title+' '+item.content+' '+JSON.stringify(item.meta||{})).toLocaleLowerCase('it-IT').includes(q));downloadText('fog-knowledge-library-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({format:'FOG-KNOWLEDGE-EXPORT',version:1,exportedAt:new Date().toISOString(),items:filtered},null,2),'application/json');notice(filtered.length+' elementi esportati.');}));
    search.append(actions);
    await refresh();
  }

  const WORKFLOW_MODULES = [
    {id:'fog-research',title:'FOG RESEARCH',detail:'Ricerca e raccolta fonti'},
    {id:'fog-fact-check',title:'FOG FACT CHECK',detail:'Verifica delle affermazioni'},
    {id:'fog-doc-ai',title:'FOG DOCUMENT AI',detail:'Analisi di documenti'},
    {id:'knowledge',title:'FOG KNOWLEDGE',detail:'Archiviazione e ricerca'},
    {id:'fog-hardware-command',title:'FOG HARDWARE COMMAND',detail:'Controllo connessione e log seriale'},
    {id:'fog-micro-lab',title:'FOG MICRO LAB',detail:'Sorgenti e pre-check firmware'},
    {id:'fog-robotics',title:'FOG ROBOTICS',detail:'Strumenti embedded e schede'},
    {id:'fog-core',title:'AETHER CORE',detail:'Diagnostica servizi e browser'},
    {id:'cad-lab',title:'FOG CAD LAB',detail:'Modellazione 3D'},
    {id:'circuits',title:'FOG CIRCUITS LAB',detail:'Calcoli e simulazioni circuitali'},
    {id:'fog-intelligence-briefing',title:'INTELLIGENCE BRIEFING',detail:'Rapporto di sistema'}
  ];
  const WORKFLOW_LOCAL_KEY='foglabs.workflow-studio.local.v1';
  function readWorkflowLocal(){try{const rows=JSON.parse(localStorage.getItem(WORKFLOW_LOCAL_KEY)||'[]');return Array.isArray(rows)?rows:[];}catch{return [];}}
  function writeWorkflowLocal(rows){try{localStorage.setItem(WORKFLOW_LOCAL_KEY,JSON.stringify(rows.slice(-40)));return true;}catch{return false;}}
  function parseWorkflowRecord(item){try{const value=JSON.parse(item.content||'{}');if(!value||!Array.isArray(value.steps))return null;return {...value,id:String(item.id||value.id),title:String(value.title||item.title||'Workflow'),updatedAt:item.updatedAt||value.updatedAt||'',storage:item.storage||'D1'};}catch{return null;}}
  async function renderFogWorkflowStudio(body){
    const hero=box(body,'FOG WORKFLOW STUDIO · SEQUENZE OPERATIVE');
    hero.append(el('p',{class:'prime-tool-note'},'Costruisci procedure riutilizzabili collegando moduli JARVIS realmente registrati. L’esecuzione apre i moduli uno alla volta; le operazioni interne vengono svolte e confermate da te. Non esegue shell, codice arbitrario o azioni esterne in autonomia.'));
    const form=box(body,'01 / PROGETTA WORKFLOW');
    const title=addField(form,'NOME WORKFLOW',nodeInput('Es. Verifica e pubblicazione FogLabs'));
    const goal=addField(form,'OBIETTIVO',nodeArea('Descrivi il risultato che vuoi ottenere…',state.pendingWorkflowGoal||''));state.pendingWorkflowGoal='';
    const moduleSelect=el('select',{class:'prime-workspace-input'});
    for(const item of WORKFLOW_MODULES)moduleSelect.append(el('option',{value:item.id},item.title+' · '+item.detail));
    addField(form,'MODULO PER IL PROSSIMO PASSAGGIO',moduleSelect);
    const stepTitle=addField(form,'DESCRIZIONE PASSAGGIO',nodeInput('Es. Controlla i risultati e annota i punti critici'));
    let current={id:'workflow-'+(crypto.randomUUID?.()||Date.now()),title:'',goal:'',steps:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'draft'};
    let stored=[];
    const listing=box(body,'02 / PASSAGGI DEL WORKFLOW');const stepList=el('div',{class:'prime-workspace-list'});listing.append(stepList);
    const controls=el('div',{class:'prime-workspace-actions'});listing.append(controls);
    const savedBox=box(body,'03 / WORKFLOW ARCHIVIATI');const savedSelect=el('select',{class:'prime-workspace-input'});savedBox.append(savedSelect);
    const savedList=el('div',{class:'prime-workspace-list'});savedBox.append(savedList);
    const stepMap=new Map(WORKFLOW_MODULES.map(item=>[item.id,item]));
    function recordFor(workflow){return {id:workflow.id,kind:'knowledge',title:'[FOG WORKFLOW] '+workflow.title,content:JSON.stringify(workflow),meta:{module:'fog-workflow-studio',recordType:'workflow',stepCount:workflow.steps.length}};}
    async function persist(){
      current.title=title.value.trim()||'Workflow senza titolo';current.goal=goal.value.trim();current.updatedAt=new Date().toISOString();
      const record=recordFor(current);
      try{await save(record);const local=readWorkflowLocal().filter(item=>item.id!==current.id);writeWorkflowLocal(local);current.storage='D1';notice('Workflow salvato nel workspace D1.');}
      catch(error){const local=readWorkflowLocal().filter(item=>item.id!==current.id);local.push({...record,storage:'LOCAL',updatedAt:current.updatedAt});if(!writeWorkflowLocal(local))throw error;current.storage='LOCAL';notice('D1 non disponibile: workflow salvato in questo browser.');}
      await refreshSaved();
    }
    async function loadAll(){
      let cloud=[];try{cloud=(await list('knowledge')).filter(item=>item.meta?.module==='fog-workflow-studio').map(parseWorkflowRecord).filter(Boolean);}catch{}
      const merged=new Map();for(const item of [...readWorkflowLocal().map(parseWorkflowRecord).filter(Boolean),...cloud])merged.set(item.id,item);
      stored=[...merged.values()].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));return stored;
    }
    async function refreshSaved(){
      await loadAll();savedSelect.replaceChildren(el('option',{value:''},'Seleziona un workflow salvato…'));
      for(const item of stored)savedSelect.append(el('option',{value:item.id},item.title+' · '+(item.steps?.length||0)+' passaggi · '+(item.storage||'D1')));
      savedList.replaceChildren();
      if(!stored.length)savedList.append(el('p',{class:'prime-tool-note'},'Nessun workflow archiviato.'));
      for(const item of stored.slice(0,12)){const row=el('article',{class:'prime-workspace-item'});row.append(el('b',{},item.title),el('p',{},(item.goal||'Nessun obiettivo')+'\n'+item.steps.length+' passaggi · '+(item.storage||'D1')));row.append(button('CARICA',()=>loadWorkflow(item.id)),button('ELIMINA',async()=>{if(!confirm('Eliminare il workflow “'+item.title+'”?'))return;try{await remove(item.id);}catch{}writeWorkflowLocal(readWorkflowLocal().filter(row=>row.id!==item.id));await refreshSaved();notice('Workflow eliminato.');}));savedList.append(row);}
    }
    function renderSteps(){
      stepList.replaceChildren();
      if(!current.steps.length){stepList.append(el('p',{class:'prime-tool-note'},'Nessun passaggio. Aggiungi un modulo o chiedi ad Aether una proposta di sequenza.'));}
      current.steps.forEach((step,index)=>{
        const module=stepMap.get(step.moduleId);const row=el('article',{class:'prime-workspace-item'});
        row.append(el('b',{},String(index+1).padStart(2,'0')+' · '+step.title),el('p',{},(module?.title||step.moduleId)+' · '+(step.status==='done'?'COMPLETATO':step.status==='active'?'IN CORSO':'IN ATTESA')));
        const actions=el('div',{class:'prime-workspace-actions'});
        actions.append(button('APRI MODULO',async()=>{
          const target=stepMap.get(step.moduleId);if(!target)throw new Error('Modulo non presente nella lista autorizzata.');
          step.status='active';await persist();const result=await open(target.id,{surface:'prime'});if(!result?.ok)throw new Error(result?.message||'Modulo non disponibile.');
          notice('Modulo aperto. Svolgi il passaggio, poi torna al Workflow Studio e segnalo completato.');
        }));
        actions.append(button('SEGNA COMPLETATO',async()=>{step.status='done';step.completedAt=new Date().toISOString();await persist();renderSteps();}));
        actions.append(button('RIMUOVI',async()=>{current.steps.splice(index,1);await persist();renderSteps();}));row.append(actions);stepList.append(row);
      });
      const done=current.steps.filter(step=>step.status==='done').length;
      const summary=el('p',{class:'prime-tool-note'},'AVANZAMENTO · '+done+'/'+current.steps.length+' COMPLETATI · '+(current.storage||'NON SALVATO'));
      stepList.append(summary);
    }
    function loadWorkflow(id){const item=stored.find(row=>row.id===id);if(!item)throw new Error('Workflow non trovato.');current=JSON.parse(JSON.stringify(item));title.value=current.title;goal.value=current.goal||'';renderSteps();notice('Workflow caricato: '+current.title);}
    savedSelect.addEventListener('change',()=>{if(savedSelect.value)loadWorkflow(savedSelect.value);});
    form.append(button('AGGIUNGI PASSAGGIO',()=>{
      if(current.steps.length>=20)throw new Error('Massimo 20 passaggi per workflow.');
      const module=stepMap.get(moduleSelect.value);if(!module)throw new Error('Modulo non consentito.');
      current.steps.push({id:'step-'+(crypto.randomUUID?.()||Date.now()),moduleId:module.id,title:stepTitle.value.trim()||module.detail,status:'pending'});stepTitle.value='';renderSteps();notice('Passaggio aggiunto. Salva il workflow per conservarlo.');
    }));
    async function suggestSteps(){
      const objective=goal.value.trim();if(objective.length<5)throw new Error('Descrivi prima l’obiettivo del workflow.');
      const menu=WORKFLOW_MODULES.map(item=>item.id+' — '+item.title+' — '+item.detail).join('\n');
      const ai=await requestWorkspaceAI('Sei il pianificatore dei workflow JARVIS. Restituisci SOLO JSON valido nel formato {"steps":[{"moduleId":"id consentito","title":"azione manuale breve"}]}. Proponi da 3 a 7 passi ordinati. Usa esclusivamente gli ID presenti nella lista. Ogni step deve descrivere un compito che l’utente esegue nel modulo; non dichiarare di poter controllare o modificare hardware, account o sistemi senza conferma.','OBIETTIVO: '+objective+'\nMODULI CONSENTITI:\n'+menu,800);
      const match=ai.content.match(/\{[\s\S]*\}/);if(!match)throw new Error('La risposta AI non contiene JSON valido.');
      const parsed=JSON.parse(match[0]);if(!Array.isArray(parsed.steps))throw new Error('Piano AI privo di passaggi.');
      const approved=parsed.steps.filter(step=>stepMap.has(String(step.moduleId))).slice(0,7);
      if(!approved.length)throw new Error('Il piano non contiene moduli autorizzati.');
      current.steps=approved.map((step,index)=>({id:'step-'+(crypto.randomUUID?.()||Date.now())+'-'+index,moduleId:String(step.moduleId),title:String(step.title||stepMap.get(step.moduleId).detail).slice(0,180),status:'pending'}));
      title.value=title.value.trim()||('Workflow · '+objective.slice(0,70));current.title=title.value;renderSteps();notice('Aether ha proposto '+approved.length+' passaggi. Controllali e salva il workflow.');
      return approved.length;
    }
    state.workflowSuggest=suggestSteps;
    form.append(button('SUGGERISCI PASSAGGI CON AETHER',suggestSteps));
    controls.append(button('SALVA WORKFLOW',persist,'subbtn primary'),button('AVVIA PROSSIMO PASSO',async()=>{const index=current.steps.findIndex(step=>step.status!=='done');if(index<0)throw new Error('Tutti i passaggi sono completati o non ci sono passaggi.');const step=current.steps[index];const target=stepMap.get(step.moduleId);if(!target)throw new Error('Modulo non autorizzato.');step.status='active';await persist();const result=await open(target.id,{surface:'prime'});if(!result?.ok)throw new Error(result?.message||'Modulo non disponibile.');notice('Passaggio '+(index+1)+' aperto. Il completamento resta manuale.');}),button('ESPORTA MARKDOWN',()=>{const md='# '+current.title+'\n\n'+(current.goal||'')+'\n\n'+current.steps.map((step,index)=>(index+1)+'. ['+(step.status==='done'?'x':' ')+'] '+step.title+' — '+(stepMap.get(step.moduleId)?.title||step.moduleId)).join('\n');downloadText('jarvis-workflow-'+current.id+'.md',md,'text/markdown');}));
    controls.append(button('NUOVO WORKFLOW',()=>{current={id:'workflow-'+(crypto.randomUUID?.()||Date.now()),title:'',goal:'',steps:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'draft'};title.value='';goal.value='';renderSteps();notice('Nuovo workflow pronto.');}));
    await refreshSaved();renderSteps();
  }

  async function renderFogHardwareCommand(body){
    const hero=box(body,'FOG HARDWARE COMMAND · DEVICE CONTROL');
    hero.append(el('p',{class:'prime-tool-note'},'Centro hardware per le schede collegate. Il monitor seriale è in sola lettura: non invia comandi, non carica firmware e non dichiara una scheda connessa finché non viene aperta una porta reale.'));
    const overview=box(body,'01 / COMPATIBILITÀ E STATO');const status=el('div',{class:'prime-workspace-list'});overview.append(status);
    const serialSupported=!!navigator.serial;
    status.append(el('article',{class:'prime-workspace-item'},'WEB SERIAL · '+(serialSupported?'DISPONIBILE IN QUESTO BROWSER':'NON DISPONIBILE · USA CONTROL ROOM O DESKTOP AGENT')));
    status.append(el('article',{class:'prime-workspace-item'},'USB / SERIALE · La selezione della porta richiede un clic esplicito e un browser compatibile su origine sicura HTTPS o localhost.'));
    const boardGrid=box(body,'02 / TARGET DISPONIBILI');
    const boards=el('div',{class:'prime-workspace-grid foglab-stats'});boardGrid.append(boards);
    for(const [label,detail] of [['LILYGO T-EMBED / ESP32-S3','USB CDC · Wi-Fi · BLE · GPIO 3,3 V'],['ARDUINO UNO / MEGA','Seriale USB · sketch Arduino'],['RP2040 / PICO','USB seriale · firmware dedicato'],['MAKEBLOCK mCORE','mBot · collegamento via porta supportata']]){const card=el('article',{class:'prime-workspace-item'});card.append(el('b',{},label),el('p',{},detail));boards.append(card);}
    const monitor=box(body,'03 / MONITOR SERIALE · SOLA LETTURA');
    const baud=el('select',{class:'prime-workspace-input'});for(const value of [9600,19200,38400,57600,115200,230400])baud.append(el('option',{value:String(value)},String(value)+' baud'));baud.value='115200';addField(monitor,'VELOCITÀ SERIALE',baud);
    const connection=el('p',{class:'prime-tool-note'},'NESSUNA PORTA APERTA');monitor.append(connection);
    const output=nodeArea('I dati ricevuti dalla scheda appariranno qui…');output.rows=12;output.readOnly=true;output.classList.add('prime-tool-output');monitor.append(output);
    let port=null,reader=null,readTask=null,reading=false;
    const appendLog=text=>{const incoming=String(text||'');output.value=(output.value+(output.value&&incoming?'\n':'')+incoming).split(/\r?\n/).slice(-260).join('\n').trim().slice(-24000);output.scrollTop=output.scrollHeight;};
    async function disconnect(){
      reading=false;
      if(reader){try{await reader.cancel();}catch{} }
      if(readTask){try{await readTask;}catch{} }
      if(reader){try{reader.releaseLock();}catch{}reader=null;}
      if(port){try{await port.close();}catch{}port=null;}
      connection.textContent='PORTA DISCONNESSA';
    }
    state.hardware={stop:disconnect};
    monitor.append(button('COLLEGA PORTA USB / SERIALE',async()=>{
      if(!navigator.serial||typeof navigator.serial.requestPort!=='function')throw new Error('Web Serial non è disponibile. Usa Chrome/Edge aggiornato su HTTPS oppure la versione desktop locale.');
      if(port)await disconnect();
      port=await navigator.serial.requestPort();
      await port.open({baudRate:Number(baud.value),bufferSize:4096});
      const info=port.getInfo?.()||{};const ids=[info.usbVendorId?'VID '+info.usbVendorId.toString(16).padStart(4,'0'):'',info.usbProductId?'PID '+info.usbProductId.toString(16).padStart(4,'0'):''].filter(Boolean).join(' · ');
      connection.textContent='PORTA APERTA · '+(ids||'IDENTIFICATIVO USB NON ESPOSTO')+' · '+baud.value+' BAUD';
      appendLog('[CONNESSO '+new Date().toLocaleString('it-IT')+' · '+(ids||'porta seriale')+']');
      reading=true;
      readTask=(async()=>{
        const activeReader=port.readable.getReader();reader=activeReader;const decoder=new TextDecoder();
        try{while(reading){const {value,done}=await activeReader.read();if(done)break;if(value)appendLog(decoder.decode(value,{stream:true}));}}
        catch(error){if(reading)appendLog('[ERRORE SERIALE] '+String(error?.message||error));}
        finally{try{activeReader.releaseLock();}catch{}if(reader===activeReader)reader=null;if(!reading)connection.textContent='PORTA DISCONNESSA';}
      })();
      notice('Porta seriale aperta. JARVIS sta soltanto leggendo i dati ricevuti.');
    },'subbtn primary'));
    monitor.append(button('DISCONNETTI',disconnect),button('PULISCI LOG',()=>{output.value='';}),button('ESPORTA LOG',()=>{downloadText('jarvis-serial-log-'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt',output.value,'text/plain');}));
    const tools=box(body,'04 / STRUMENTI COLLEGATI');foglabActionGrid(tools,[
      {label:'CONTROL ROOM · ESP32',primary:true,run:()=>{window.aetherCloseFogLab?.();const target=$('esp32Btn');if(!target)throw new Error('Control Room non disponibile in questa pagina.');target.click();}},
      {label:'FOG ROBOTICS',run:()=>open('fog-robotics',{surface:'prime'})},
      {label:'FOG MICRO LAB',run:()=>open('fog-micro-lab',{surface:'prime'})},
      {label:'FOG CIRCUITS LAB',run:()=>open('circuits',{surface:'foglab'})}
    ]);
    const note=box(body,'LIMITI OPERATIVI');note.append(el('p',{class:'prime-tool-note'},'Il monitor mostra soltanto byte/testo effettivamente ricevuti dalla porta seriale. Il caricamento firmware richiede il flasher e il toolchain installati nel sistema locale; non viene simulato da questo pannello. Non collegare alimentazioni o circuiti non verificati: per questo modulo usa esclusivamente schede e collegamenti USB a bassa tensione previsti dal produttore.'));
    if(serialSupported){try{const ports=await navigator.serial.getPorts();connection.textContent='NESSUNA PORTA APERTA · '+ports.length+' PORTA/E GIÀ AUTORIZZATA/E';}catch{}}
  }

  async function renderFogIntelligenceBriefing(body){
    const hero=box(body,'JARVIS INTELLIGENCE BRIEFING · ON-DEMAND SITUATION REPORT');
    hero.append(el('p',{class:'prime-tool-note'},'Genera un rapporto su richiesta usando solo risposte effettive degli endpoint, informazioni esposte dal browser, configurazione visibile e attività locali. Nessun monitoraggio in background. Le chiavi API non vengono incluse nel rapporto.'));
    const outputBox=box(body,'01 / RAPPORTO');const output=nodeArea('Il briefing generato apparirà qui…');output.rows=18;outputBox.append(output);
    const actions=el('div',{class:'prime-workspace-actions'});outputBox.append(actions);
    let snapshot=null;
    async function generate(){
      output.value='RACCOLTA DATI…';
      const [healthResult,statusResult,knowledgeResult,taskResult]=await Promise.allSettled([
        ownerFetch('/api/owner/health'),ownerFetch('/api/owner/status'),list('knowledge'),list('task')
      ]);
      const health=healthResult.status==='fulfilled'?healthResult.value:null;
      const status=statusResult.status==='fulfilled'?statusResult.value:null;
      const knowledge=knowledgeResult.status==='fulfilled'?knowledgeResult.value:[];
      const tasks=taskResult.status==='fulfilled'?taskResult.value:[];
      let activities=[];try{activities=JSON.parse(localStorage.getItem('foglabs.jarvis.prime.activity.v1')||'[]');if(!Array.isArray(activities))activities=[];}catch{activities=[];}
      const providerProfiles=(()=>{try{return JSON.parse(localStorage.getItem(AI_PROFILES_KEY)||'{}');}catch{return {};}})();
      const activeId=String(localStorage.getItem(AI_ACTIVE_KEY)||'aihorde');const activeProfile=providerProfiles[activeId]||{};
      const modules=Array.isArray(window.JarvisPrimeManifest)?window.JarvisPrimeManifest:[];
      const manifestCounts={total:modules.length,ready:modules.filter(item=>item.status==='ready').length,partial:modules.filter(item=>['limited','foundation'].includes(item.status)).length,planned:modules.filter(item=>item.status==='planned').length};
      const openTasks=tasks.filter(item=>item.meta?.provider==='personal-manager'&&item.meta?.state!=='completed').slice(0,12);
      snapshot={createdAt:new Date().toISOString(),health:health?{checks:(health.checks||[]).map(item=>({label:item.label,state:item.state,detail:item.detail}))}:null,status:status?{services:status.services||{}}:null,manifestCounts,provider:{id:activeId,model:activeProfile.model||'',configured:!!(activeProfile.api_key&&activeProfile.model)},workspace:{knowledgeCount:knowledgeResult.status==='fulfilled'?knowledge.length:null,openTasks:openTasks.map(item=>({title:item.title,priority:item.meta?.priority||'normal',dueAt:item.meta?.dueAt||''}))},browser:{online:navigator.onLine,threads:navigator.hardwareConcurrency||null,deviceMemory:navigator.deviceMemory||null,jsHeapUsed:performance.memory?.usedJSHeapSize||null},activities:activities.slice(-10).reverse().map(item=>({label:item.label||item.action,action:item.action,at:item.at||''})),errors:{health:healthResult.status==='rejected'?String(healthResult.reason?.message||healthResult.reason):'',status:statusResult.status==='rejected'?String(statusResult.reason?.message||statusResult.reason):'',knowledge:knowledgeResult.status==='rejected'?String(knowledgeResult.reason?.message||knowledgeResult.reason):'',tasks:taskResult.status==='rejected'?String(taskResult.reason?.message||taskResult.reason):''}};
      const raw='DATA SNAPSHOT (JSON):\n'+JSON.stringify(snapshot,null,2);
      let report='JARVIS INTELLIGENCE BRIEFING\nGenerato: '+new Date(snapshot.createdAt).toLocaleString('it-IT')+'\n\n';
      report+='MODULI · '+manifestCounts.total+' totali · '+manifestCounts.ready+' integrati · '+manifestCounts.partial+' parziali/fondamenta · '+manifestCounts.planned+' pianificati\n';
      report+='PROVIDER AI · '+activeId+' · '+(snapshot.provider.configured?'configurato ('+snapshot.provider.model+')':'non configurato nello slot attivo')+'\n';
      report+='RETE · '+(snapshot.browser.online?'online':'offline')+' · THREAD BROWSER '+(snapshot.browser.threads??'n/d')+' · MEMORIA DISPOSITIVO '+(snapshot.browser.deviceMemory?snapshot.browser.deviceMemory+' GB':'non esposta')+'\n';
      report+='ARCHIVIO KNOWLEDGE · '+(snapshot.workspace.knowledgeCount===null?'non raggiungibile':snapshot.workspace.knowledgeCount+' elementi caricati')+' · ATTIVITÀ APERTE '+openTasks.length+'\n\n';
      if(health?.checks?.length)report+='DIAGNOSTICA SERVIZI\n'+health.checks.map(item=>'- '+String(item.label||'Servizio')+': '+String(item.state||'UNKNOWN')+' · '+String(item.detail||'')).join('\n')+'\n\n';
      else report+='DIAGNOSTICA SERVIZI\nNon disponibile in questa richiesta.\n\n';
      if(openTasks.length)report+='ATTIVITÀ APERTE\n'+openTasks.map(item=>'- '+item.title+' · '+(item.meta?.priority||'normal')+(item.meta?.dueAt?' · '+item.meta.dueAt:'')).join('\n')+'\n\n';
      if(snapshot.activities.length)report+='ATTIVITÀ RECENTI\n'+snapshot.activities.map(item=>'- '+String(item.label||item.action||'Attività')+' · '+(item.at?new Date(item.at).toLocaleString('it-IT'):'data non disponibile')).join('\n')+'\n\n';
      const endpointErrors=Object.entries(snapshot.errors).filter(([,value])=>value).map(([key,value])=>key+': '+value);
      if(endpointErrors.length)report+='DATI NON DISPONIBILI\n'+endpointErrors.map(value=>'- '+value).join('\n')+'\n\n';
      report+='NOTA: le metriche browser sono quelle esposte dal browser; il numero dei moduli indica la disponibilità nel catalogo, non una verifica di ogni funzione fisica.\n';
      try{
        const ai=await requestWorkspaceAI('Sei JARVIS INTELLIGENCE BRIEFING. Produci un rapporto operativo in italiano, sintetico e preciso. Usa solo i dati JSON forniti. Distingui servizi configurati da servizi testati, moduli disponibili da hardware collegato e dati mancanti. Non inventare cause, risultati o attività. Evidenzia le criticità verificabili e suggerisci al massimo 3 azioni successive non distruttive.',raw,900);
        report+='\nSINTESI AETHER ('+ai.provider+')\n'+ai.content+'\n';
      }catch(error){report+='\nSINTESI AI NON DISPONIBILE\n'+String(error.message||error)+'\nIl riepilogo sopra resta basato sui dati raccolti.\n';}
      output.value=report;state.lastBriefing={report,snapshot};notice('Briefing generato con i dati disponibili.');return report;
    }
    state.briefingGenerate=generate;
    actions.append(button('GENERA BRIEFING',generate,'subbtn primary'));
    actions.append(button('SALVA IN FOG KNOWLEDGE',async()=>{if(!state.lastBriefing)throw new Error('Genera prima un briefing.');await save({id:'jarvis-briefing-'+(crypto.randomUUID?.()||Date.now()),kind:'knowledge',title:'JARVIS INTELLIGENCE BRIEFING · '+new Date(state.lastBriefing.snapshot.createdAt).toLocaleString('it-IT'),content:state.lastBriefing.report,meta:{module:'fog-intelligence-briefing',generatedAt:state.lastBriefing.snapshot.createdAt}});notice('Briefing archiviato in FOG KNOWLEDGE.');}));
    actions.append(button('ESPORTA MARKDOWN',()=>{if(!output.value.trim())throw new Error('Genera prima un briefing.');downloadText('jarvis-intelligence-briefing-'+new Date().toISOString().slice(0,10)+'.md',output.value,'text/markdown');}));
    const info=box(body,'02 / AMBITO DEL RAPPORTO');info.append(el('p',{class:'prime-tool-note'},'Il briefing viene creato soltanto quando premi GENERA BRIEFING. Legge gli endpoint OWNER disponibili e la cronologia locale del browser corrente. Se un endpoint o il database non risponde, il rapporto lo segnala invece di inventare valori.'));
  }


  async function executeAutomation(item) {
    if (!item || item.meta?.enabled === false) throw new Error('Automazione disattivata.');
    const target = MODULE_ACTIONS[item.meta?.action]; if (!target) throw new Error('Azione non autorizzata.');
    if (target === 'watch') return open('watch');
    if (target === 'mission-control') return window.aetherOpenPrimeConsole?.();
    if (target === 'fog-remote-desktop') return open('pro-tool:fog-remote-desktop',{surface:'foglab'});
    if (['fog-core','fog-vision','fog-robotics','fog-automation','fog-workflow-studio','fog-hardware-command','fog-intelligence-briefing','fog-module-readiness','fog-desktop-pilot','fog-research','fog-micro-lab','fog-schematik-bridge','foglab-xray','fog-web-scan','fog-fact-check','fog-trend','fog-link-map','fog-doc-ai','fog-compare','fog-knowledge'].includes(target)) return open(target,{surface:'foglab'});
    return window.aetherOpenPrimeModule?.(target);
  }
  async function open(id, options = {}) {
    if (id === 'circuits') options = { ...options, surface: 'foglab' };
    if (id === 'fog-module-readiness' || id === 'fog-desktop-pilot') options = { ...options, surface: 'foglab' };
    if (options.surface === 'foglab' || id === 'fog-lab') state.surface = 'foglab';
    else if (options.surface === 'prime') state.surface = 'prime';
    const p = profile(); if (!hasPrimeAccess(p)) return { ok: false, message: 'JARVIS PRIME richiede un profilo autorizzato.' };
    const proToolId = String(id).startsWith('pro-tool:') ? String(id).slice(9) : '';
    if (proToolId) {
      const catalogue = (window.JarvisPrimeManifest || []).find(module => module.id === proToolId);
      const meta = window.JarvisProfessionalTools?.config?.[proToolId] || (catalogue ? [catalogue.title, catalogue.description || catalogue.subtitle || 'Strumento PRIME.'] : (/^fog-[a-z0-9-]{2,64}$/.test(proToolId) ? ['FOG ' + proToolId.slice(4).replace(/-/g,' ').toUpperCase(), 'Strumento PRIME: prerequisiti e strumenti disponibili.'] : null));
      if (!meta || !window.JarvisProfessionalTools?.render) return { ok:false, message:'Strumento professionale non riconosciuto o non caricato.' };
      MODULES[id] = [meta[0], meta[1]];
    }
    state.working = true;
    try {
      const verifiedSession = await ownerFetch('/api/owner/status');
      state.accountRole = String(verifiedSession?.owner?.role || '');
      if ((id === 'fog-desktop-pilot' || proToolId === 'fog-remote-desktop') && state.accountRole !== 'owner') throw new Error('Questo strumento desktop è riservato all’account proprietario principale.');
      const body = beginPanel(id);
      if (id === 'agent-orchestrator') await renderOrchestrator(body);
      else if (id === 'memory') await renderMemory(body, id);
      else if (id === 'knowledge') await renderFogKnowledge(body);
      else if (id === 'radar') await renderRadar(body);
      else if (id === 'automation') await renderAutomation(body);
      else if (id === 'vault') await renderVault(body);
      else if (id === 'backup') await renderBackup(body);
      else if (id === 'simulator') await renderSimulator(body);
      else if (id === 'design') await renderDesign(body);
      else if (id === 'cad-lab') await renderCadLab(body);
      else if (id === 'data-lab') await renderDataLab(body);
      else if (id === 'circuits') await renderCircuits(body);
      else if (id === 'scanner') await renderScanner(body);
      else if (id === 'qr-lab') await renderQrLab(body);
      else if (id === 'image-lab') await renderImageLab(body);
      else if (id === 'pdf-lab') await renderPdfLab(body);
      else if (id === 'calc-lab') await renderConverter(body);
      else if (id === 'network') await renderNetwork(body);
      else if (id === 'watch') await renderWatch(body);
      else if (id === 'fog-os') await renderOS(body);
      else if (id === 'fog-lab') await renderFogLab(body);
      else if (id === 'foglab-xray') await renderFogLabXray(body);
      else if (id === 'fog-micro-lab') await renderMicroLab(body);
      else if (id === 'fog-schematik-bridge') await renderSchematikBridge(body);
      else if (id === 'fog-research') await renderFogResearch(body);
      else if (id === 'fog-core') await renderFogCore(body);
      else if (id === 'fog-module-readiness') await renderFogModuleReadiness(body);
      else if (id === 'fog-desktop-pilot') await renderFogDesktopPilot(body);
      else if (id === 'fog-vision') await renderFogVision(body);
      else if (id === 'fog-robotics') await renderFogRobotics(body);
      else if (id === 'fog-automation') await renderFogAutomation(body);
      else if (id === 'fog-workflow-studio') await renderFogWorkflowStudio(body);
      else if (id === 'fog-hardware-command') await renderFogHardwareCommand(body);
      else if (id === 'fog-intelligence-briefing') await renderFogIntelligenceBriefing(body);
      else if (id === 'fog-web-scan') await renderFogResearchSpecial(body,'web-scan');
      else if (id === 'fog-fact-check') await renderFogResearchSpecial(body,'fact-check');
      else if (id === 'fog-trend') await renderFogResearchSpecial(body,'trend');
      else if (id === 'fog-link-map') await renderFogLinkMap(body);
      else if (id === 'fog-doc-ai') await renderFogDocumentAI(body);
      else if (id === 'fog-compare') await renderFogResearchSpecial(body,'compare');
      else if (id === 'fog-knowledge') await renderFogKnowledge(body);
      else if (id === 'universal-search') await renderUniversalSearch(body);
      else if (id === 'activity-stream') await renderActivityStream(body);
      else if (id === 'trust-layer') await renderTrustLayer(body);
      else if (id === 'personal-manager') await renderPersonalManager(body);
      else if (id === 'agent-factory') await renderAgentFactory(body);
      else if (id === 'reasoning-lab') await renderReasoningLab(body);
      else if (id === 'memory-graph') await renderMemoryGraph(body);
      else if (id === 'writer-bot') await renderWriterBot(body);
      else if (id === 'morsechat') await renderMorseChat(body);
      else if (proToolId) await window.JarvisProfessionalTools.render(body, proToolId, { el, box, button, notice, ownerFetch, save, list, open, downloadText });
      else throw new Error('Modulo workspace non implementato.');
      window.dispatchEvent(new CustomEvent('aether:prime-module-opened', { detail: { id: proToolId || id } }));
      return { ok: true, message: MODULES[id][0] + ' aperto.' };
    } catch (error) {
      notice(error?.message || 'Modulo non disponibile.', true);
      return { ok: false, message: error?.message || 'Modulo non disponibile.' };
    } finally { state.working = false; }
  }
  function normalize(value) { return String(value || '').toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  async function runVoiceAutomation(text) {
    const p = profile();
    if (!hasPrimeAccess(p)) return null;
    const now = Date.now();
    if (now >= state.automationCacheUntil) {
      try {
        state.automationCache = await list('automation');
        state.automationCacheUntil = now + 20000;
      } catch (error) {
        state.automationCache = [];
        state.automationCacheUntil = now + 8000;
        return null;
      }
    }
    const phrase = normalize(text).replace(/^(?:aether|jarvis) /, '').trim();
    const item = state.automationCache.find(row => {
      const trigger = normalize(row.content);
      return row.meta?.enabled !== false && trigger.length >= 4 && (phrase === trigger || phrase.startsWith(trigger + ' '));
    });
    if (!item) return null;
    const result = await executeAutomation(item);
    if (result?.ok === false) throw new Error(result.message || 'Automazione non completata.');
    return item;
  }
  function computerMissionDuration(text, fallback=600) {
    const value=normalize(text);
    if(/\b(?:un ora|1 ora|60 minuti|sessanta minuti)\b/.test(value))return 3600;
    const match=value.match(/\b(\d{1,2})\s*(?:minuti|minuto|min)\b/);
    if(match)return Math.max(60,Math.min(3600,Number(match[1])*60));
    const hours=value.match(/\b(\d)\s*(?:ore|ora)\b/);
    if(hours)return Math.max(60,Math.min(3600,Number(hours[1])*3600));
    return fallback;
  }
  async function handleVoiceCommand(text) {
    const value = String(text || '').trim().replace(/^(?:aether|jarvis)[, :.!-]*\s*/i, ''); let match;
    if (/^(?:attiva|avvia|apri|usa)\s+(?:il\s+)?(?:fog\s+)?game\s+tracker(?:\s+.*)?[.!?]*$|^(?:traccia|monitora|segui)\s+(?:gli\s+)?obiettivi?(?:\s+(?:del\s+)?(?:gioco|videogioco))(?:\s+.*)?[.!?]*$|^osserva\s+(?:il\s+)?(?:mio\s+)?gioco(?:\s+.*)?[.!?]*$/i.test(value)) {
      if(state.accountRole!=='owner')return {handled:true,reply:'FOG GAME OBJECTIVE TRACKER è riservato all’account proprietario principale.'};
      const duration=computerMissionDuration(value,600);
      state.pendingComputerTask=value.length>12?value:'Monitora gli obiettivi, i waypoint e i progressi visibili nel gioco in primo piano. Non inviare input.';
      state.pendingComputerMode='game_observer';state.pendingComputerTargetApp='active_game';state.pendingComputerDuration=duration;
      const result=await open('fog-desktop-pilot',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'FOG GAME OBJECTIVE TRACKER pronto. Osserverà il gioco in primo piano per '+Math.round(duration/60)+' minuti, senza controllare tasti o mouse. Seleziona il consenso agli snapshot e avvia la missione. «Jarvis, fermati» interrompe tutto.':(result?.message||'FOG GAME OBJECTIVE TRACKER non disponibile.')};
    }
    if (/^(?:(?:apri|avvia)\s+minecraft(?:\s+e\s+gioca(?:\s+a)?\s+minecraft)?|gioca(?:\s+a)?\s+minecraft)(?:\s+.*)?[.!?]*$/i.test(value)) {
      if(state.accountRole!=='owner')return {handled:true,reply:'FOG COMPUTER PILOT è riservato all’account proprietario principale.'};
      const duration=computerMissionDuration(value,600);
      state.pendingComputerTask=value;state.pendingComputerMode='game';state.pendingComputerTargetApp='minecraft';state.pendingComputerDuration=duration;
      const result=await open('fog-desktop-pilot',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'FOG COMPUTER PILOT ha preparato la missione Minecraft per '+Math.round(duration/60)+' minuti. Seleziona una volta il consenso agli snapshot della missione e premi AVVIA AUTOPILOT; poi non chiederò conferme per ogni input. «Jarvis, fermati» interrompe tutto.':(result?.message||'FOG COMPUTER PILOT non disponibile.')};
    }
    if ((match=value.match(/^(?:controlla|usa|gestisci|pilota)\s+(?:il\s+)?(?:mio\s+)?(?:pc|computer)(?:\s+(?:per|e)\s+(.+))?[.!?]*$/i))) {
      if(state.accountRole!=='owner')return {handled:true,reply:'FOG COMPUTER PILOT è riservato all’account proprietario principale.'};
      const duration=computerMissionDuration(match[1]||'',600);
      state.pendingComputerTask=String(match[1]||'').trim();state.pendingComputerMode='desktop';state.pendingComputerTargetApp='desktop';state.pendingComputerDuration=duration;
      const result=await open('fog-desktop-pilot',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'FOG COMPUTER PILOT pronto. Ho preparato l’obiettivo desktop per '+Math.round(duration/60)+' minuti. Autorizza una volta la missione e avviala: poi eseguirò i passaggi a basso rischio senza chiedere ogni singolo clic. «Jarvis, fermati» interrompe tutto.':(result?.message||'FOG COMPUTER PILOT non disponibile.')};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|visualizza|vai (?:a|alla))\s+(?:(?:la|il)\s+)?(?:(?:pagina|sito)\s+(?:di\s+)?)?morse\s*chat(?:\s+bridge)?[.!?]*$/i.test(value)) {
      const panelResult=await open('morsechat');
      if(!panelResult?.ok)return {handled:true,reply:panelResult?.message||'Non riesco ad aprire il Bridge MorseChat.'};
      if(!window.JarvisDesktopAgent?.isPaired?.())return {handled:true,reply:'Ho aperto il Bridge MorseChat. Per aprire la finestra Chrome dedicata, collega prima FOG DESKTOP PILOT in STRUMENTI.'};
      const result=await window.JarvisDesktopAgent.morsechatOpen();
      return {handled:true,reply:result?.message||'MorseChat è aperto in una finestra Chrome dedicata e in primo piano.'};
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?(?:invia|trasmetti|manda)\s+(.+?)\s+(?:su|in)\s+morse\s*chat[.!?]*$/i))) {
      const panelResult=await open('morsechat');
      if(!panelResult?.ok)return {handled:true,reply:panelResult?.message||'Non riesco ad aprire il Bridge MorseChat.'};
      try{const result=await window.JarvisMorseChat?.sendText?.(match[1]);return {handled:true,reply:result?.message||('Messaggio inviato a MorseChat: '+match[1].slice(0,90))};}
      catch(error){return {handled:true,reply:'Invio MorseChat non riuscito: '+String(error.message||error)};}
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:invia|trasmetti|manda)(?:\s+il)?\s+messaggio(?:\s+(?:su|in)\s+morse\s*chat)?[.!?]*$/i.test(value)) {
      if(state.active!=='morsechat')return {handled:true,reply:'Apri il Bridge MorseChat e prepara il testo da inviare, poi dimmi “invia messaggio su MorseChat”.'};
      try{const result=await window.JarvisMorseChat?.sendDraft?.();return {handled:true,reply:result?.message||'Messaggio trasmesso su MorseChat.'};}
      catch(error){return {handled:true,reply:'Invio MorseChat non riuscito: '+String(error.message||error)};}
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in|vai in)\s+(?:il\s+)?(?:fog\s*labs?|laboratorio\s+foglabs?)[.!?]*$/i.test(value)) {
      const result = await open('fog-lab', { surface: 'foglab' });
      return { handled: true, reply: result?.ok ? 'Apro FOG LAB, il centro operativo del laboratorio FogLabs.' : (result?.message || 'Non riesco ad aprire FOG LAB.') };
    }
    if ((match=value.match(/^(?:usa|avvia|apri)\s+schematik(?:\s+per\s+(.+))?[.!?]*$/i))) {
      state.pendingSchematikRequest=(match[1]||'').trim();const result=await open('fog-schematik-bridge',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'FOG SCHEMATIK BRIDGE aperto. Descrivi il progetto, prepara il prompt e apri Schematik per generare firmware e cablaggio.':(result?.message||'FOG SCHEMATIK BRIDGE non disponibile.')};
    }
    if ((match=value.match(/^(?:crea|programma|progetta|genera|scrivi|sviluppa)\s+(.{4,})\s+(?:tramite|con|usando)\s+schematik[.!?]*$/i))) {
      state.pendingSchematikRequest=match[1].trim();const result=await open('fog-schematik-bridge',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'Ho preparato FOG SCHEMATIK BRIDGE con la tua richiesta. Controlla scheda e componenti, poi apri Schematik per generare il progetto.':(result?.message||'FOG SCHEMATIK BRIDGE non disponibile.')};
    }
    if ((match=value.match(/^(?:crea|programma|progetta|genera|scrivi|sviluppa)\s+(?:in\s+)?c\+\+\s+(?:tramite|con|usando)\s+schematik(?:\s+per)?\s*(.*)$/i))) {
      state.pendingSchematikRequest=match[1].trim();const result=await open('fog-schematik-bridge',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'FOG SCHEMATIK BRIDGE pronto per la richiesta C++. Verifica la board e prepara il prompt.':(result?.message||'FOG SCHEMATIK BRIDGE non disponibile.')};
    }
    state.surface = 'prime';
    if ((match = value.match(/^(?:prepara|genera|mostra)\s+(?:il\s+)?(?:briefing|rapporto di sistema)(?:\s+(?:intelligence|di sistema))?[.!?]*$/i))) {
      const result = await open('fog-intelligence-briefing', { surface: 'foglab' });
      if(!result?.ok)return {handled:true,reply:result?.message||'Briefing non disponibile.'};
      try{await state.briefingGenerate?.();return {handled:true,reply:'Briefing aggiornato con i dati disponibili. Ho mostrato il rapporto nel pannello FOG LAB.'};}
      catch(error){return {handled:true,reply:'Il pannello briefing è aperto, ma la raccolta non è riuscita: '+String(error.message||error)};}
    }
    if ((match = value.match(/^(?:crea|imposta|prepara)\s+(?:un\s+)?workflow(?:\s+per)?\s+(.{3,180})$/i))) {
      state.pendingWorkflowGoal = match[1].trim();
      const result = await open('fog-workflow-studio', { surface: 'foglab' });
      if(!result?.ok)return {handled:true,reply:result?.message||'Workflow Studio non disponibile.'};
      try{const count=await state.workflowSuggest?.();return {handled:true,reply:'Ho preparato una bozza di workflow con '+(count||0)+' passaggi. Controllala nel FOG WORKFLOW STUDIO e salvala quando è corretta.'};}
      catch(error){return {handled:true,reply:'Ho aperto FOG WORKFLOW STUDIO, ma non sono riuscito a generare i passaggi: '+String(error.message||error)+'. Puoi aggiungerli manualmente.'};}
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:attiva|avvia|entra in) (?:la )?modalit[aà] professionista[.!?]*$/i.test(value)) {
      const result = await window.aetherSetProfessionalMode?.(true, { deferMusic:true });
      return { handled:true, reply:result?.ok ? 'Modalità professionista attivata.' : (result?.message || 'Non è stato possibile attivare la modalità professionista.') };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:esci|disattiva|spegni) (?:dalla )?modalit[aà] professionista[.!?]*$/i.test(value)) {
      const result = await window.aetherSetProfessionalMode?.(false);
      return { handled:true, reply:result?.message || 'Modalità professionista disattivata.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:arresto di emergenza|emergency stop|ferma tutto prime)[.!?]*$/i.test(value)) {
      const result = window.aetherPrimeEmergencyStop?.();
      return { handled:true, reply:result?.message || 'Arresto di emergenza eseguito.' };
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?(?:crea|inizia)\s+(?:un\s+)?(?:nuovo\s+)?progetto\s+(?:per\s+)?(esp32(?:[- ]s3)?|t[- ]?embed|arduino\s+uno|arduino\s+mega|rp2040|raspberry\s+pi\s+pico|mbot|microcontrollore)(?:\s+(?:chiamato|dal\s+nome))?\s+(.+)[.!?]*$/i))) {
      const boardToken=normalize(match[1]);const board=boardToken.includes('uno')?'uno':boardToken.includes('mega')?'mega':boardToken.includes('pico')||boardToken.includes('rp2040')?'pico':boardToken.includes('mbot')?'mbot':'esp32s3';
      const projectName=match[2].trim().slice(0,100);let created;
      if(state.active==='fog-micro-lab'&&state.microLab?.create){created=state.microLab.create(projectName,board);await state.microLab.save();}
      else{state.pendingMicroProject={name:projectName,board};const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:'Non sono riuscito a creare il progetto: '+(result?.message||'modulo non disponibile.')};created={title:projectName};}
      return {handled:true,reply:'Ho creato il progetto '+created.title+' per '+microBoardLabel(board)+' e salvato lo sketch iniziale nel workspace FOG LAB.'};
    }
    if ((match=value.match(/^(?:genera|scrivi|prepara|modifica|aggiorna|correggi)\s+(?:il\s+)?(?:codice|programma|sketch|firmware)(?:\s+arduino)?(?:\s+per)?\s+(.+)$/i))) {
      const description=match[1].trim().slice(0,1200);const boardText=normalize(description);const hasBoard=/\b(?:arduino(?:\s+(?:uno|mega))?|esp32(?:[- ]s3)?|t[- ]?embed|microcontrollore|mbot|rp2040|pico)\b/i.test(description);const targetBoard=boardText.includes('uno')?'uno':boardText.includes('mega')?'mega':boardText.includes('pico')||boardText.includes('rp2040')?'pico':boardText.includes('mbot')?'mbot':'esp32s3';
      if(state.active==='fog-micro-lab'&&state.microLab?.getProject?.()){
        const current=state.microLab.getProject();if(hasBoard&&current.board!==targetBoard)return {handled:true,reply:'Il progetto aperto usa '+microBoardLabel(current.board)+', mentre la richiesta indica '+microBoardLabel(targetBoard)+'. Carica il progetto corretto oppure crea un nuovo progetto per quella scheda.'};
        await state.microLab.generate(description);await state.microLab.save();return {handled:true,reply:'Ho aggiornato il file '+state.microLab.getActiveFile()+' del progetto '+current.title+' e salvato le modifiche. Il codice non è ancora compilato: esegui il pre-check e verifica le librerie.'};
      }
      if(!hasBoard)return {handled:true,reply:'Per creare un nuovo firmware dimmi prima la scheda, per esempio ESP32-S3, Arduino Uno, T-Embed o RP2040.'};
      state.pendingMicroGenerate={description,board:targetBoard};const result=await open('fog-micro-lab',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'Ho creato un progetto '+microBoardLabel(targetBoard)+', generato il firmware e salvato i sorgenti. Non ho ancora eseguito una compilazione reale.':(result?.message||'FOG MICRO LAB non disponibile.')};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:salva|archivia)\s+(?:il\s+)?progetto\s+(?:micro|microcontrollore|firmware|arduino)[.!?]*$/i.test(value)) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      try{await state.microLab.save();return {handled:true,reply:'Progetto microcontrollore salvato nel workspace FogLabs.'};}catch(error){return {handled:true,reply:'Salvataggio non riuscito: '+String(error.message||error)};}
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:controlla|verifica)\s+(?:il\s+)?codice\s+(?:micro|microcontrollore|firmware)[.!?]*$/i.test(value)) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      const check=await state.microLab.preflight();return {handled:true,reply:check.ok?'Pre-check statico superato. Non è una compilazione: restano da verificare librerie e toolchain.':('Pre-check non superato: '+check.problems.join(' '))};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:esporta|scarica)\s+(?:il\s+)?progetto\s+(?:micro|microcontrollore|firmware|arduino)[.!?]*$/i.test(value)) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      await state.microLab.export();return {handled:true,reply:'Progetto esportato in JSON con tutti i file sorgente. Non è un firmware compilato.'};
    }
    if ((match=value.match(/^(?:seleziona|apri|passa a)\s+(?:il\s+)?file\s+([a-zA-Z0-9_./-]+\.(?:ino|cpp|c|h|hpp|yaml|yml|json|md|txt|ini))$/i))) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      const selected=state.microLab.selectFile(match[1]);return {handled:true,reply:'File attivo impostato su '+selected+'. Ora puoi dettare la modifica da applicare.'};
    }
    if (/^(?:spiega|descrivi)\s+(?:il\s+)?(?:codice|firmware|sketch)(?:\s+attivo)?[.!?]*$/i.test(value)) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      const explanation=await state.microLab.explain();return {handled:true,reply:'Ho analizzato il file attivo. La spiegazione completa è visualizzata nel pannello FOG MICRO LAB.'};
    }
    if ((match=value.match(/^(?:apri|carica)\s+(?:il\s+)?progetto\s+(?:firmware\s+)?(.{2,})$/i))) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      const item=await state.microLab.loadByName(match[1].trim());return {handled:true,reply:'Ho caricato '+item.title+' su '+microBoardLabel(item.board)+'. Puoi chiedermi di modificare il file attivo.'};
    }
    if (/^(?:elenca|mostra)\s+(?:i\s+)?progetti\s+(?:microcontrollore|firmware|arduino)[.!?]*$/i.test(value)) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      const rows=await state.microLab.list();return {handled:true,reply:rows.length?'Progetti firmware disponibili: '+rows.slice(0,8).map(row=>row.title+' ('+microBoardLabel(row.board)+')').join('; '):'Non ci sono ancora progetti firmware archiviati. Puoi dire “crea progetto per ESP32-S3 chiamato …”.'};
    }
    if (/^(?:salva|archivia)\s+(?:(?:l[’']?ultimo|ultimo)\s+)?rapporto\s+(?:di\s+)?ricerca[.!?]*$/i.test(value)) {
      if(!state.research){const result=await open('fog-research',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG RESEARCH non disponibile.'};}
      await state.research.save();return {handled:true,reply:'Ultimo rapporto FOG RESEARCH archiviato nel workspace privato.'};
    }
    if (/^(?:riassumi|leggi)\s+(?:(?:l[’']?ultima|ultima)\s+)?ricerca[.!?]*$/i.test(value)) {
      const report=state.lastResearchReport;if(!report)return {handled:true,reply:'Non c’è ancora una ricerca da riassumere.'};return {handled:true,reply:'Sintesi dell’ultima ricerca su '+report.query+': '+String(report.synthesis||'Sintesi non disponibile.').slice(0,1200)};
    }
    if ((match=value.match(/^(?:mostra|leggi|riepiloga)\s+(?:le\s+)?fonti\s+(?:(?:dell[’']?ultima|ultima)\s+)?ricerca[.!?]*$/i))) {
      const report=state.lastResearchReport;if(!report)return {handled:true,reply:'Non c’è ancora una ricerca da riepilogare.'};return {handled:true,reply:'Ultima ricerca: '+report.query+'. Fonti: '+report.sources.slice(0,5).map((source,index)=>(index+1)+'. '+source.title+' — '+source.url).join('; ')};
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?(?:aggiungi|crea)\s+(?:un\s+)?file\s+([a-zA-Z0-9_./-]+\.(?:ino|cpp|c|h|hpp|yaml|yml|json|md|txt|ini))$/i))) {
      if(!state.microLab){const result=await open('fog-micro-lab',{surface:'foglab'});if(!result?.ok)return {handled:true,reply:result.message||'FOG MICRO LAB non disponibile.'};}
      state.microLab.addFile(match[1]);await state.microLab.save();return {handled:true,reply:'Aggiunto e salvato il file '+match[1]+' nel progetto aperto. Puoi dettare cosa deve contenere.'};
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?(?:ricerca|cerca|analizza)\s+(?:una\s+)?(?:persona\s+pubblica|il\s+profilo\s+pubblico\s+di|il\s+profilo\s+professionale\s+di)\s+(.{3,})$/i))) {
      state.pendingResearchQuery=match[1].trim();state.pendingResearchKind='public-person';const result=await open('fog-research',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'Ho avviato FOG RESEARCH sulle informazioni pubbliche e professionali. Le fonti sono mostrate nel rapporto.':(result?.message||'FOG RESEARCH non disponibile.')};
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?(?:ricerca approfondita|avvia ricerca su|cerca sul web|fai una ricerca su|cerca informazioni su|analizza sul web)\s+(.{3,})$/i))) {
      state.pendingResearchQuery=match[1].trim();state.pendingResearchKind='topic';const result=await open('fog-research',{surface:'foglab'});
      return {handled:true,reply:result?.ok?'FOG RESEARCH ha raccolto le fonti e preparato la sintesi.':'Ricerca non riuscita: '+(result?.message||'FOG RESEARCH non disponibile.')};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|vai in)\s+(?:il\s+)?(?:monitor\s+seriale|serial\s+monitor)[.!?]*$/i.test(value)) {
      const result=await open('fog-micro-lab',{surface:'foglab'});return {handled:true,reply:result?.ok?'FOG MICRO LAB aperto. Il monitor seriale richiede una porta USB autorizzata e sarà disponibile soltanto quando il dispositivo e il browser la espongono.':'FOG MICRO LAB non disponibile.'};
    }
    if ((match=value.match(/^(?:avvia|fai|esegui)\s+(?:un\s+)?(?:fact\s*check|verifica\s+affermazione)\s+(?:su\s+)?(.{3,})$/i))) { state.pendingResearchQuery=match[1].trim();const result=await open('fog-fact-check',{surface:'foglab'});return {handled:true,reply:result?.ok?'FOG FACT CHECK avviato. Sto confrontando l’affermazione con le fonti disponibili.':(result?.message||'FOG FACT CHECK non disponibile.')}; }
    if ((match=value.match(/^(?:confronta|compara)\s+(.+?)\s+(?:con|vs\.?|versus)\s+(.+)$/i))) { state.pendingResearchQuery=match[1].trim()+' con '+match[2].trim();const result=await open('fog-compare',{surface:'foglab'});return {handled:true,reply:result?.ok?'FOG COMPARE pronto: confronto e fonti sono nel reparto FOG LAB.':(result?.message||'FOG COMPARE non disponibile.')}; }
    if (/^(?:esegui|avvia|mostra)\s+(?:la\s+)?diagnostica\s+(?:di\s+)?(?:aether|fog\s*lab|sistema)[.!?]*$/i.test(value)) { const result=await open('fog-core',{surface:'foglab'});return {handled:true,reply:result?.ok?'AETHER CORE aperto: controllo diagnostico avviato.':(result?.message||'AETHER CORE non disponibile.')}; }
    if (/^(?:apri|mostra|attiva)\s+(?:il\s+)?documento\s+(?:ai|intelligente)[.!?]*$/i.test(value)) { const result=await open('fog-doc-ai',{surface:'foglab'});return {handled:true,reply:result?.ok?'FOG DOCUMENT AI aperto. Seleziona un documento da analizzare.':(result?.message||'FOG DOCUMENT AI non disponibile.')}; }
    const ownerModuleAliases = {
      'fog autopilot x':'agent-orchestrator','autopilot x':'agent-orchestrator',
      'fog workflow studio':'fog-workflow-studio','workflow studio':'fog-workflow-studio','workflow':'fog-workflow-studio',
      'fog hardware command':'fog-hardware-command','hardware command':'fog-hardware-command',
      'intelligence briefing':'fog-intelligence-briefing','jarvis briefing':'fog-intelligence-briefing','briefing':'fog-intelligence-briefing',
      'fog multi brain':'ai-core','multi brain':'ai-core',
      'fog memory graph':'memory-graph','memory graph':'memory-graph',
      'bot scrittura':'writer-bot','writer bot':'writer-bot','fog writer':'writer-bot',
      'morsechat bridge':'morsechat','morse chat bridge':'morsechat','morsechat':'morsechat',
      'fog predict':'fog-predict','fog reasoning lab':'reasoning-lab','reasoning lab':'reasoning-lab',
      'fog agent factory':'agent-factory','agent factory':'agent-factory',
      'fog context engine':'memory','context engine':'memory','fog self diagnostic':'watch','self diagnostic':'watch',
      'fog cad pro':'cad-lab','cad pro':'cad-lab','fog 3d scanner pro':'fog-3d-scanner-pro',
      'fog mesh repair':'fog-mesh-repair','mesh repair':'fog-mesh-repair','fog pcb studio':'fog-pcb-studio','pcb studio':'fog-pcb-studio',
      'fog electronics sim':'circuits','electronics sim':'circuits','fog physics engine':'simulator','physics engine':'simulator',
      'fog material lab':'cad-lab','material lab':'cad-lab','fog 3d print prep':'fog-3d-print-prep',
      'fog desktop pilot':'fog-desktop-pilot','desktop pilot':'fog-desktop-pilot','fog computer pilot':'fog-desktop-pilot','computer pilot':'fog-desktop-pilot','fog code factory':'development','code factory':'development',
      'fog debug pro':'development','debug pro':'development','fog git intelligence':'fog-git-intelligence','git intelligence':'fog-git-intelligence',
      'fog deploy control':'fog-deploy-control','deploy control':'fog-deploy-control','fog api tester':'fog-api-tester','api tester':'fog-api-tester',
      'fog database studio':'fog-database-studio','database studio':'fog-database-studio','fog security audit':'fog-security-audit','security audit':'fog-security-audit',
      'fog document scanner':'scanner','document scanner':'scanner','fog ocr intelligence':'scanner','ocr intelligence':'scanner',
      'fog object vision':'vision','object vision':'vision','fog video analyzer':'fog-video-analyzer','video analyzer':'fog-video-analyzer',
      'fog room mapper':'fog-room-mapper','room mapper':'fog-room-mapper','fog image forensics':'fog-image-forensics','image forensics':'fog-image-forensics',
      'fog personal manager':'personal-manager','personal manager':'personal-manager','fog calendar intelligence':'fog-calendar-intelligence','calendar intelligence':'fog-calendar-intelligence',
      'fog mail assistant':'comms','mail assistant':'comms','fog report engine':'comms','report engine':'comms',
      'fog translator live':'translation','translator live':'translation','fog workflow replay':'automation','workflow replay':'automation',
      'fog holo display':'fog-holo-display','holo display':'fog-holo-display','fog command wall':'fog-os','command wall':'fog-os','fog lab':'fog-lab','laboratorio foglabs':'fog-lab','laboratorio':'fog-lab','fog micro lab':'fog-micro-lab','micro lab':'fog-micro-lab','schematik':'fog-schematik-bridge','fog schematik':'fog-schematik-bridge','schematik bridge':'fog-schematik-bridge','fog schematik bridge':'fog-schematik-bridge','schematik builder':'fog-schematik-bridge','fog research':'fog-research','research lab':'fog-research','fog core':'fog-core','aether core':'fog-core','fog vision':'fog-vision','visual intelligence':'fog-vision','fog robotics':'fog-robotics','robotics lab':'fog-robotics','fog automation':'fog-automation','fog web scan':'fog-web-scan','web scan':'fog-web-scan','fog fact check':'fog-fact-check','fact check':'fog-fact-check','fog trend':'fog-trend','trend analysis':'fog-trend','fog link map':'fog-link-map','link map':'fog-link-map','fog document ai':'fog-doc-ai','document ai':'fog-doc-ai','fog compare':'fog-compare','fog knowledge':'fog-knowledge','knowledge library':'fog-knowledge','fog schematic':'circuits','schematic':'circuits',
      'fog smart environment':'control-room','smart environment':'control-room','fog prime emergency':'prime-emergency',
      'fog lab':'fog-lab','laboratorio foglabs':'fog-lab','fog universal search':'universal-search','universal search':'universal-search','fog activity stream':'activity-stream','activity stream':'activity-stream',
      'fog trust layer':'trust-layer','trust layer':'trust-layer','fog global radar':'radar','global radar':'radar','fog radar':'radar','radar':'radar','fog voice memory':'memory','voice memory':'memory','fog visual desktop':'fog-visual-desktop','visual desktop':'fog-visual-desktop'
    };
    // Derive spoken aliases from every professional tool loaded in the catalogue.
    const additionalProfessionalAliases = [
      'fog-agent-marketplace','fog-task-scheduler','fog-cad-sketch','fog-solid-modeler','fog-assembly-studio','fog-point-cloud','fog-material-sim','fog-digital-twin','fog-pcb-router','fog-electronics-lab','fog-ide-pro','fog-code-review','fog-test-factory','fog-api-lab','fog-architect','fog-deploy-pipeline','fog-container-lab','fog-database-visualizer','fog-version-control','fog-smart-scanner','fog-handwriting-ocr','fog-table-extractor','fog-image-compare','fog-object-tracker','fog-room-reconstruction','fog-calendar-pro','fog-meeting-assistant','fog-mail-intelligence','fog-call-assistant','fog-translation-pro','fog-document-factory','fog-video-studio','fog-audio-master','fog-3d-animation','fog-render-farm','fog-asset-manager','fog-presentation-studio','fog-device-manager','fog-remote-desktop','fog-workspace-sync','fog-plugin-studio','fog-activity-replay','fog-professional-mode-2','fog-emergency-control','fog-security-center','fog-dependency-audit','fog-report-builder','fog-data-cleaner','fog-data-science','fog-forecast-lab','fog-spreadsheet-pro','fog-graph-studio','fog-access-log','fog-network-monitor','fog-command-wall','fog-self-repair','fog-decision-engine','fog-context-memory','fog-multi-agent-team','fog-smart-environment','fog-video-indexer','fog-image-forensics','fog-document-scanner','fog-object-vision','fog-3d-print-center','fog-predict','fog-3d-scanner-pro','fog-mesh-repair','fog-3d-print-prep','fog-remote-desktop','fog-holo-display','fog-holo-display','fog-visual-desktop','fog-macro-studio','fog-ai-council-pro','fog-memory-graph-pro','fog-mesh-repair-pro','fog-assembly-studio','fog-pcb-router','fog-electronics-lab','fog-3d-print-center','fog-test-factory','fog-api-lab','fog-deploy-pipeline','fog-version-control','fog-smart-scanner','fog-handwriting-ocr','fog-table-extractor','fog-image-compare','fog-object-tracker','fog-room-reconstruction','fog-calendar-pro','fog-meeting-assistant','fog-mail-intelligence','fog-call-assistant','fog-translation-pro','fog-document-factory','fog-video-studio','fog-audio-master','fog-3d-animation','fog-asset-manager','fog-presentation-studio','fog-device-manager','fog-remote-desktop','fog-workspace-sync','fog-plugin-studio','fog-activity-replay','fog-professional-mode-2','fog-emergency-control','fog-security-center','fog-dependency-audit','fog-report-builder','fog-data-cleaner','fog-data-science','fog-forecast-lab','fog-spreadsheet-pro','fog-graph-studio','fog-access-log','fog-network-monitor','fog-command-wall','fog-self-repair','fog-decision-engine','fog-context-memory','fog-multi-agent-team','fog-smart-environment','fog-video-indexer','fog-image-forensics','fog-document-scanner','fog-object-vision','fog-3d-scanner-pro','fog-point-cloud','fog-material-sim','fog-digital-twin','fog-agent-marketplace','fog-predict','fog-multi-brain','fog-forecast-lab','fog-render-farm','fog-container-lab','fog-database-visualizer','fog-code-review','fog-architect','fog-3d-print-prep','fog-3d-print-center'
    ];
    for (const toolId of additionalProfessionalAliases) {
      const stem = normalize(toolId.replace(/^fog-/, '').replace(/-/g, ' '));
      ownerModuleAliases[stem] = 'pro-tool:' + toolId;
      ownerModuleAliases['fog ' + stem] = 'pro-tool:' + toolId;
    }
    for (const [toolId, meta] of Object.entries(window.JarvisProfessionalTools?.config || {})) {
      const stem = normalize(toolId.replace(/^fog-/, '').replace(/-/g, ' '));
      ownerModuleAliases[stem] = 'pro-tool:' + toolId;
      ownerModuleAliases['fog ' + stem] = 'pro-tool:' + toolId;
      if (meta?.[0]) ownerModuleAliases[normalize(meta[0])] = 'pro-tool:' + toolId;
    }
    const openAlias = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|avvia|esegui|entra in|vai in) (?:il |la |lo )?(.+?)[.!?]*$/i);
    if (openAlias) {
      const alias = normalize(openAlias[1]);
      const catalogModule = (window.JarvisPrimeManifest || []).find(module => {
        const voice = normalize(String(module.voice || '').replace(/^jarvis\s*[, :.!-]*\s*/i, '').replace(/^(?:apri|mostra|attiva|entra in|vai in)\s+/i, ''));
        return voice === alias || normalize(module.title || '') === alias;
      });
      if (catalogModule) {
        if (catalogModule.workspace) {
          const result = await open(catalogModule.workspace);
          return { handled:true, reply:result?.ok ? ('Apro '+(catalogModule.title||'il modulo')+' in JARVIS PRIME.') : (result?.message || 'Modulo non disponibile.') };
        }
        if (catalogModule.action && typeof window.aetherOpenPrimeModule === 'function') {
          const result = await window.aetherOpenPrimeModule(catalogModule.id);
          return { handled:true, reply:result?.ok ? ('Apro '+(catalogModule.title||'il modulo')+' in JARVIS PRIME.') : (result?.message || 'Modulo non disponibile.') };
        }
      }
      const target = ownerModuleAliases[alias];
      if (target) {
        if (String(target).startsWith('pro-tool:')) {
          const result = await open(target);
          return { handled:true, reply:result?.ok ? 'Apro lo strumento professionale richiesto.' : (result?.message || 'Strumento non disponibile.') };
        }
        if (window.JarvisProfessionalTools?.config?.[target]) {
          const result = await open('pro-tool:' + target);
          return { handled:true, reply:result?.ok ? 'Apro lo strumento professionale richiesto.' : (result?.message || 'Strumento non disponibile.') };
        }
        if (target === 'fog-predict' || target === 'fog-3d-scanner-pro' || target === 'fog-mesh-repair' || target === 'fog-pcb-studio' || target === 'fog-3d-print-prep' || target === 'fog-git-intelligence' || target === 'fog-deploy-control' || target === 'fog-api-tester' || target === 'fog-database-studio' || target === 'fog-security-audit' || target === 'fog-video-analyzer' || target === 'fog-room-mapper' || target === 'fog-image-forensics' || target === 'fog-calendar-intelligence' || target === 'fog-holo-display' || target === 'fog-visual-desktop' || target === 'fog-3d-print-prep') {
          return { handled:true, reply:'Il modulo richiede ancora un motore o un collegamento esterno.' };
        }
        if (target === 'prime-emergency') { const result=window.aetherPrimeEmergencyStop?.(); return {handled:true,reply:result?.message || 'Arresto di emergenza completato.'}; }
        const fogLabTargets=['fog-micro-lab','fog-schematik-bridge','fog-research','fog-lab','fog-core','fog-vision','fog-robotics','fog-automation','fog-web-scan','fog-fact-check','fog-trend','fog-link-map','fog-doc-ai','fog-compare','fog-knowledge'];
        const result = fogLabTargets.includes(target) ? await open(target,{surface:'foglab'}) : await window.aetherOpenPrimeModule?.(target);
        return { handled:true, reply:result?.ok ? (target==='fog-micro-lab'?'FOG MICRO LAB aperto. Puoi creare sketch, modificare sorgenti e salvare firmware.':target==='fog-research'?'FOG RESEARCH aperto. Puoi cercare sul web e analizzare le fonti.':'FOG LAB aperto.') : (result?.message || 'Il modulo richiesto non è disponibile.') };
      }
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in)\s+(?:fog\s+)?(?:scan(?:ner)?(?:\s+lab)?|scanner documenti)[.!?]*$/i.test(value)) {
      await open('scanner'); return { handled: true, reply: 'FOG SCAN LAB è pronto. Puoi caricare un documento o avviare la fotocamera.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:scansiona|scannerizza|acquisisci) (?:il )?(?:documento|foglio|pagina)[.!?]*$/i.test(value)) {
      await open('scanner'); try { await state.scanner?.startCamera?.(); return { handled:true, reply:'Scanner documento pronto. Inquadra la pagina e dimmi scatta documento.' }; } catch(error) { return { handled:true, reply:'Scanner aperto. Per avviare la fotocamera controlla i permessi del browser: '+String(error.message||error).slice(0,140) }; }
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:avvia|attiva) (?:la )?(?:fotocamera|scanner documenti|scanner)[.!?]*$/i.test(value)) {
      await open('scanner'); try { await state.scanner?.startCamera?.(); return { handled:true, reply:'Fotocamera attivata. Inquadra il documento e dimmi scatta documento.' }; } catch(error) { return { handled:true, reply:'Scanner aperto, ma la fotocamera richiede un permesso del browser: '+String(error.message||error).slice(0,140) }; }
    }
    if (/^(?:jarvis[, :.!-]*\s*)?scatta (?:una )?(?:foto|documento|scansione)[.!?]*$/i.test(value)) {
      if(state.active!=='scanner'||!state.scanner)await open('scanner');state.scanner?.capture?.();return {handled:true,reply:'Scansione acquisita. Puoi chiedermi di eseguire OCR o esportare un PDF.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:esegui|avvia) ocr[.!?]*$/i.test(value)) {
      if(state.active!=='scanner'||!state.scanner)await open('scanner');await state.scanner?.runOCR?.();return {handled:true,reply:'OCR completato. Il testo riconosciuto è disponibile in FOG SCAN LAB.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?esporta scansione (?:in )?pdf[.!?]*$/i.test(value)) {
      if(state.active!=='scanner'||!state.scanner)await open('scanner');await state.scanner?.exportPDF?.();return {handled:true,reply:'PDF della scansione esportato.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in) (?:fog )?(?:qr lab|qr scanner|scanner qr)[.!?]*$/i.test(value)) {
      await open('qr-lab');return {handled:true,reply:'FOG QR LAB è pronto. Puoi caricare un’immagine o avviare la fotocamera.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?scansiona (?:il )?(?:qr|codice)[.!?]*$/i.test(value)) {
      await open('qr-lab'); try { await state.qr?.start?.(); return { handled:true, reply:'Scanner attivo. Inquadra il codice QR.' }; } catch(error) { return { handled:true, reply:'FOG QR LAB aperto; per avviare la camera verifica i permessi: '+String(error.message||error).slice(0,140) }; }
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:avvia|attiva) (?:la )?(?:scansione qr|scanner qr|lettura codici)[.!?]*$/i.test(value)) {
      await open('qr-lab');try{await state.qr?.start?.();return {handled:true,reply:'Scanner QR attivo. Inquadra il codice.'};}catch(error){return {handled:true,reply:'FOG QR LAB aperto. Per attivare la fotocamera controlla i permessi: '+String(error.message||error).slice(0,140)};}
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:salva|archivia) (?:il )?testo ocr(?: in fog knowledge)?[.!?]*$/i.test(value)) {
      if(state.active!=='scanner'||!state.scanner)await open('scanner');await state.scanner?.saveOCR?.();return {handled:true,reply:'Testo OCR salvato nella tua Fog Knowledge.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?copia (?:il )?risultato qr[.!?]*$/i.test(value)) {
      if(state.active!=='qr-lab'||!state.qr)await open('qr-lab');await state.qr?.copyResult?.();return {handled:true,reply:'Risultato QR copiato negli appunti.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?apri link qr[.!?]*$/i.test(value)) {
      if(state.active!=='qr-lab'||!state.qr)await open('qr-lab');state.qr?.openLink?.();return {handled:true,reply:'Ho aperto il link letto dal QR su richiesta.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:ruota|gira) (?:l[’']?immagine|immagine) 90(?: gradi)?[.!?]*$/i.test(value)) {
      if(state.active!=='image-lab'||!state.imageLab)await open('image-lab');state.imageLab?.rotate?.();return {handled:true,reply:'Immagine ruotata di 90 gradi.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?specchia (?:l[’']?immagine|immagine)[.!?]*$/i.test(value)) {
      if(state.active!=='image-lab'||!state.imageLab)await open('image-lab');state.imageLab?.mirror?.();return {handled:true,reply:'Immagine specchiata.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?esporta (?:l[’']?immagine|immagine)[.!?]*$/i.test(value)) {
      if(state.active!=='image-lab'||!state.imageLab)await open('image-lab');await state.imageLab?.export?.();return {handled:true,reply:'Immagine esportata.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?unisci pdf[.!?]*$/i.test(value)) {
      if(state.active!=='pdf-lab'||!state.pdfLab)await open('pdf-lab');await state.pdfLab?.merge?.();return {handled:true,reply:'I PDF selezionati sono stati uniti.'};
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?estrai pagine ([0-9 ,\-]+) dal pdf[.!?]*$/i))) {
      if(state.active!=='pdf-lab'||!state.pdfLab)await open('pdf-lab');await state.pdfLab?.extractPages?.(match[1]);return {handled:true,reply:'Ho creato un PDF con le pagine richieste.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in) (?:fog )?image lab[.!?]*$/i.test(value)) {
      await open('image-lab');return {handled:true,reply:'FOG IMAGE LAB è pronto. Seleziona un’immagine per ridimensionarla o convertirla.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in) (?:fog )?pdf lab[.!?]*$/i.test(value)) {
      await open('pdf-lab');return {handled:true,reply:'FOG PDF LAB è pronto. Puoi unire PDF o estrarre intervalli di pagine.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in) (?:fog )?(?:converter|convertitore|unità di misura)[.!?]*$/i.test(value)) {
      await open('calc-lab');return {handled:true,reply:'FOG CONVERTER è pronto.'};
    }
    if ((match=value.match(/^(?:jarvis[, :.!-]*\s*)?converti\s+(-?\d+(?:[,.]\d+)?)\s*(mm²|cm²|m²|km²|ft²|mm2|cm2|m2|km2|ft2|m\/s|km\/h|mm|cm|m|km|in|ft|mg|g|kg|t|lb|oz|ml|l|m3|gal|mph|°c|°f|k|w|kw|mw|hp|pa|kpa|bar|psi|kib|mib|gib|kb|mb|gb|tb|b)\s+(?:in|a)\s+(mm²|cm²|m²|km²|ft²|mm2|cm2|m2|km2|ft2|m\/s|km\/h|mm|cm|m|km|in|ft|mg|g|kg|t|lb|oz|ml|l|m3|gal|mph|°c|°f|k|w|kw|mw|hp|pa|kpa|bar|psi|kib|mib|gib|kb|mb|gb|tb|b)[.!?]*$/i))) {
      const aliases={kib:'KiB',mib:'MiB',gib:'GiB',kb:'KB',mb:'MB',gb:'GB',tb:'TB',b:'B','°c':'°C','°f':'°F',k:'K',m3:'m3','m/s':'m/s','km/h':'km/h',mm2:'mm²',cm2:'cm²',m2:'m²',km2:'km²',ft2:'ft²',mph:'mph',psi:'psi',pa:'Pa',kpa:'kPa',w:'W',kw:'kW',mw:'MW',hp:'hp'};
      const src=aliases[match[2].toLowerCase()]||match[2].toLowerCase(),dst=aliases[match[3].toLowerCase()]||match[3].toLowerCase();
      const cats={mm:'Lunghezza',cm:'Lunghezza',m:'Lunghezza',km:'Lunghezza',in:'Lunghezza',ft:'Lunghezza',mg:'Massa',g:'Massa',kg:'Massa',t:'Massa',lb:'Massa',oz:'Massa',ml:'Volume',l:'Volume',m3:'Volume',gal:'Volume','m/s':'Velocità','km/h':'Velocità',mph:'Velocità','°C':'Temperatura','°F':'Temperatura',K:'Temperatura',B:'Dati digitali',KB:'Dati digitali',MB:'Dati digitali',GB:'Dati digitali',TB:'Dati digitali',KiB:'Dati digitali',MiB:'Dati digitali',GiB:'Dati digitali','mm²':'Area','cm²':'Area','m²':'Area','km²':'Area','ft²':'Area',W:'Potenza',kW:'Potenza',MW:'Potenza',hp:'Potenza',Pa:'Pressione',kPa:'Pressione',bar:'Pressione',psi:'Pressione'};
      const category=cats[src];if(!category||cats[dst]!==category)return {handled:true,reply:'Le unità indicate non appartengono alla stessa categoria.'};
      await open('calc-lab');const result=state.converter?.convert(Number(match[1].replace(',','.')),src,dst,category);return {handled:true,reply:result+' '+dst+'.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in)\s+(?:fog\s+)?cad\s*lab[.!?]*$/i.test(value)) {
      await open('cad-lab'); return { handled: true, reply: 'FOG CAD LAB è pronto. Puoi creare solidi, modificarli, salvarli o esportarli.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in)\s+(?:fog\s+)?data\s*lab[.!?]*$/i.test(value)) {
      await open('data-lab'); return { handled: true, reply: 'FOG DATA LAB è pronto. Seleziona un CSV da analizzare.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?analizza csv[.!?]*$/i.test(value)) {
      await open('data-lab'); return { handled: true, reply: 'FOG DATA LAB è pronto. Seleziona il file CSV da analizzare.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:esegui|avvia|simula)\s+(?:la\s+)?simulazione\s+(?:del\s+)?circuito(?:\s+virtuale)?[.!?]*$/i.test(value)) {
      if(!state.circuits?.simulateBuilder) await open('circuits',{surface:'foglab'});
      if(!state.circuits?.simulateBuilder) return {handled:true,reply:'Circuit Builder non disponibile.'};
      try{state.circuits.simulateBuilder();return {handled:true,reply:'Simulazione circuitale completata. Tensioni, correnti e potenze sono aggiornate nel pannello FOG CIRCUITS LAB.'};}catch(error){return {handled:true,reply:'Simulazione non completata: '+String(error.message||error)};}
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:carica|mostra)\s+esempio\s+led[.!?]*$/i.test(value)) {
      if(!state.circuits?.loadLedExample) await open('circuits',{surface:'foglab'});
      state.circuits?.loadLedExample?.();return {handled:true,reply:'Esempio LED caricato nel Circuit Builder.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra|attiva|entra in)\s+(?:fog\s+)?circuits(?:\s+lab)?[.!?]*$/i.test(value)) {
      await open('circuits'); return { handled: true, reply: 'FOG CIRCUITS LAB è pronto per i calcoli a bassa tensione.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?calcola partitore con (?:ingresso )?(\d+(?:[,.]\d+)?)\s*(?:volt|v),?\s*r1\s*(\d+(?:[,.]\d+)?)\s*(?:ohm|\u03a9),?\s*r2\s*(\d+(?:[,.]\d+)?)\s*(?:ohm|\u03a9)[.!?]*$/i))) {
      await open('circuits');if(!state.circuits?.runDivider)return {handled:true,reply:'FOG CIRCUITS LAB non è pronto.'};const n=match.slice(1,4).map(v=>Number(v.replace(',','.')));state.circuits.runDivider({v:n[0],r1:n[1],r2:n[2]});return {handled:true,reply:'Partitore calcolato. Ho aggiornato tensione di uscita, corrente e potenze.'};
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?simula circuito rc con resistenza (\d+(?:[,.]\d+)?)\s*(?:ohm|\u03a9),?\s*capacit[aà] (\d+(?:[,.]\d+)?)\s*(?:microfarad|\u03bcf|uf),?\s*tensione (\d+(?:[,.]\d+)?)\s*(?:volt|v)[.!?]*$/i))) {
      await open('circuits');if(!state.circuits?.runRC)return {handled:true,reply:'FOG CIRCUITS LAB non è pronto.'};const n=match.slice(1,4).map(v=>Number(v.replace(',','.')));state.circuits.runRC({r:n[0],c:n[1],v:n[2]});return {handled:true,reply:'Simulazione RC eseguita. La curva di carica e la costante di tempo sono aggiornate.'};
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:crea|aggiungi)\s+(?:un\s+|una\s+)?(cubo|parallelepipedo|box|sfera|cilindro|cono|toro)(?:\s+(?:nel|in)\s+(?:fog\s+)?cad\s*lab)?[.!?]*$/i))) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab');
      const types = {cubo:'box',parallelepipedo:'box',box:'box',sfera:'sphere',cilindro:'cylinder',cono:'cone',toro:'torus'};
      if (!state.cad?.addPrimitive) return { handled:true, reply:'Il motore CAD non è pronto: verifica la connessione Three.js e riprova.' };
      state.cad.addPrimitive(types[normalize(match[1])]); return { handled:true, reply:'Solido aggiunto in FOG CAD LAB.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?duplica (?:il )?solido[.!?]*$/i.test(value)) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.duplicateSelected)return {handled:true,reply:'Il motore CAD non è pronto.'};state.cad.duplicateSelected();return {handled:true,reply:'Solido duplicato.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?elimina (?:l[’']?ultimo|ultimo|il selezionato) solido[.!?]*$/i.test(value)) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.deleteSelected)return {handled:true,reply:'Il motore CAD non è pronto.'};state.cad.deleteSelected();return {handled:true,reply:'Solido eliminato.'};
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?sposta (?:il )?solido (?:di )?(-?\d+(?:[,.]\d+)?)\s*(?:millimetri|mm)\s+(a destra|a sinistra|in alto|in basso|avanti|indietro)[.!?]*$/i))) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.moveSelected)return {handled:true,reply:'Il motore CAD non è pronto.'};
      const direction={'a destra':['x',1],'a sinistra':['x',-1],'in alto':['y',1],'in basso':['y',-1],'avanti':['z',-1],'indietro':['z',1]}[match[2].toLocaleLowerCase('it-IT')];state.cad.moveSelected(direction[0],Number(match[1].replace(',','.'))*direction[1]);return {handled:true,reply:'Spostamento applicato al solido selezionato.'};
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?imposta dimensioni (?:del )?solido a (\d+(?:[,.]\d+)?)\s*(?:x|per)\s*(\d+(?:[,.]\d+)?)\s*(?:x|per)\s*(\d+(?:[,.]\d+)?)\s*(?:mm|millimetri)[.!?]*$/i))) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.setDimensions)return {handled:true,reply:'Il motore CAD non è pronto.'};state.cad.setDimensions(...match.slice(1,4).map(v=>Number(v.replace(',','.'))));return {handled:true,reply:'Dimensioni aggiornate.'};
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?cambia materiale(?: del solido)? in (ambra|oro|bronzo|sabbia|avorio|grafite)[.!?]*$/i))) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.setMaterial)return {handled:true,reply:'Il motore CAD non è pronto.'};state.cad.setMaterial(match[1]);return {handled:true,reply:'Materiale aggiornato.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?centra scena cad[.!?]*$/i.test(value)) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.frameScene)return {handled:true,reply:'Il motore CAD non è pronto.'};state.cad.frameScene();return {handled:true,reply:'Scena CAD centrata.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?salva progetto cad[.!?]*$/i.test(value)) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab');
      if (!state.cad?.saveProject) return {handled:true,reply:'Il motore CAD non è pronto.'}; await state.cad.saveProject(); return {handled:true,reply:'Progetto CAD salvato nel tuo archivio privato.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?esporta modello stl[.!?]*$/i.test(value)) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.exportSTL)return {handled:true,reply:'Il motore CAD non è pronto.'};state.cad.exportSTL();return {handled:true,reply:'Esportazione STL avviata.'};
    }
    if (/^(?:jarvis[, :.!-]*\s*)?esporta modello glb[.!?]*$/i.test(value)) {
      if (state.active !== 'cad-lab' || !state.cad) await open('cad-lab'); if(!state.cad?.exportGLB)return {handled:true,reply:'Il motore CAD non è pronto.'};await state.cad.exportGLB();return {handled:true,reply:'Modello GLB esportato.'};
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:ricorda che|ricorda|memorizza che)\s+(.{4,})$/i))) {
      await save({ kind: 'memory', title: match[1].slice(0, 80), content: match[1], meta: { source: 'voice' } });
      return { handled: true, reply: 'Informazione salvata nella tua Fog Memory privata.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:mostra|cerca in)\s+fog memory(?:\s+(.+))?$/i))) {
      const query = (match[1] || '').trim(); state.pendingMemoryQuery = query; await open('memory');
      return { handled: true, reply: query ? 'Ho cercato nella tua Fog Memory.' : 'Apro Fog Memory. Puoi cercare le informazioni archiviate.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?cerca in fog knowledge\s+(.{3,})$/i))) {
      state.pendingKnowledgeQuery = match[1].trim(); await open('knowledge');
      return { handled: true, reply: 'Ho cercato nella tua Fog Knowledge.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?salva in fog knowledge\s*[:,-]?\s*(.{8,})$/i))) {
      await save({ kind: 'knowledge', title: match[1].slice(0, 80), content: match[1], meta: { source: 'voice' } });
      return { handled: true, reply: 'Informazione archiviata in Fog Knowledge.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:avvia ricerca|cerca sul web)(?:\s+su|\s+per)?\s+(.{3,})$/i))) {
      state.pendingResearchQuery = match[1].trim(); state.pendingResearchKind='topic'; await open('fog-research',{surface:'foglab'});
      return { handled: true, reply: 'FOG RESEARCH ha avviato la ricerca e mostrato fonti e sintesi.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?avvia ricerca$/i.test(value)) {
      await open('fog-research',{surface:'foglab'}); return { handled: true, reply: 'FOG RESEARCH è pronto. Dimmi l’argomento da cercare.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:pianifica|prepara un piano per)\s+(.{8,})$/i))) {
      await list('task'); await generatePlan(match[1]);
      return { handled: true, reply: 'Piano preparato e salvato in Agent Orchestrator. Le azioni operative non sono state eseguite.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?crea automazione\s+quando dico\s+(.+?)\s+(?:apri|mostra)\s+(.+)$/i))) {
      const actionAliases = {
        'prime': 'open_prime', 'jarvis prime': 'open_prime', 'command center': 'open_prime',
        'memory': 'open_memory', 'fog memory': 'open_memory',
        'radar': 'open_radar', 'fog radar': 'open_radar',
        'design': 'open_design', 'fog design': 'open_design',
        'cad': 'open_cad', 'cad lab': 'open_cad', 'fog cad lab': 'open_cad',
        'data lab': 'open_data', 'fog data lab': 'open_data', 'circuits': 'open_circuits', 'circuits lab': 'open_circuits', 'fog circuits lab': 'open_circuits',
        'scanner': 'open_scanner', 'scan lab': 'open_scanner', 'fog scan lab': 'open_scanner', 'qr lab': 'open_qr', 'qr scanner': 'open_qr', 'fog qr lab': 'open_qr', 'image lab': 'open_image', 'fog image lab': 'open_image', 'pdf lab': 'open_pdf', 'fog pdf lab': 'open_pdf', 'converter': 'open_calc', 'fog converter': 'open_calc',
        'dev': 'open_dev', 'dev lab': 'open_dev', 'development': 'open_dev',
        '3d': 'open_3d', '3d engine': 'open_3d', 'fog 3d engine': 'open_3d',
        'ai': 'open_ai', 'ai core': 'open_ai',
        'comms': 'open_comms', 'communications': 'open_comms', 'google chat': 'open_comms',
        'dispositivi': 'open_devices', 'control room': 'open_devices', 'esp32': 'open_devices',
        'aether core': 'open_fog_core', 'fog core': 'open_fog_core', 'fog vision': 'open_fog_vision',
        'fog workflow studio': 'open_fog_workflows', 'workflow studio': 'open_fog_workflows',
        'fog hardware command': 'open_fog_hardware', 'hardware command': 'open_fog_hardware',
        'fog module readiness': 'open_fog_readiness', 'controllo moduli': 'open_fog_readiness', 'controllo finale moduli': 'open_fog_readiness',
        'intelligence briefing': 'open_fog_briefing', 'jarvis briefing': 'open_fog_briefing',
      'fog module readiness': 'open_fog_readiness', 'controllo moduli': 'open_fog_readiness', 'controllo finale moduli': 'open_fog_readiness',
        'fog robotics': 'open_fog_robotics', 'fog automation': 'open_fog_automation', 'fog research': 'open_fog_research',
        'micro lab': 'open_fog_micro', 'fog micro lab': 'open_fog_micro', 'fog xray': 'open_fog_xray',
        'web scan': 'open_fog_web_scan', 'fact check': 'open_fog_fact_check', 'trend': 'open_fog_trend', 'link map': 'open_fog_link_map', 'document ai': 'open_fog_doc_ai', 'compare': 'open_fog_compare', 'fog knowledge': 'open_fog_knowledge',
        'stato': 'check_status', 'sistema': 'check_status', 'stato sistema': 'check_status'
      };
      const action = actionAliases[normalize(match[2])];
      if (!action || !ALLOWED_AUTOMATIONS[action]) return { handled: true, reply: 'Quell’azione non è inclusa nella lista di automazioni consentite.' };
      await save({ kind: 'automation', title: match[1].slice(0, 100), content: match[1].trim(), meta: { action, enabled: true } });
      state.automationCacheUntil = 0;
      return { handled: true, reply: 'Automazione creata. Quando dirai “' + match[1].trim() + '”, eseguirò soltanto l’azione autorizzata ' + ALLOWED_AUTOMATIONS[action] + '.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?esegui automazione\s+(.+)$/i))) {
      const trigger = normalize(match[1]); const items = await list('automation');
      const item = items.find(row => normalize(row.title) === trigger || normalize(row.content) === trigger);
      if (!item) return { handled: true, reply: 'Non trovo un’automazione con quel nome.' };
      await executeAutomation(item); return { handled: true, reply: 'Automazione ' + item.title + ' eseguita.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:esporta|scarica) (?:il )?backup(?: prime)?$/i.test(value)) {
      await exportBackup(); return { handled: true, reply: 'Backup PRIME esportato nel browser.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:avvia|esegui|apri) (?:la )?simulazione(?: oscillatore)?$/i))) {
      await open('simulator'); return { handled: true, reply: 'Fog Simulator è pronto. Il modello massa-molla è stato aperto.' };
    }
    if ((match = value.match(/^(?:jarvis[, :.!-]*\s*)?(?:crea|apri) (?:una )?(?:tavola|progetto grafico)(?: chiamata| dal titolo)?\s*(.*)$/i))) {
      state.pendingDesignTitle = (match[1] || 'FOGLABS').trim().slice(0, 80) || 'FOGLABS';
      await open('design'); return { handled: true, reply: 'Fog Design è aperto con la tavola iniziale. Puoi modificare forme, testo e colore.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:mostra|apri)\s+(?:lo stato|diagnostica) del sistema$/i.test(value)) {
      await open('watch'); return { handled: true, reply: 'Apro Fog Watch con lo stato dei servizi.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?(?:apri|mostra)\s+fog knowledge$/i.test(value)) { await open('knowledge'); return { handled: true, reply: 'Apro Fog Knowledge.' }; }
    return { handled: false };
  }
  function closeSurface(surface) {
    if (surface && state.surface !== surface) return;
    if(state.active==='fog-desktop-pilot'){try{void window.JarvisComputerPilot?.stop?.('Sezione Computer Pilot chiusa');}catch{}}
    if (state.hardware?.stop) { try { void state.hardware.stop(); } catch {} state.hardware = null; }
    state.workflowSuggest = null; state.briefingGenerate = null; state.schematik = null;
    if (state.cad?.dispose) { try { state.cad.dispose(); } catch {} state.cad = null; }
    if (state.morsechat?.dispose) { try { state.morsechat.dispose(); } catch {} state.morsechat = null; }
    if (state.exploded?.dispose) { try { state.exploded.dispose(); } catch {} state.exploded = null; }
    for (const key of ['scanner','qr','imageLab','pdfLab']) { try { state[key]?.dispose?.(); } catch {} state[key] = null; }
    const panel = $('primeWorkspacePanel');
    if (panel) panel.hidden = true;
    state.active = ''; state.microLab = null; state.research = null; state.circuits = null; state.circuitBuilder = null;
  }
  function isPrimeVoiceIntent(text) {
    const raw=String(text||'').trim().replace(/^(?:aether|jarvis)[, :.!-]*\s*/i,'');
    const directPatterns=[
      /^(?:attiva|avvia|apri|usa)\s+(?:il\s+)?(?:fog\s+)?game\s+tracker(?:\s+.{2,})?[.!?]*$|^(?:traccia|monitora|segui)\s+(?:gli\s+)?obiettivi?(?:\s+(?:del\s+)?(?:gioco|videogioco))(?:\s+.{2,})?[.!?]*$|^osserva\s+(?:il\s+)?(?:mio\s+)?gioco(?:\s+.{2,})?[.!?]*$/i,
      /^(?:(?:apri|avvia)\s+minecraft(?:\s+e\s+gioca(?:\s+a)?\s+minecraft)?|gioca(?:\s+a)?\s+minecraft)(?:\s+.{2,})?[.!?]*$/i,
      /^(?:controlla|usa|gestisci|pilota)\s+(?:il\s+)?(?:mio\s+)?(?:pc|computer)(?:\s+(?:per|e)\s+.{3,})?[.!?]*$/i,
      /^(?:usa|avvia|apri)\s+schematik(?:\s+per\s+.{3,})?[.!?]*$/i,
      /^(?:crea|programma|progetta|genera|scrivi|sviluppa)\s+.{4,}\s+(?:tramite|con|usando)\s+schematik[.!?]*$/i,
      /^(?:crea|programma|progetta|genera|scrivi|sviluppa)\s+(?:in\s+)?c\+\+\s+(?:tramite|con|usando)\s+schematik(?:\s+per)?(?:\s+.{3,})?[.!?]*$/i,
      /^(?:crea|inizia)\s+(?:un\s+)?(?:nuovo\s+)?progetto\s+(?:per\s+)?(?:esp32(?:[- ]s3)?|t[- ]?embed|arduino\s+uno|arduino\s+mega|rp2040|raspberry\s+pi\s+pico|mbot|microcontrollore)(?:\s+(?:chiamato|dal\s+nome))?\s+.+[.!?]*$/i,
      /^(?:genera|scrivi|prepara|modifica|aggiorna|correggi)\s+(?:il\s+)?(?:codice|programma|sketch|firmware)(?:\s+arduino)?(?:\s+per)?\s+.{3,}[.!?]*$/i,
      /^(?:salva|archivia)\s+(?:il\s+)?progetto\s+(?:micro|microcontrollore|firmware|arduino)[.!?]*$/i,
      /^(?:controlla|verifica)\s+(?:il\s+)?codice\s+(?:micro|microcontrollore|firmware)[.!?]*$/i,
      /^(?:esporta|scarica)\s+(?:il\s+)?progetto\s+(?:micro|microcontrollore|firmware|arduino)[.!?]*$/i,
      /^(?:aggiungi|crea)\s+(?:un\s+)?file\s+[a-z0-9_./-]+\.(?:ino|cpp|c|h|hpp|yaml|yml|json|md|txt|ini)[.!?]*$/i,
      /^(?:spiega|descrivi)\s+(?:il\s+)?(?:codice|firmware|sketch)(?:\s+attivo)?[.!?]*$/i,
      /^(?:seleziona|apri|passa a)\s+(?:il\s+)?file\s+[a-z0-9_./-]+\.(?:ino|cpp|c|h|hpp|yaml|yml|json|md|txt|ini)[.!?]*$/i,
      /^(?:apri|carica)\s+(?:il\s+)?progetto\s+(?:firmware\s+)?[a-z0-9 _.-]{2,}[.!?]*$/i,
      /^(?:elenca|mostra)\s+(?:i\s+)?progetti\s+(?:microcontrollore|firmware|arduino)[.!?]*$/i,
      /^(?:ricerca|cerca|analizza)\s+(?:una\s+)?(?:persona\s+pubblica|il\s+profilo\s+pubblico\s+di|il\s+profilo\s+professionale\s+di)\s+.{3,}[.!?]*$/i,
      /^(?:prepara|genera|mostra)\s+(?:il\s+)?(?:briefing|rapporto di sistema)(?:\s+(?:intelligence|di sistema))?[.!?]*$/i,
      /^(?:crea|imposta|prepara)\s+(?:un\s+)?workflow(?:\s+per)?\s+.{3,180}$/i,
      /^avvia ricerca[.!?]*$/i,
      /^(?:ricerca approfondita|avvia ricerca su|cerca sul web|fai una ricerca su|cerca informazioni su|analizza sul web)\s+.{3,}[.!?]*$/i,
      /^(?:salva|archivia)\s+(?:(?:l[’']?ultimo|ultimo)\s+)?rapporto\s+(?:di\s+)?ricerca[.!?]*$/i,
      /^(?:mostra|leggi|riepiloga)\s+(?:le\s+)?fonti\s+(?:(?:dell[’']?ultima|ultima)\s+)?ricerca[.!?]*$/i,
      /^(?:riassumi|leggi)\s+(?:(?:l[’']?ultima|ultima)\s+)?ricerca[.!?]*$/i,
      /^(?:apri|mostra|vai in)\s+(?:il\s+)?(?:monitor\s+seriale|serial\s+monitor)[.!?]*$/i,
      /^(?:calcola)\s+partitore\s+con\s+.+$/i,
      /^simula\s+circuito\s+rc\s+con\s+.+$/i,
      /^(?:esegui|avvia|simula)\s+(?:la\s+)?simulazione\s+(?:del\s+)?circuito(?:\s+virtuale)?[.!?]*$/i,
      /^(?:carica|mostra)\s+esempio\s+led[.!?]*$/i,
      /^(?:avvia|fai|esegui)\s+(?:un\s+)?(?:fact\s*check|verifica\s+affermazione)\s+(?:su\s+)?(.{3,})[.!?]*$/i,
      /^(?:confronta|compara)\s+.{3,}\s+(?:con|vs\.?|versus)\s+.{2,}$/i,
      /^(?:esegui|avvia|mostra)\s+(?:la\s+)?diagnostica\s+(?:di\s+)?(?:aether|fog\s*lab|sistema)[.!?]*$/i,
      /^(?:apri|mostra|attiva)\s+(?:il\s+)?documento\s+(?:ai|intelligente)[.!?]*$/i,
    ];
    if(directPatterns.some(pattern=>pattern.test(raw)))return true;
    if(/^(?:(?:apri|mostra|visualizza|vai (?:a|alla))\s+(?:(?:la|il)\s+)?(?:(?:pagina|sito)\s+(?:di\s+)?)?morse\s*chat(?:\s+bridge)?|(?:invia|trasmetti|manda)\s+.+?\s+(?:su|in)\s+morse\s*chat|(?:invia|trasmetti|manda)(?:\s+il)?\s+messaggio(?:\s+(?:su|in)\s+morse\s*chat)?)[.!?]*$/i.test(raw))return true;
    const m = raw.match(/^(?:apri|mostra|attiva|avvia|esegui|entra in|vai in) (?:il |la |lo )?(.+?)[.!?]*$/i);
    if (!m) return false;
    const alias = normalize(m[1]);
    if ((window.JarvisPrimeManifest || []).some(module => {
      const voice = normalize(String(module.voice || '').replace(/^jarvis\s*[, :.!-]*\s*/i, '').replace(/^(?:apri|mostra|attiva|entra in|vai in)\s+/i, ''));
      return voice === alias || normalize(module.title || '') === alias;
    })) return true;
    if (['jarvis prime','prime command center','command center','centro di comando','mission control'].includes(alias)) return true;
    if (['fog autopilot x','autopilot x','fog multi brain','multi brain','fog memory graph','memory graph','fog reasoning lab','reasoning lab','fog agent factory','agent factory','fog context engine','context engine','fog self diagnostic','self diagnostic','fog cad pro','cad pro','fog electronics sim','electronics sim','fog physics engine','physics engine','fog personal manager','personal manager','fog universal search','universal search','fog activity stream','activity stream','fog trust layer','trust layer','fog global radar','global radar','fog voice memory','voice memory','fog visual desktop','visual desktop','bot scrittura','writer bot','fog writer','morsechat bridge','morse chat bridge','morsechat','fog lab','fog labs','laboratorio foglabs','fog micro lab','micro lab','schematik','fog schematik','schematik bridge','fog schematik bridge','schematik builder','fog research','research lab','fog core','aether core','fog vision','visual intelligence','fog robotics','robotics lab','fog automation','fog web scan','web scan','fog fact check','fact check','fog trend','trend analysis','fog link map','link map','fog document ai','document ai','fog compare','fog knowledge','knowledge library','fog schematic','schematic'].includes(alias)) return true;
    for (const [id, meta] of Object.entries(window.JarvisProfessionalTools?.config || {})) {
      const stem = normalize(id.replace(/^fog-/, '').replace(/-/g, ' '));
      if (alias === stem || alias === 'fog ' + stem || alias === normalize(meta?.[0] || '')) return true;
    }
    return false;
  }
  window.JarvisPrimeWorkspace = { open, closeSurface, handleVoiceCommand, isPrimeVoiceIntent, runVoiceAutomation, list, save, ownerFetch, exportBackup, parseDelimited, canOpenTarget: canOpenWorkspaceTarget };
})();
