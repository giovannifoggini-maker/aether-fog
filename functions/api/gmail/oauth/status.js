import { json } from '../../_shared.js';
import { ownerFromRequest, sameOrigin } from '../_oauth.js';
export async function onRequestGet({request,env}) {
  if(!sameOrigin(request)) return json({error:'Origine non consentita.'},403);
  const owner=await ownerFromRequest(request,env);
  if(!owner) return json({error:'Profilo proprietario non autorizzato.'},401);
  if(!env.GOOGLE_DB) return json({ok:true,connected:false,error:'Database D1 GOOGLE_DB non collegato.'});
  try {
    const row=await env.GOOGLE_DB.prepare('SELECT email,updated_at FROM google_oauth_tokens WHERE owner_id=?').bind(owner.sub).first();
    return json({ok:true,connected:!!row?.email,email:row?.email||null,updatedAt:row?.updated_at||null});
  } catch { return json({ok:true,connected:false,error:'Applica la migrazione 0003_google_integrations.sql.'}); }
}
