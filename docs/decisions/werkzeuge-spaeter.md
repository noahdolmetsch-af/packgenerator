# Seltene Grosswerkzeuge nicht mehr im Voraus speichern

19.12.2026 · Noah «3b» (Antwort auf die Frage, ob PDF-Leser und Foto-Umwandler weiter vorab gespeichert werden sollen, Thread «App kleiner und schlanker machen»)

- Der PDF-Leser (`pdf-*.js`, `pdf.worker.min-*.mjs`) und der Umwandler für iPhone-Fotos (`heic2any-*.js`) sind zusammen rund 3,2 MB gross (roh) und werden selten gebraucht, lagen aber bei jeder Installation und jedem Update vorab im Speicher des Handys (`workbox-precache`).
- **Entscheid:** Sie stehen nicht mehr in der Vorab-Liste (`globIgnores` in `vite.config.js`), sondern werden beim ersten Gebrauch geladen und dabei im Zwischenspeicher `pg-werkzeuge` abgelegt (Laufzeit-Regel, `CacheFirst`, höchstens 8 Einträge). Danach gehen sie auch ohne Internet.
- Folge: Das allererste PDF in einer Notiz und das erste iPhone-Foto brauchen einmal Internet. Alles andere bleibt wie vorher offline.
- Die Karte «Speicher auf diesem Gerät» führt den neuen Zwischenspeicher unter «App» (`CACHE_KINDS` in `src/lib/storagemap.js`).
