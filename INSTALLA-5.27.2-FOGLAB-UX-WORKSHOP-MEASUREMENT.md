# Installazione JARVIS PRIME 5.27.2 — FOG LAB

1. Estrai lo ZIP in una cartella nuova.
2. Aggiorna il repository GitHub con tutti i file della release, preservando la struttura delle cartelle.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Attendi che il deployment Cloudflare risulti completato.
5. Apri JARVIS nello stesso browser usato per il laboratorio e ricarica con `CTRL + F5`.
6. Apri **FOG LAB** dalla barra accanto a **JARVIS PRIME**.
7. Prova la ricerca del registro e crea un task di prova, poi spostalo tra In corso e Completato.
8. Registra una misurazione di prova e controlla che appaia nel registro. Rimuovi i record di prova quando hai finito.

## Da sapere

- Non modificare i Secrets Cloudflare.
- Non creare un nuovo database e non applicare nuove migrazioni D1.
- Non serve reinstallare il Desktop Agent per queste modifiche.
- Mantieni lo stesso browser/profilo per recuperare i record eventualmente salvati solo in `localStorage`.
- L'agente locale e le integrazioni preesistenti non vengono aggiornate da questa release.

Se dopo il deploy vedi ancora la vecchia grafica, prova una ricarica completa con `CTRL + F5` e verifica che nel codice pubblicato `index.html` contenga `/prime-workspace.js?v=5272`.
