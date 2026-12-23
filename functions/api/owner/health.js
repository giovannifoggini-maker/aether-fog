import { json, isSameOriginRequest, verifyPrimeSession } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  if (!isSameOriginRequest(request)) return json({ ok: false, error: 'Origine non consentita.' }, 403);
  const token = String(request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const owner = await verifyPrimeSession(token, env);
  if (!owner) return json({ ok: false, authorized: false, error: 'Accesso PRIME negato.' }, 401);
  const hasOwnerPrivileges = owner.role === 'owner';
  const googleChatConfigured = hasOwnerPrivileges && /^https:\/\/chat\.googleapis\.com\/v1\/spaces\/[^/?#]+\/messages\?/.test(String(env.GOOGLE_CHAT_WEBHOOK_URL || ''));
  const checks = [
    { id: 'prime-auth', label: 'Autenticazione PRIME', state: 'ok', detail: 'Token HMAC valido lato server · ruolo ' + String(owner.role || 'non disponibile') + '.' },
    { id: 'google-chat', label: 'Google Chat · invio webhook', state: googleChatConfigured ? 'configured' : 'missing', detail: googleChatConfigured ? 'Webhook in uscita configurato; connettività da testare con un invio.' : 'Secret GOOGLE_CHAT_WEBHOOK_URL assente o non valido.' },
    { id: 'gmail', label: 'Gmail webhook legacy (opzionale)', state: hasOwnerPrivileges && env.GMAIL_WEBHOOK_URL ? 'configured' : 'optional', detail: hasOwnerPrivileges && env.GMAIL_WEBHOOK_URL ? 'Vecchio webhook configurato; Gmail API OAuth è separata.' : 'Stato integrazione visibile soltanto al proprietario principale.' },
    { id: 'd1', label: 'Archivio PRIME D1', state: env.AETHER_DB ? 'configured' : 'missing', detail: env.AETHER_DB ? 'Binding AETHER_DB disponibile; applica migrations/0002_prime_workspace.sql.' : 'Manca il binding AETHER_DB: Fog Memory, Knowledge, Automation, Vault e Backup cloud non sono disponibili.' }
  ];
  return json({ ok: true, authorized: true, checkedAt: new Date().toISOString(), checks });
}
