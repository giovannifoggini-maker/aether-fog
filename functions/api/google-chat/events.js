// Google Chat HTTP interaction endpoint. Configure Authentication audience = HTTP endpoint URL.
const encoder = new TextEncoder();
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});}
async function verifyGoogleChat(request,env){
  const token=String(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token||token.length>8192)return false;
  const endpoint=String(env.GOOGLE_CHAT_EVENTS_URL||new URL('/api/google-chat/events',request.url).href);
  const infoUrl=new URL('https://oauth2.googleapis.com/tokeninfo');infoUrl.searchParams.set('id_token',token);
  const response=await fetch(infoUrl,{headers:{Accept:'application/json'}});
  if(!response.ok)return false;
  const claims=await response.json().catch(()=>({}));
  const email=String(claims.email||'');
  const expectedEmail=String(env.GOOGLE_CHAT_SERVICE_ACCOUNT_EMAIL||'chat@system.gserviceaccount.com');
  return (claims.iss==='https://accounts.google.com'||claims.iss==='accounts.google.com')
    && claims.aud===endpoint && claims.email_verified==='true' && email===expectedEmail
    && Number(claims.exp)>Math.floor(Date.now()/1000);
}
function cleanText(value,max=6000){return String(value||'').replace(/\u0000/g,'').trim().slice(0,max);}
async function generateReply(messages,env){
  const key=String(env.JARVIS_CHAT_AI_API_KEY||env.GROQ_API_KEY||'');
  const model=String(env.JARVIS_CHAT_AI_MODEL||'llama-3.3-70b-versatile');
  const base=String(env.JARVIS_CHAT_AI_BASE_URL||'https://api.groq.com/openai/v1').replace(/\/+$/,'');
  if(!key)return 'Il bot JARVIS è attivo, ma manca la chiave AI server-side. L’amministratore deve configurare JARVIS_CHAT_AI_API_KEY nei Secrets Cloudflare.';
  const response=await fetch(base+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,temperature:0.35,max_tokens:700,messages:[{role:'system',content:'Sei JARVIS, assistente di AETHER by FogLabs. Rispondi in italiano salvo diversa richiesta. Sii utile, preciso e conciso. Non affermare di aver eseguito azioni esterne che non hai realmente eseguito.'},...messages]})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(String(data?.error?.message||'Provider AI non disponibile').slice(0,240));
  const content=data?.choices?.[0]?.message?.content;
  if(typeof content!=='string'||!content.trim())throw new Error('Il modello AI non ha restituito una risposta.');
  return content.trim().slice(0,3800);
}
export async function onRequestPost({request,env}){
  if(!await verifyGoogleChat(request,env))return json({error:'Richiesta Google Chat non autenticata.'},401);
  let event;try{event=await request.json();}catch{return json({error:'JSON non valido.'},400);}
  const type=String(event.type||'');
  if(type==='ADDED_TO_SPACE')return json({text:'Ciao! Sono JARVIS di FogLabs. Scrivi “Jarvis” seguito dalla tua richiesta per iniziare.'});
  if(type==='REMOVED_FROM_SPACE')return json({});
  if(type!=='MESSAGE')return json({});
  const message=event.message||{};
  if(message.sender?.type==='BOT')return json({});
  const spaceName=cleanText(event.space?.name,250);
  const threadName=cleanText(message.thread?.name,300);
  const fullText=cleanText(message.text||message.argumentText,6000);
  const raw=cleanText(message.argumentText||message.text,6000);
  if(!raw&&!fullText)return json({});
  const ownerId=String(env.FOGLABS_OWNER_CODE||'FogLabs-JARVIS');
  let history=[],knownThread=false;
  if(env.AETHER_DB&&spaceName&&threadName){
    try{
      const row=await env.AETHER_DB.prepare('SELECT history_json FROM google_chat_threads WHERE owner_id=? AND space_name=? AND thread_name=?')
        .bind(ownerId,spaceName,threadName).first();
      if(row){knownThread=true;try{history=JSON.parse(row.history_json||'[]');if(!Array.isArray(history))history=[];}catch{history=[];}}
    }catch{}
  }
  const mentioned=/\bjarvis\b/i.test(fullText)||Boolean(message.mention?.length)||Boolean(message.annotations?.some?.(a=>a.type==='USER_MENTION'));
  if(!mentioned&&!knownThread)return json({});
  const prompt=(raw||fullText).replace(/^\s*@?jarvis[\s,:-]*/i,'').trim()||'Ciao JARVIS.';
  try{
    const clipped=history.slice(-10).filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string');
    const reply=await generateReply([...clipped,{role:'user',content:prompt}],env);
    if(env.AETHER_DB&&spaceName&&threadName){
      const updated=[...clipped,{role:'user',content:prompt},{role:'assistant',content:reply}].slice(-12);
      await env.AETHER_DB.prepare(`INSERT INTO google_chat_threads(owner_id,space_name,thread_name,history_json,updated_at)
        VALUES(?,?,?,?,?) ON CONFLICT(owner_id,space_name,thread_name) DO UPDATE SET history_json=excluded.history_json,updated_at=excluded.updated_at`)
        .bind(ownerId,spaceName,threadName,JSON.stringify(updated),new Date().toISOString()).run();
    }
    const response={text:reply};
    if(threadName)response.thread={name:threadName};
    return json(response);
  }catch(error){
    const response={text:'Non riesco a completare la richiesta in questo momento: '+String(error?.message||error).slice(0,220)};
    if(threadName)response.thread={name:threadName};
    return json(response);
  }
}
