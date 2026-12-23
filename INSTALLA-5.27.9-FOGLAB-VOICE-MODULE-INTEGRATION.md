# Installazione — JARVIS PRIME 5.27.9

1. Estrai lo ZIP completo in una cartella nuova.
2. Aggiorna il repository GitHub con **tutto** il contenuto del pacchetto, mantenendo la struttura delle cartelle.
3. Pubblica il branch collegato a Cloudflare Pages.
4. Attendi che il deployment Pages risulti completato, quindi apri JARVIS e premi `CTRL + F5`.
5. Non cancellare i dati del browser: l'ultimo progetto FOG MICRO LAB è ricordato in localStorage.
6. Non applicare nuove migrazioni D1 e non modificare i Secrets.

## Requisiti per le funzioni vocali

- Effettua l'accesso con il profilo proprietario PRIME.
- Per generare/modificare/spiegare codice e per sintetizzare i risultati di ricerca, verifica che uno slot AI sia configurato (provider, modello e credenziale richiesti da quel provider).
- Apri FOG LAB → FOG MICRO LAB oppure dì «Aether, apri FOG MICRO LAB».
- Per provare la ricerca dì «Aether, ricerca approfondita su ESP32-S3 datasheet».

## Test consigliati

1. «Aether, crea progetto per ESP32-S3 chiamato BancoSensori».
2. «Aether, genera codice per ESP32-S3 che stampi un messaggio di stato sulla seriale».
3. «Aether, verifica codice firmware».
4. «Aether, salva progetto micro».
5. Cambia modulo, poi riapri FOG MICRO LAB: il progetto salvato dovrebbe essere ripristinato.
6. «Aether, ricerca approfondita su ESP32-S3 datasheet».
7. «Aether, mostra le fonti ultima ricerca» e «Aether, salva ultimo rapporto di ricerca».

## Importante — compilazione e flash

La versione 5.27.9 collega la voce alle operazioni di progetto, generazione, controllo statico, caricamento/esportazione sorgenti e ricerca. `BUILD PREFLIGHT` **non** compila e non produce firmware. Usa Arduino CLI / ESP-IDF o il flusso di flash già disponibile per la scheda, dopo aver verificato codice, librerie, pinout e alimentazione.
