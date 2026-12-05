# Eine Ebene weniger am Seitenanfang

05.12.2026 · Auftrag: Noah «1-5a» (Design-Analyse «Design-Potenzial», Bereiche 1 und 5; bei Frage 1 «a»: zuerst «Eine Ebene pro Seite», Bereiche 1 und 5 als ein Paket)

- **Pfadzeile nur wo Reiter und Chips fehlen** (Frage 2 «a»): ein Ort, ein Reiter oder ein Chip hat keine Pfadzeile, auch wenn sein Titel ein anderes Wort trägt (`fitSteps` in `src/lib/nav/wege.svelte.js`). Das ersetzt den Satz «ein Reiter mit eigenem Titel behält die Zeile» (`docs/decisions/kopf-aus-einem-guss.md`, Pfad-Baustein).
- **Analyse am Computer** (Noahs Punkte, «2a» auf die Rückfrage des Koordinators): Kacheln über die ganze Breite, eine ruhige Zeile für «Daten aus» und «Zeitraum», Erklärzeile zu «Daten aus», kleinerer Abstand oben, die Karte «Woche für Woche» (früher «Verlauf») bleibt neben der langen Rangliste im Bild.
- **Zahl an der Hilfezeile** nur, wenn es mehr als eine Sache gibt.
- Offen (eigene Frage an Noah): Chips und Reiter von Analyse zu einer Ebene zusammenlegen.
