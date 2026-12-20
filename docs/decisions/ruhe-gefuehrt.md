# Ruhe-Tage: geführte Übungen aus Hören (Schritt 3)

Quelle: Noah 19.12.2026 21:22 «1a 2a 3a 4b 5b» (Thread «Meditation merkt, wann Ruhe guttut»). «3a» heisst: eigene Vorlagen, 3 kurze neue und **später geführte aus Hören**. Die geführten Übungen kamen mit dem Hören-Ausbau (PR 2527) dazu.

## Entscheide
- **Auswahl:** Die Atem- und Meditationsübungen aus Hören (`GUIDED`, Arten breath und meditation) stehen in der Auswahl wie Vorlagen, mit der Kennung `guided:<id>` (`src/lib/ruhe/gefuehrt.js`). Dehnen gehört nicht dazu.
- **Platz:** Pro Anlass steht eine passende geführte Übung nach den kurzen Vorlagen (`PREFER` in `src/lib/ruhe/uebung.js`): kurze Nacht → Ruhig atmen, tiefe HFV → Body-Scan, hoher Ruhepuls → Ruhig atmen, tiefer Akku → Ankommen, aktive Woche → Body-Scan, Abend vor einer Tour → Abend. Die übrigen geführten Übungen folgen hinter den eigenen Vorlagen.
- **Starten:** «Jetzt starten» ist ein Link auf Hören › Übungen mit dieser Übung (`#/hoeren?tab=uebungen&play=<id>`). Der Ton startet erst nach dem Tipp dort.
- **Lernen:** «Als Meditation eintragen» in Hören schreibt die Kennung der Übung in die Sitzung (Feld `guided`, `src/lib/hoeren/uebung-med.js`). Die Auswahl zählt die Sitzung dann für diese Übung. Geführte Übungen haben keine Tiefe. Darum gilt eine Übung auch dann als gelernt, wenn sie mindestens 2 Antworten «Hat es geholfen?» hat und davon mindestens die Hälfte «Ja».
- **Daten:** Das Feld `guided` ist neu und freiwillig. Es gibt keine Migration, und Backup und Sync nehmen die Sitzung wie bisher als Ganzes mit.
