import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const publicDir = path.join(root, 'public');
const required = ['index.html', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'favicon.ico', 'viewer3d.html', 'viewer3d-auth.js', 'prime-workspace.js', 'schematik-bridge.js', 'fog-circuit-solver.js', 'prime-professional-tools.js', 'prime-project-studio.js', 'phone-camera.html', 'decoder-core.js', 'morse-worklet.js', 'device-optimization.css', 'device-optimization.js', '_headers'];
const failures = [];

for (const name of required) {
  try {
    const [source, published] = await Promise.all([
      readFile(path.join(root, name)),
      readFile(path.join(publicDir, name))
    ]);
    if (!source.equals(published)) failures.push(`${name}: public/${name} non è sincronizzato con ${name}`);
  } catch (error) {
    failures.push(`${name}: file mancante (${error.message})`);
  }
}

for (const name of ['_middleware.js', 'api/ai/prompts.js', 'api/ai/chat.js', 'api/ai/horde/models.js', 'api/ai/transcribe.js', 'api/memory.js', 'api/research.js', 'api/radio/search.js', 'api/radio/click.js', 'api/radio/stream.js', 'api/profile/register.js', 'api/gmail/status.js', 'api/gmail/send.js', 'api/gmail/_oauth.js', 'api/gmail/oauth/start.js', 'api/gmail/oauth/callback.js', 'api/gmail/oauth/status.js', 'api/gmail/messages.js', 'api/gmail/drafts.js', 'api/gmail/send-api.js', 'api/google-chat/status.js', 'api/google-chat/send.js', 'api/google-chat/events.js', 'api/ai/vision.js', 'api/ai/vision-models.js', 'api/ai/elevenlabs.js', 'api/owner/status.js', 'api/owner/manifest.js', 'api/owner/health.js', 'api/owner/viewer-ticket.js', 'api/owner/workspace.js', 'api/owner/remote-camera.js', 'api/schematik.js']) {
  try { await stat(path.join(root, 'functions', name)); }
  catch { failures.push(`Pages Function mancante: functions/${name}`); }
}

try {
  const headers = await readFile(path.join(publicDir, '_headers'), 'utf8');
  if (!/Permissions-Policy:.*serial=\(self\)/i.test(headers)) failures.push('public/_headers: serial=(self) non abilitato');
  if (!/Permissions-Policy:.*display-capture=\(self\)/i.test(headers)) failures.push('public/_headers: display-capture=(self) non abilitato per ricezione audio MorseChat');
  for (const host of ['cas-server.xethub.hf.co','cas-server.xethub-eu.hf.co','transfer.xethub.hf.co','transfer.xethub-eu.hf.co','us.aws.cdn.hf.co','us.gcp.cdn.hf.co','cdn-lfs-us-1.hf.co','cdn-lfs-eu-1.hf.co']) {
    if (!headers.includes(host)) failures.push(`public/_headers: host Hugging Face mancante (${host})`);
  }
} catch { /* Missing headers already reported above. */ }

try { await stat(path.join(root, 'migrations/0003_google_integrations.sql')); } catch { failures.push('Migrazione D1 mancante: migrations/0003_google_integrations.sql'); }
try { await stat(path.join(root, 'migrations/0004_google_chat_ai_profile.sql')); } catch { failures.push('Migrazione D1 mancante: migrations/0004_google_chat_ai_profile.sql'); }
try { await stat(path.join(root, 'migrations/0006_remote_camera.sql')); } catch { failures.push('Migrazione D1 mancante: migrations/0006_remote_camera.sql'); }
try { await stat(path.join(root, 'migrations/0007_remote_video_review.sql')); } catch { failures.push('Migrazione D1 mancante: migrations/0007_remote_video_review.sql'); }

const html = await readFile(path.join(root, 'index.html'), 'utf8').catch(() => '');
const usbBlock = html.slice(html.indexOf("$('espUsbFlash').addEventListener"), html.indexOf("function ensureSignoreVocative"));
if (!usbBlock.includes('navigator.serial.requestPort()')) failures.push('Flash USB: richiesta Web Serial non trovata');
if (usbBlock.includes('esp32RequireLocal()')) failures.push('Flash USB: è ancora richiesto il server desktop locale');
if (!usbBlock.includes('window.isSecureContext')) failures.push('Flash USB: manca il controllo del contesto HTTPS sicuro');

if (failures.length) {
  console.error('CHECK PAGES FALLITO:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log(`CHECK PAGES OK: ${required.length} asset sincronizzati, Pages Functions AI/Gmail OAuth/Google Chat/AI Vision/ElevenLabs TTS/Owner Prime, workspace D1, Fog Writer, MorseChat assets, PRIME Project Studio, Remote Phone Scanner, Device Optimization, Schematik MCP proxy, C++ Bridge e toolbench PRIME presenti.`);
