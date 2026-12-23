# JARVIS PRIME 5.27.6 — FOG LAB Camera Performance

## Obiettivo
Ridurre il carico CPU/GPU quando la camera è attiva, mantenendo il tracking gestuale disponibile.

## Modifiche principali
- Profili camera AUTO, RISPARMIO, EQUILIBRATO e QUALITÀ.
- Risoluzione e frame rate limitati in base al profilo.
- Tracking MediaPipe a frequenza adattiva in base al tempo di elaborazione osservato.
- Rilevamento oggetti COCO-SSD avviato soltanto quando l'utente abilita esplicitamente l'opzione.
- Evitata la concorrenza tra tracking MediaPipe e inferenza oggetti.
- Reactor grafico limitato a circa 20–25 FPS durante l'uso della camera.
- Telefono secondario: video 640×360 circa, 12 FPS, bitrate target 100 kbit/s, segmenti da 5 s, coda max 4, polling di stato ogni 2,2 s.

## Privacy
La camera resta disattivata finché l'utente non la avvia; indicatore visibile invariato. Il telefono continua a usare `audio:false` e il microfono non viene registrato.

## Limiti
Le prestazioni dipendono da browser, GPU, camera, alimentazione e carico del dispositivo. I valori `ideal`/`max` sono richieste al browser e il browser può negoziare impostazioni inferiori. La prova finale va effettuata sul PC e sul telefono reali.
