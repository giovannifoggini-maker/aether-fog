import { gmailConfig, verifyOAuthState, encryptToken, errorPage } from '../_oauth.js';
export async function onRequestGet({request,env}) {
  const url=new URL(request.url),code=url.searchParams.get('code'),state=url.searchParams.get('state'),oauthError=url.searchParams.get('error');
  if(oauthError) return errorPage('Google ha annullato o rifiutato il consenso: '+oauthError);
  if(!code||!state) return errorPage('Risposta OAuth incompleta.');
  try {
    const owner=await verifyOAuthState(state,env);
    if(!owner) return errorPage('Stato OAuth non valido o scaduto. Riavvia il collegamento da AETHER.');
    if(!env.GOOGLE_DB) return errorPage('Database D1 GOOGLE_DB non collegato. Applica la migrazione 0003_google_integrations.sql.');
    const {id,secret,redirect}=gmailConfig(env);
    const tokenResponse=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:id,client_secret:secret,redirect_uri:redirect,grant_type:'authorization_code'})});
    const tokens=await tokenResponse.json().catch(()=>({}));
    if(!tokenResponse.ok||!tokens.refresh_token) return errorPage('Google non ha restituito un refresh token. Riprova il collegamento e autorizza nuovamente l’accesso.');
    const profileResponse=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile',{headers:{Authorization:'Bearer '+tokens.access_token}});
    const profile=await profileResponse.json().catch(()=>({}));
    if(!profileResponse.ok||!profile.emailAddress) return errorPage('Autorizzazione ricevuta, ma non è stato possibile verificare l’account Gmail.');
    const encrypted=await encryptToken(tokens.refresh_token,env),now=new Date().toISOString();
    await env.GOOGLE_DB.prepare(`INSERT INTO google_oauth_tokens(owner_id,refresh_token_enc,email,scopes,updated_at)
      VALUES(?,?,?,?,?) ON CONFLICT(owner_id) DO UPDATE SET refresh_token_enc=excluded.refresh_token_enc,email=excluded.email,scopes=excluded.scopes,updated_at=excluded.updated_at`)
      .bind(owner.sub,encrypted,profile.emailAddress,String(tokens.scope||''),now).run();
    return errorPage('Account collegato: '+profile.emailAddress+'. Puoi tornare ad AETHER.',true);
  } catch(error) { return errorPage(String(error?.message||error).slice(0,350)); }
}
