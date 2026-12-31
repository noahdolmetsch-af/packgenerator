# Erholung nach langen Tagen

PR (Nummer folgt beim Öffnen) · 31.12.2026 · Auftrag: Noah «alle Ideen 1-9» (29.12.2026) und «1c 2c» (30.12.2026), Thread «Erholung nach Touren in den Wochenplan bringen» (Paket C, Idee 6)

## Was ist neu
- Eine ruhige Zeile sagt aus deinen eigenen Nächten, wie viele Tage Ruhepuls oder HFV nach langen Tagen brauchten, oder ehrlich, dass sich keine Erholungszeit zeigt; dazu ein Satz zu deiner Morgenenergie aus «Wi gaht's» (`src/lib/erholung/zeile.js`).
- Sie steht in «Woche planen» am Tag nach einem langen Tag (gefahren oder mit 3 h und mehr geplant), im Weg einer Tour («Erholung nach der Tour» unter «Vorbereiten», «Erholung» unter «Danach») und nach der Tour unter «Danach» (die Karte «Meine Tour» auf Heute zeigt nur kommende Touren).
- Bei zu wenig Daten steht nichts.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: nur eine kleine Zeile im vorhandenen Bild, nichts über dem Inhalt; sie ändert nie etwas.
- Eine Tagestour zählt ab 80 km Route als langer Tag (Annahme, ca. 3 Stunden), eine Tour ab 2 Tagen als grosse Strecke.
- Nur ein Hinweis, kein eigener Funktionseintrag: gehört zu «Woche planen» und zum Weg der Tour; kein neuer Leerzustand nötig (ohne Daten fehlt die Zeile).
- Nur ein Befund mit über 2 Standardfehlern zählt als Erholungszeit; Noahs Zahlen (29.12.) zeigen bisher keine, die Zeile wird bei ihm meist «keine Erholungszeit» sagen.

## Entscheide (eigene Datei `docs/decisions/erholungszeit-anzeigen.md`)
- 30.12.2026: Noah «1c 2c»

## Stand im Plan (roadmap.md / vorhaben.md)
- Idee 6 «Erholungszeit nach Touren»: gebaut (Idee 7 ist online)

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche › Woche planen: am Tag nach einer langen Fahrt steht eine Zeile «Erholung …».
2. Seite einer Tour über mehrere Tage: im Weg stehen «Erholung nach der Tour» und «Erholung».
