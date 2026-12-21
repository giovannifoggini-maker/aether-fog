# JARVIS PRIME 5.26.8 — DEDICATED LOCAL AGENT ADDRESS

## Modifica

Il companion Windows FOG DESKTOP PILOT ora usa un endpoint loopback dedicato a Jarvis:

- `http://127.0.0.1:18765`
- Bind esclusivo su `127.0.0.1`, non raggiungibile dalla LAN o da Internet.
- Interfaccia Jarvis, Content Security Policy e servizio Python allineati sulla stessa porta.
- Build del servizio: `1.0.1`.

La porta `8765` non viene più usata dal Desktop Agent. Gli altri server locali del progetto e le relative porte non sono stati modificati.

## Avvio

1. Estrai la nuova versione completa.
2. Chiudi la vecchia finestra `AVVIA-AGENTE-DESKTOP.bat`.
3. Avvia il nuovo `AVVIA-AGENTE-DESKTOP.bat`.
4. Apri Jarvis, vai in **STRUMENTI → FOG DESKTOP PILOT**.
5. Se l'associazione precedente non funziona, premi **DISCONNETTI**, poi collega di nuovo con il PIN mostrato dalla nuova finestra.

Non serve aprire direttamente l'URL nel browser: Jarvis contatta il servizio in background. Per un controllo diagnostico puoi aprire `http://127.0.0.1:18765/health` sullo stesso PC mentre l'agente è in esecuzione.

## Nota

`127.0.0.1` indica sempre il computer locale. La distinzione rispetto ad altri progetti è data dalla porta dedicata `18765`, non da un nuovo dominio pubblico.
