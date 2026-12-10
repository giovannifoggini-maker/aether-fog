# AETHER 5.13.0 — GitHub + Cloudflare Pages

- Separata la pubblicazione web in `public/`: soltanto index, PWA, icone, favicon e `_headers` vengono esposti come asset statici.
- La cartella `functions/` resta alla root del repository, così Cloudflare Pages può creare le Pages Functions.
- Aggiornata la guida GitHub/Cloudflare: root `/`, framework None, build command vuoto, output directory `public`.
- Abilitata la Permissions Policy `serial=(self)` per consentire Web Serial sul dominio Pages HTTPS.
- Il flash USB ESP32-S3/LILYGO T-Embed base può essere avviato anche dalla versione Cloudflare su Chrome/Edge desktop compatibili; richiede collegamento USB fisico e conferma della porta nel browser.
- La gestione remota dei profili, archivio firmware e OTA rimane nella versione desktop Windows su LAN/VPN privata. Non viene esposta tramite un endpoint pubblico.
- Aggiunto un workflow GitHub Actions manuale/automatico per compilare il firmware FogLabs OS e pubblicare i `.bin` come artifact scaricabile.
- Aggiunto `npm run check:pages` per controllare la sincronizzazione degli asset e la presenza delle Pages Functions.

## Limiti

- Non è stato eseguito un deploy sul tuo account Cloudflare né un push GitHub: servono l'accesso e l'autorizzazione del proprietario.
- Il workflow PlatformIO è incluso ma non è stato eseguito qui; il risultato va confermato nella scheda Actions di GitHub.
- Web Serial richiede HTTPS, browser desktop supportato e selezione esplicita della porta. Il flash non è disponibile da smartphone.
