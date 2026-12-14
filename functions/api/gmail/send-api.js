import { json } from '../_shared.js';
import { ownerFromRequest, sameOrigin, gmailFetch } from './_oauth.js';
const EMAIL=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
function b64url(text){const bytes=new TextEncoder().encode(text);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export async function onRequestPost({request,env}) {
  if(!sameOrigin(request)) return json({error:'Origine non consentita.'},403);
  const owner=await ownerFromRequest(request,env);if(!owner)return json({error:'Invio riservato al profilo proprietario verificato.'},401);
  if(Number(request.headers.get('Content-Length')||0)>48000)return json({error:'Email troppo grande.'},413);
  try {
    const d=await request.json(),to=String(d.to||'').trim(),subject=String(d.subject||'').trim(),body=String(d.body||'').trim();
    if(!EMAIL.test(to)||to.length>254||!subject||subject.length>200||!body||body.length>18000)return json({error:'Destinatario, oggetto o testo non valido.'},400);
    const raw=['To: '+to,'Subject: '+subject.replace(/[\r\n]/g,' '),'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 8bit','','',body].join('\r\n');
    const sent=await gmailFetch(owner,env,'messages/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({raw:b64url(raw)})});
    return json({ok:true,sent:true,id:sent.id,threadId:sent.threadId,to,subject,sentAt:new Date().toISOString()});
  } catch(error){return json({error:error.message||'Invio Gmail API non riuscito.'},502);}
}
