# «Service» im Velo-Countdown bietet den Werkstattbesuch an

PR #(folgt) · 10.12.2026 · Auftrag: Noah «1-5a» (07.12.2026, Zusatzpunkt der Übersichtsseite), «1-7 alle umsetzen» (10.12.2026), Thread «App reagiert auf jeden Haken»

## Was ist neu
- Hakst du im Velo-Countdown eines Rennens den Schritt «Service in der Werkstatt» ab, erscheint unter der Liste eine Zeile: «Service gemacht? Trag den Werkstattbesuch beim Velo ein …» mit «Werkstattbesuch eintragen» und «Nicht jetzt».
- «Werkstattbesuch eintragen» öffnet das bekannte Fenster mit dem Velo des Rennens. Nach dem Speichern führt die App zu Velos › Werkstatt (Rückgängig bleibt möglich).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die App legt nichts von selbst an: Ein Werkstattbesuch setzt Pflege-Zähler zurück, darum bleibt das Speichern im bekannten Fenster (Daten-Vorsicht, Noah «Daten: vorher fragen»).
- Die Zeile steht nur direkt nach dem Haken, nicht dauerhaft, und nur wenn es ein Velo gibt (Inhalt zuerst, nichts Neues oben).
- Einen eigenen Haken «Rennen gefahren» gibt es in der App nicht; ich habe ihn nicht neu erfunden und frage Noah, ob er einen will.
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/service-werkstattbesuch.md`)
- 10.12.2026: Angebot statt stillem Eintrag.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Rennen detailliert planen › Velo-Countdown: «Service in der Werkstatt» abhaken: Unter der Liste steht das Angebot.
2. «Werkstattbesuch eintragen» antippen: Das Fenster öffnet sich mit dem Velo des Rennens; schliessen, es ist nichts gespeichert.
3. «Nicht jetzt» blendet die Zeile aus, der Haken bleibt.
