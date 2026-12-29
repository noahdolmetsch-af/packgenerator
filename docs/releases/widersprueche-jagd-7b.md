# Links öffnen den richtigen Teil (Runde 7, Teil 2: Wetter, Karten-Seiten, Ich)

Noah 29.12.2026 («danach weitere runden, zuerst wetter, danach karten-seiten, ich», Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»). Gelesen: 12 Wetter-Adressen, 17 Karten-Seiten, 58 Ich-Adressen, Handy, mit dem Backup vom 28.12. und nachgebautem Wetterdienst.

## Was ist neu
- Wetterseite und Neuland bauen sich neu, wenn sich ihre Adresse ändert (`{#key hash}` in `src/App.svelte`): eine Adresse der Seite, auf der man schon ist («Wetter › Radar», «Neuland › Seen»), öffnet jetzt den genannten Reiter oder die genannte Sammlung. Vorher blieb der alte Teil stehen, obwohl die Adresse wechselte. Beide Seiten schreiben ihre Adresse nie selbst, nichts springt.
- Die Fitbit-Seite nennt «neben deinem Normal (12 Monate)». Seit der Runde 6 gilt überall 12 Monate; dort stand noch 30 Tage.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Selbsterklärend: keine neuen Texte ausser dem Zeitraum, keine neuen Blöcke.
- Nicht angefasst, weil Noah entscheidet (Fragen im Thread): Pässe 18 («Pässe», nur gespeicherte Touren) gegen 38 (Neuland, alle Fahrten); Packen-Wetter «Nach dem Monat» neben der Vorhersage der Route.
- Nicht angefasst: die Frage «Ruhepuls über dem Üblichen» (`datenfragen.js`) rechnet mit 30 Tagen und sagt das auch («dein Üblicher der letzten 30 Tage»); die «Überraschungen» in «Was mir gut tut» ebenso (Antworten auf Skalenfragen, nicht Körperwerte).

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-7b.md`)
- 29.12.2026: Noah, siehe oben.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Wetter öffnen, dann die Adresse `#/wetter?tab=radar` eingeben: «Radar und Kameras» öffnet sich.
2. Ich › Fitbit: bei «Ruhepuls und HFV» steht «neben deinem Normal (12 Monate)».
