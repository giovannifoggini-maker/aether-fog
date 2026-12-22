# Release 5.27.0 — FOG LAB Laboratory Control System

- Aggiunto il modulo PRIME FOG LAB con registri di progetti, esperimenti, inventario componenti e attrezzature.
- Aggiunti riepilogo, registro recenti, backup JSON import/export e inventario CSV.
- Aggiunta diagnostica non distruttiva per autenticazione PRIME, servizi cloud, D1 e Desktop Agent; hardware fisico dichiarato non testato.
- Aggiunti collegamenti rapidi agli strumenti tecnici già presenti in PRIME.
- Collegato il pannello MorseChat al Desktop Agent locale anche nell'architettura Cloudflare Pages.
- Aggiunte le azioni locali allowlist `morsechat_status`, `morsechat_send` e `morsechat_stop`.
- Desktop Agent aggiornato a build 1.1.0, mantenendo loopback-only `127.0.0.1:18765` e il token di associazione già archiviato in AppData.
- Aggiornati manifest PRIME, voce, icona dedicata, cache versioning e test.
- Nessuna nuova migrazione D1 e nessun nuovo Secret Cloudflare.
