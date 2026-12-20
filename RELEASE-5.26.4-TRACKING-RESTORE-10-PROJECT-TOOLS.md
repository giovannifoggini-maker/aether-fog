# Release 5.26.4

**Tracking restore + ten nuovi strumenti per progetti.**

- Correzione della proiezione dei landmark: coordinate normalizzate adattate al rapporto d'aspetto reale della camera, senza stiramento su schermi 16:9.
- Tracking più reattivo: filtro adattivo `0.88` e inferenza ogni 40 ms su frame video distinti.
- Overlay mani globale mantenuto su home e moduli; stream video condiviso con il viewer 3D tramite soli landmark.
- Aggiunti FOG PROJECT BLUEPRINT, STATE MACHINE LAB, POWER BUDGET LAB, DATA CONTRACT STUDIO, UI PROTOTYPER, LOCALIZATION STUDIO, ACCESSIBILITY AUDITOR, SENSOR CALIBRATION LAB, REQUIREMENTS TRACEABILITY e COMPATIBILITY MATRIX.
- 10 icone SVG uniche, 10 route workspace e 10 comandi vocali.
- PWA metadata e cache versionate a 5.26.4.

Verifiche automatiche: 319 test Python, 54 test Node, `check:js` e `check:pages` superati. Webcam reale non disponibile nell'ambiente di test.
