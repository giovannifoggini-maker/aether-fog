import { json } from '../../_shared.js';
import { ownerFromRequest, sameOrigin, gmailConfig, makeOAuthState } from '../_oauth.js';
export async function onRequestPost({request,env}) {
  if(!sameOrigin(request)) return json({error:'Origine non consentita.'},403);
  const owner=await ownerFromRequest(request,env);
  if(!owner) return json({error:'Profilo proprietario non autorizzato.'},401);
  try {
    const {id,redirect}=gmailConfig(env);
    const state=await makeOAuthState(owner,env);
    const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search=new URLSearchParams({client_id:id,redirect_uri:redirect,response_type:'code',
      scope:['openid','email','https://www.googleapis.com/auth/gmail.readonly','https://www.googleapis.com/auth/gmail.compose','https://www.googleapis.com/auth/gmail.send'].join(' '),
      access_type:'offline',prompt:'consent',include_granted_scopes:'true',state}).toString();
    return json({ok:true,authorizationUrl:url.href});
  } catch(error) { return json({error:error.message||'Configurazione OAuth incompleta.'},503); }
}
