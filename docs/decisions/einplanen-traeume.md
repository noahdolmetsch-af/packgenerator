# Vorschläge in den Wochenplan übernehmen: Träume «Planen»

Noah 06.12.2026 «1a 2b 3b 4a 5» (siehe `docs/decisions/einplanen-fenster.md`): der Knopf steht überall, wo die App etwas vorschlägt. Dritter Ort: die Karte «Träume und Rennen» auf der Seite «Woche».

- «Planen» bei einem Traum öffnet das bestehende Fenster «Tour planen» gleich auf der Woche, mit dem vorgeschlagenen Samstag (2b: nur der Tag wird vorgeschlagen, Noah ändert ihn). Es gibt kein zweites Fenster für Touren.
- Die Tour entsteht wie in Touren › Träume (`newTrip`, `fromDream`, der Traum merkt sich `tripId`); danach «Rückgängig» (Tour löschen, Traum zurück). Die Seite bleibt die Woche.
- «Woche voll» (4a) gilt nicht: eine Tour zählt nicht zu den Trainingsminuten des Wochenplans.
