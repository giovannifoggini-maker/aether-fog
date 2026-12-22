# Installazione JARVIS PRIME 5.27.0

## Pubblicazione web

1. Estrai lo ZIP.
2. Copia il contenuto della cartella `JARVIS-PRIME-5.27.0-FOGLABS-LAB-CONTROL-SYSTEM` nel repository GitHub collegato a Cloudflare Pages.
3. Conserva i Secrets e i binding già impostati in Cloudflare. Non caricare credenziali o `.dev.vars`.
4. Esegui commit e push sul branch di deploy e verifica che Cloudflare Pages termini la pubblicazione.

## Aggiornamento Desktop Agent su Windows

1. Ferma il vecchio agente con `CTRL+C` nella sua finestra.
2. Estrai questa release sul PC.
3. Avvia `AVVIA-AGENTE-DESKTOP.bat`.
4. Verifica che il servizio locale risponda su `http://127.0.0.1:18765/health` e riporti la build `1.1.0`.
5. Riapri JARVIS nello stesso browser e dominio: l'associazione esistente dovrebbe essere riconosciuta automaticamente. Non cancellare i dati del sito né il file token in AppData.

Non serve creare un nuovo PIN se il token locale esistente è ancora presente. Il PIN si usa solo per una nuova associazione.

## Primo avvio FOG LAB

1. Entra con il profilo proprietario PRIME.
2. Apri PRIME e seleziona **FOG LAB** nel gruppo `FOGLABS WORKSHOP`.
3. Crea un progetto di prova, poi apri **ESEGUI DIAGNOSTICA**.
4. Verifica che l'archivio sia indicato come `PRIME D1 + LOCALE`. Se compare `SOLO BROWSER`, i dati vengono salvati su questo browser e non saranno sincronizzati con altri dispositivi.

## Primo test MorseChat

1. Apri una sola finestra dedicata a MorseChat.
2. Apri il modulo PRIME **FOG MORSECHAT BRIDGE**.
3. Premi **VERIFICA FINESTRA DESKTOP**.
4. Scrivi un breve testo, controlla l'anteprima, seleziona la conferma e premi **INVIA IN MORSECHAT**.
5. Non cambiare finestra mentre invia; usa **INTERROMPI INVIO** per fermare la trasmissione.
