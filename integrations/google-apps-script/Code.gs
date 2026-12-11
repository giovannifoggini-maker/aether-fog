/**
 * AETHER / FogLabs — Gmail webhook receiver.
 * Deploy as a Web App: Execute as you, access: Anyone.
 * Set Script Property AETHER_WEBHOOK_SECRET before deployment.
 * Only one plain-text recipient per request; no attachments, CC or BCC.
 */
function doPost(e) {
  var payload;
  try { payload = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return output_({ ok: false, error: 'JSON non valido.' }); }

  var secret = PropertiesService.getScriptProperties().getProperty('AETHER_WEBHOOK_SECRET') || '';
  if (!secret || !constantTimeEqual_(String(payload.secret || ''), secret)) {
    return output_({ ok: false, error: 'Webhook non autorizzato.' });
  }

  var to = String(payload.to || '').trim();
  var subject = String(payload.subject || '').trim();
  var body = String(payload.body || '').trim();
  var requestId = String(payload.requestId || '').trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80);
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to) || to.length > 254) return output_({ ok: false, error: 'Destinatario non valido.' });
  if (!subject || subject.length > 200) return output_({ ok: false, error: 'Oggetto non valido.' });
  if (!body || body.length > 18000) return output_({ ok: false, error: 'Testo email non valido.' });
  if (!requestId) return output_({ ok: false, error: 'Identificativo richiesta mancante.' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return output_({ ok: false, error: 'Un invio è già in corso. Riprova tra poco.' });
  try {
    var cache = CacheService.getScriptCache();
    var cacheKey = 'aether-sent-' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, requestId)).slice(0, 32);
    if (cache.get(cacheKey)) return output_({ ok: true, duplicate: true, message: 'Questa richiesta risulta già inviata.' });

    var props = PropertiesService.getScriptProperties();
    var dayKey = 'AETHER_DAILY_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
    var dailyCount = Number(props.getProperty(dayKey) || 0);
    if (dailyCount >= 12) return output_({ ok: false, error: 'Limite di sicurezza raggiunto: massimo 12 invii al giorno da questo webhook.' });

    GmailApp.sendEmail(to, subject, body, { name: 'JARVIS · FogLabs' });
    cache.put(cacheKey, 'sent', 21600);
    props.setProperty(dayKey, String(dailyCount + 1));
    return output_({ ok: true, sent: true, message: 'Email inviata tramite Gmail.', sentAt: new Date().toISOString() });
  } catch (err) {
    return output_({ ok: false, error: String(err && err.message || err).slice(0, 240) });
  } finally {
    lock.releaseLock();
  }
}

function generateAetherWebhookSecret() {
  var secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('AETHER_WEBHOOK_SECRET', secret);
  Logger.log('AETHER_WEBHOOK_SECRET=' + secret);
  return secret;
}

function output_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function constantTimeEqual_(a, b) {
  var left = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, a, Utilities.Charset.UTF_8);
  var right = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b, Utilities.Charset.UTF_8);
  var diff = 0;
  for (var i = 0; i < left.length; i++) diff |= (left[i] ^ right[i]);
  return diff === 0;
}
