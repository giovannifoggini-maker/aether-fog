// JARVIS PRIME 3D viewer boot gate — release 5.18.4.
// This page never reads owner credentials from localStorage. The Command Center
// obtains a 120-second server-signed ticket and passes it in the URL fragment.
window.__viewerOwnerReady = (async () => {
  const gate = document.querySelector('#ownerGate');
  const message = gate?.querySelectorAll('p')?.[1];
  const show = (text) => { if (message) message.textContent = text; };
  try {
    const params = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    const ticket = params.get('ticket') || '';
    if (ticket) history.replaceState(null, document.title, location.pathname + location.search);
    if (!ticket) {
      show('Autorizzazione temporanea mancante. Apri JARVIS PRIME e seleziona nuovamente APRI 3D VIEWER.');
      return false;
    }
    const response = await fetch('/api/owner/viewer-ticket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ ticket }),
      cache: 'no-store',
      credentials: 'same-origin'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.authorized !== true || data.purpose !== 'viewer3d') {
      show(data.error || 'Autorizzazione 3D non valida. Riapri il visualizzatore dal Command Center.');
      return false;
    }
    document.body.classList.add('owner-viewer-ready');
    if (gate) gate.style.display = 'none';
    return true;
  } catch (error) {
    show('Verifica proprietario non raggiungibile: ' + String(error?.message || error).slice(0, 180) + '. Riprova dal Command Center.');
    return false;
  }
})();
