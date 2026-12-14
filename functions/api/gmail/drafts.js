import { json } from '../_shared.js';
import { ownerFromRequest, sameOrigin, gmailFetch } from './_oauth.js';
function b64url(text){const bytes=new TextEncoder().encode(text);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export async function onRequestPost({request,env}) {
  if(!sameOrigin(request))return json({error:'Origine non consentita.'},403);
  const owner=await ownerFromRequest(request,env);if(!owner)return json({error:'Profilo proprietario non autorizzato.'},401);
  try {
    const d=await request.json(),to=String(d.to||'').trim(),subject=String(d.subject||'').trim(),body=String(d.body||'').trim();
    if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)||!subject||!body||subject.length>200||body.length>18000)return json({error:'Completa destinatario, oggetto e testo.'},400);
    const raw=['To: '+to,'Subject: '+subject.replace(/[\r\n]/g,' '),'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','','',body].join('\r\n');
    const result=await gmailFetch(owner,env,'drafts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:{raw:b64url(raw)}})});
    return json({ok:true,draft:true,id:result.id,messageId:result.message?.id||null});
  }catch(error){return json({error:error.message||'Creazione bozza Gmail non riuscita.'},502);}
}
