# Auswerten: die erste Seite heisst «Stand»

PR NNNN · 07.12.2026 · Auftrag: Noah «1-5a» (06.12.2026 23:40), Navigation Punkt 3

### Was ist neu
- Der erste Reiter von Auswerten (`#/auswerten`), sein Chip und der Titel der Seite heissen «Stand» statt «Heute» (Textschlüssel `Status|tab`, `src/lib/i18n/de/auswerten-neu.js`; Reiter in `src/lib/nav.js`, Titel in `src/pages/AuswertenHeute.svelte`, Zeile in der Karte «Mehr in Auswerten» in `src/lib/auswerten/alle.js`). Der Ort «Heute» unten und in der Seitenleiste heisst unverändert so; vorher stand «Heute» dreimal in Auswerten (Reiter, Chip, Titel) neben dem Ort.
- `docs/namen.md` hat eine Zeile dazu, `docs/app-stand.md` nennt die Seite «Auswerten › Stand».

### Was fällt weg oder rutscht tiefer
- Nichts; nur ein Name.

### Selbst entschieden
- Der Textschlüssel heisst jetzt `Status|tab` (englisch «Status»), damit auch die englische Oberfläche nicht «Today» sagt; alle fünf Stellen und der Test `aktiv-design.spec.js` ziehen mit.
- Alte News-Einträge und Release-Dateien, die «Auswerten › Heute» nennen, bleiben als Geschichte unverändert.

### Entscheide (eigene Datei `docs/decisions/auswerten-stand.md`)
- 07.12.2026: Noah «1-5a» (Punkt 3 «a»: Heute → Stand).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Auswerten öffnen: Reiter, erster Chip und Titel heissen «Stand»; der Ort unten heisst weiter «Heute».
2. «Woche» und wieder «Stand» antippen: gleiche Adresse, Reiter leuchtet.
