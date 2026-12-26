/* JARVIS PRIME 5.29.9 — local device optimization; never changes identity, roles or permissions. */
(() => {
  'use strict';
  const STORAGE_KEY = 'jarvis.device.optimization.v1';
  const root = document.documentElement;
  const $ = id => document.getElementById(id);

  function readSavedMode() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return ['auto', 'lite', 'full'].includes(value) ? value : 'full';
    } catch { return 'full'; }
  }
  function deviceInfo() {
    const memory = Number(navigator.deviceMemory) || 0;
    const cores = Number(navigator.hardwareConcurrency) || 0;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    const effectiveType = String(connection?.effectiveType || '').toLowerCase();
    const saveData = connection?.saveData === true;
    const compact = !!(window.matchMedia?.('(max-width: 720px), (pointer: coarse)').matches);
    const constrainedNetwork = saveData || ['slow-2g', '2g'].includes(effectiveType);
    const lowMemoryOrCpu = (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4);
    const liteRecommended = lowMemoryOrCpu || constrainedNetwork;
    return {
      memory, cores, effectiveType, saveData, compact, constrainedNetwork, lowMemoryOrCpu,
      recommendation: liteRecommended ? 'lite' : 'balanced',
      reasons: [
        lowMemoryOrCpu ? 'hardware con memoria o CPU limitata' : '',
        constrainedNetwork ? 'connessione con risparmio dati o banda ridotta' : '',
        compact ? 'interfaccia touch/compatta' : ''
      ].filter(Boolean)
    };
  }
  function effectiveFor(savedMode) {
    if (savedMode === 'lite' || savedMode === 'balanced') return savedMode;
    if (savedMode === 'auto') return deviceInfo().recommendation;
    return 'full';
  }
  function formatMemory(info) { return info.memory ? `circa ${info.memory} GB` : 'non esposta dal browser'; }
  function formatCores(info) { return info.cores ? `${info.cores} thread logici` : 'non esposti dal browser'; }
  function updateFacts() {
    const info = deviceInfo();
    if ($('deviceOptMemory')) $('deviceOptMemory').textContent = formatMemory(info);
    if ($('deviceOptCpu')) $('deviceOptCpu').textContent = formatCores(info);
    if ($('deviceOptScreen')) $('deviceOptScreen').textContent = `${Math.max(1, Math.round(window.innerWidth))} × ${Math.max(1, Math.round(window.innerHeight))}`;
    if ($('deviceOptNetwork')) $('deviceOptNetwork').textContent = info.saveData ? 'risparmio dati attivo' : (info.effectiveType || 'non rilevata');
    if ($('deviceOptRecommendation')) $('deviceOptRecommendation').textContent = info.recommendation === 'lite' ? 'LEGGERO' : 'BILANCIATO';
    return info;
  }
  function updateButton() {
    const button = $('deviceOptimizeBtn');
    if (!button) return;
    const mode = root.dataset.deviceMode || 'full';
    const active = mode !== 'full';
    button.dataset.active = active ? 'true' : 'false';
    button.textContent = active ? (mode === 'lite' ? 'OTTIMIZZATO · LEGGERO' : 'OTTIMIZZATO') : 'OTTIMIZZA DISPOSITIVO';
    button.setAttribute('aria-label', active ? `Ottimizzazione dispositivo attiva: profilo ${mode}. Apri impostazioni.` : 'Ottimizza il dispositivo');
    button.setAttribute('aria-expanded', $('deviceOptimizationModal')?.classList.contains('open') ? 'true' : 'false');
  }
  function applyMode(savedMode, options = {}) {
    const allowed = ['auto', 'lite', 'full'];
    if (!allowed.includes(savedMode)) savedMode = 'full';
    if (options.remember !== false) {
      try { localStorage.setItem(STORAGE_KEY, savedMode); } catch { /* session-only fallback */ }
    }
    const mode = effectiveFor(savedMode);
    root.dataset.deviceMode = mode;
    updateButton();
    window.dispatchEvent(new CustomEvent('aether:device-profile-change', {
      detail: { mode, savedMode, device: deviceInfo(), accountUnaffected: true }
    }));
    const label = mode === 'lite' ? 'LEGGERO' : mode === 'balanced' ? 'BILANCIATO' : 'COMPLETO';
    const status = $('deviceOptStatus');
    if (status) status.textContent = mode === 'full'
      ? 'Profilo completo ripristinato. Account, moduli e permessi non sono stati modificati.'
      : `Profilo ${label} attivo. Ridotti effetti grafici e carico di rendering; funzioni, reparti, account e autorizzazioni restano disponibili.`;
    return mode;
  }
  function openModal() {
    updateFacts();
    const saved = readSavedMode();
    const mode = root.dataset.deviceMode || 'full';
    const status = $('deviceOptStatus');
    if (status) {
      const profileName = mode === 'lite' ? 'LEGGERO' : mode === 'balanced' ? 'BILANCIATO' : 'COMPLETO';
      status.textContent = `Profilo attuale: ${profileName}. Il profilo consigliato è ${deviceInfo().recommendation === 'lite' ? 'LEGGERO' : 'BILANCIATO'}. La modalità è salvata su questo dispositivo e non è collegata all’account ${saved === 'auto' ? ' (rilevamento automatico)' : ''}.`;
    }
    $('deviceOptimizationModal')?.classList.add('open');
    updateButton();
    $('closeDeviceOptimization')?.focus();
  }
  function closeModal() {
    $('deviceOptimizationModal')?.classList.remove('open');
    updateButton();
    $('deviceOptimizeBtn')?.focus();
  }

  // Apply a saved preference before the user interacts with the page.
  const initialMode = readSavedMode();
  root.dataset.deviceMode = effectiveFor(initialMode);

  $('deviceOptimizeBtn')?.addEventListener('click', openModal);
  $('closeDeviceOptimization')?.addEventListener('click', closeModal);
  $('deviceOptimizationModal')?.addEventListener('click', event => {
    if (event.target === $('deviceOptimizationModal')) closeModal();
  });
  $('applyRecommendedDeviceMode')?.addEventListener('click', () => {
    const mode = applyMode('auto');
    const name = mode === 'lite' ? 'LEGGERO' : 'BILANCIATO';
    const status = $('deviceOptStatus');
    if (status) status.textContent = `Profilo consigliato ${name} attivato. JARVIS manterrà tutte le funzioni e ridurrà il lavoro grafico in base alle capacità rilevate. Impostazione automatica salvata su questo dispositivo.`;
    updateFacts();
  });
  $('applyLiteDeviceMode')?.addEventListener('click', () => {
    applyMode('lite');
    const status = $('deviceOptStatus');
    if (status) status.textContent = 'Risparmio massimo attivo: rendering ridotto, 3D alleggerito ed effetti superflui disattivati. Microfono, voce, AI, telecamera, moduli, account e permessi restano disponibili.';
  });
  $('restoreFullDeviceMode')?.addEventListener('click', () => {
    applyMode('full');
    const status = $('deviceOptStatus');
    if (status) status.textContent = 'Profilo completo ripristinato. Nessun account o permesso è stato modificato.';
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('deviceOptimizationModal')?.classList.contains('open')) closeModal();
  });
  window.addEventListener('resize', () => {
    if ($('deviceOptimizationModal')?.classList.contains('open')) updateFacts();
  }, { passive: true });
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY) applyMode(readSavedMode(), { remember: false });
  });
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  connection?.addEventListener?.('change', () => {
    if (readSavedMode() === 'auto') applyMode('auto', { remember: false });
  });

  window.aetherDeviceOptimization = Object.freeze({
    key: STORAGE_KEY,
    get mode() { return root.dataset.deviceMode || 'full'; },
    get savedMode() { return readSavedMode(); },
    detect: deviceInfo,
    apply: applyMode,
    open: openModal
  });
  updateButton();
  window.dispatchEvent(new CustomEvent('aether:device-profile-change', {
    detail: { mode: root.dataset.deviceMode || 'full', savedMode: initialMode, device: deviceInfo(), accountUnaffected: true }
  }));
})();
