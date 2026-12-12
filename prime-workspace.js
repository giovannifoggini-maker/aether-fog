(() => {
  'use strict';
  const PROFILE_KEY = 'foglabs.jarvis.profile.v1';
  const AI_PROFILES_KEY = 'aether.cloud.ai.profiles.v2';
  const AI_ACTIVE_KEY = 'aether.cloud.ai.active.v2';
  const $ = (id) => document.getElementById(id);
  const state = { active: '', items: [], panel: null, working: false, pendingRadarQuery: '', pendingMemoryQuery: '', pendingKnowledgeQuery: '', pendingDesignTitle: '', automationCache: [], automationCacheUntil: 0 };
  const MODULES = {
    'agent-orchestrator': ['AGENT ORCHESTRATOR', 'Pianifica attività in passi verificabili. Le azioni esterne richiedono un modulo autorizzato.'],
    memory: ['FOG MEMORY', 'Memoria proprietaria persistente su D1. Non inserire password o chiavi: usa FOG VAULT.'],
    radar: ['FOG RADAR', 'Ricerca web esplicita, con risultati e collegamenti alle fonti.'],
    knowledge: ['FOG KNOWLEDGE', 'Archivio privato di note e documenti testuali con ricerca locale sul contenuto archiviato.'],
    automation: ['FOG AUTOMATION', 'Automazioni vocali basate soltanto su azioni consentite e verificabili.'],
    vault: ['FOG VAULT', 'Archivio cifrato lato browser. Il server conserva soltanto il testo cifrato.'],
    backup: ['FOG BACKUP', 'Esportazione e ripristino dei dati PRIME salvati in D1.'],
    simulator: ['FOG SIMULATOR', 'Simulatore numerico di oscillatore massa-molla smorzato.'],
    design: ['FOG DESIGN', 'Tavola vettoriale SVG con forme, testo, anteprima ed esportazione.'],
    network: ['FOG NETWORK', 'Diagnostica della connessione del browser e dei servizi AETHER; non esegue scansioni LAN.'],
    watch: ['FOG WATCH', 'Controllo su richiesta della sessione e dei servizi configurati.'],
    'fog-os': ['FOG OS', 'Pannello unificato per lo stato e l’apertura dei moduli proprietari.']
  };
  const ALLOWED_AUTOMATIONS = {
    open_prime: 'Apri JARVIS PRIME', open_memory: 'Apri FOG MEMORY', open_radar: 'Apri FOG RADAR',
    open_design: 'Apri FOG DESIGN', open_dev: 'Apri DEV LAB', open_3d: 'Apri FOG 3D ENGINE',
    open_ai: 'Apri AI CORE', open_comms: 'Apri COMMUNICATIONS', open_devices: 'Apri CONTROL ROOM',
    check_status: 'Controlla stato sistema'
  };
  const MODULE_ACTIONS = {
    open_prime: 'mission-control', open_memory: 'memory', open_radar: 'radar', open_design: 'design',
    open_dev: 'development', open_3d: 'three-d', open_ai: 'ai-core', open_comms: 'comms',
    open_devices: 'control-room', check_status: 'watch'
  };

  function profile() { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch { return null; } }
  async function ownerFetch(path, options = {}) {
    const p = profile();
    if (!p || p.role !== 'owner' || !p.sessionToken) throw new Error('Accesso riservato al profilo proprietario verificato.');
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
    b.addEventListener('click', () => Promise.resolve(fn()).catch(error => notice(error.message, true)));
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
    let panel = $('primeWorkspacePanel'); if (panel) return panel;
    const host = $('primeModuleGroups'); if (!host) throw new Error('Pannello PRIME non disponibile.');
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
      .prime-workspace-chart{width:100%;height:auto;background:#080a0d;border:1px solid rgba(255,177,59,.12)}.prime-workspace-step{display:flex;align-items:flex-start;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06);color:#cbbda7;font:11px/1.4 Segoe UI,Arial,sans-serif}.prime-workspace-step input{margin-top:2px}
      @media(max-width:600px){.prime-workspace-panel{padding:12px}.prime-workspace-head{flex-direction:column}}
    `;
    document.head.append(style); host.after(panel); state.panel = panel; return panel;
  }
  function beginPanel(id) {
    if (!MODULES[id]) throw new Error('Modulo PRIME non riconosciuto.');
    const panel = addPanel(); panel.replaceChildren(); panel.hidden = false; state.active = id;
    const head = el('header', { class: 'prime-workspace-head' });
    const title = el('div'); title.append(el('h3', {}, MODULES[id][0]), el('p', {}, MODULES[id][1]));
    head.append(title, button('CHIUDI MODULO', () => { panel.hidden = true; state.active = ''; })); panel.append(head);
    const noticeBox = el('div', { id: 'primeWorkspaceNotice', class: 'prime-workspace-notice', hidden: true }); panel.append(noticeBox);
    const body = el('div', { id: 'primeWorkspaceBody' }); panel.append(body);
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
  async function executeAutomation(item) {
    if (!item || item.meta?.enabled === false) throw new Error('Automazione disattivata.');
    const target = MODULE_ACTIONS[item.meta?.action]; if (!target) throw new Error('Azione non autorizzata.');
    if (target === 'watch') return open('watch');
    if (target === 'mission-control') return window.aetherOpenPrimeConsole?.();
    return window.aetherOpenPrimeModule?.(target);
  }
  async function open(id) {
    const p = profile(); if (!p || p.role !== 'owner' || !p.sessionToken) throw new Error('JARVIS PRIME è riservato al proprietario.');
    await ownerFetch('/api/owner/status');
    const body = beginPanel(id); state.working = true;
    try {
      if (id === 'agent-orchestrator') await renderOrchestrator(body);
      else if (id === 'memory' || id === 'knowledge') await renderMemory(body, id);
      else if (id === 'radar') await renderRadar(body);
      else if (id === 'automation') await renderAutomation(body);
      else if (id === 'vault') await renderVault(body);
      else if (id === 'backup') await renderBackup(body);
      else if (id === 'simulator') await renderSimulator(body);
      else if (id === 'design') await renderDesign(body);
      else if (id === 'network') await renderNetwork(body);
      else if (id === 'watch') await renderWatch(body);
      else if (id === 'fog-os') await renderOS(body);
      else throw new Error('Modulo workspace non implementato.');
      window.dispatchEvent(new CustomEvent('aether:prime-module-opened', { detail: { id } }));
      return { ok: true, message: MODULES[id][0] + ' aperto.' };
    } catch (error) { notice(error.message, true); return { ok: false, message: error.message }; }
    finally { state.working = false; }
  }
  function normalize(value) { return String(value || '').toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  async function runVoiceAutomation(text) {
    const p = profile();
    if (!p || p.role !== 'owner' || !p.sessionToken) return null;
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
    const phrase = normalize(text).replace(/^jarvis /, '').trim();
    const item = state.automationCache.find(row => {
      const trigger = normalize(row.content);
      return row.meta?.enabled !== false && trigger.length >= 4 && (phrase === trigger || phrase.startsWith(trigger + ' '));
    });
    if (!item) return null;
    const result = await executeAutomation(item);
    if (result?.ok === false) throw new Error(result.message || 'Automazione non completata.');
    return item;
  }
  async function handleVoiceCommand(text) {
    const value = String(text || '').trim(); let match;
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
      state.pendingRadarQuery = match[1].trim(); await open('radar');
      return { handled: true, reply: 'Ho avviato Fog Radar e mostrato i risultati della ricerca.' };
    }
    if (/^(?:jarvis[, :.!-]*\s*)?avvia ricerca$/i.test(value)) {
      await open('radar'); return { handled: true, reply: 'Fog Radar è pronto. Dimmi l’argomento da cercare.' };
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
        'dev': 'open_dev', 'dev lab': 'open_dev', 'development': 'open_dev',
        '3d': 'open_3d', '3d engine': 'open_3d', 'fog 3d engine': 'open_3d',
        'ai': 'open_ai', 'ai core': 'open_ai',
        'comms': 'open_comms', 'communications': 'open_comms', 'google chat': 'open_comms',
        'dispositivi': 'open_devices', 'control room': 'open_devices', 'esp32': 'open_devices',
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
  window.JarvisPrimeWorkspace = { open, handleVoiceCommand, runVoiceAutomation, list, save, ownerFetch, exportBackup };
})();
