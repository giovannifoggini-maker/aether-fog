import { json } from '../_shared.js';
import { ownerFromRequest, sameOrigin, gmailFetch } from './_oauth.js';
function decodeBody(data){
  if(!data)return '';
  try{
    const value=String(data).replace(/-/g,'+').replace(/_/g,'/');
    const binary=atob(value+'='.repeat((4-value.length%4)%4));
    const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  }catch{return '';}
}
function findPlain(part){
  if(!part)return '';
  if(part.mimeType==='text/plain'&&part.body?.data)return decodeBody(part.body.data);
  for(const child of part.parts||[]){const found=findPlain(child);if(found)return found;}
  return '';
}
export async function onRequestGet({request,env}) {
  if(!sameOrigin(request)) return json({error:'Origine non consentita.'},403);
  const owner=await ownerFromRequest(request,env); if(!owner) return json({error:'Profilo proprietario non autorizzato.'},401);
  try {
    const url=new URL(request.url),id=url.searchParams.get('id');
    if(id) {
      if(!/^[A-Za-z0-9_-]{1,160}$/.test(id)) return json({error:'ID messaggio non valido.'},400);
      const m=await gmailFetch(owner,env,`messages/${encodeURIComponent(id)}?format=full`);
      const headers=m.payload?.headers||[],get=n=>headers.find(h=>h.name?.toLowerCase()===n.toLowerCase())?.value||'';
      return json({ok:true,message:{id:m.id,threadId:m.threadId,snippet:m.snippet,from:get('From'),to:get('To'),subject:get('Subject'),date:get('Date'),body:findPlain(m.payload).slice(0,16000),labelIds:m.labelIds||[]}});
    }
    const q=(url.searchParams.get('q')||'').slice(0,300),maxResults=Math.max(1,Math.min(30,Number(url.searchParams.get('maxResults'))||15));
    const result=await gmailFetch(owner,env,`messages?maxResults=${maxResults}&q=${encodeURIComponent(q)}`);
    const messages=await Promise.all((result.messages||[]).slice(0,30).map(async item=>{
      try {
        const m=await gmailFetch(owner,env,`messages/${encodeURIComponent(item.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`);
        const h=m.payload?.headers||[],get=n=>h.find(x=>x.name?.toLowerCase()===n.toLowerCase())?.value||'';
        return {id:m.id,threadId:m.threadId,snippet:m.snippet,from:get('From'),subject:get('Subject'),date:get('Date'),labelIds:m.labelIds||[]};
      } catch { return {id:item.id,snippet:'Anteprima non disponibile'}; }
    }));
    return json({ok:true,messages,nextPageToken:result.nextPageToken||null,resultSizeEstimate:result.resultSizeEstimate||0});
  } catch(error) { return json({error:error.message||'Lettura Gmail non riuscita.'},502); }
}
