# Zurück-Links der Pfadzeile behalten die Stelle

06.12.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»): «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war. momentan oft nur auf der seite, aber zuoberst». Baut auf `docs/decisions/zurueck-stelle-neuladen.md` und `zurueck-stelle-symbol.md` auf.

- Befund (Handy 390, Testkopie, jede Seite der Wächter-Liste: scrollen, Seite vorwärts, Browser-«Zurück»): 62 von 62 scrollbaren Seiten landen an der Stelle. Die «Seite, aber zuoberst» entsteht an anderer Stelle: der Link «‹ Zurück zu …» und die Schritte der Pfadzeile (`PfadZeile.svelte`) sind gewöhnliche Links, also ein neuer Eintrag des Verlaufs, und eine neue Seite beginnt oben.
- Entscheid: Ein Klick auf einen Link in der Pfadzeile (`[data-pfadzeile]`, `[data-crumb-back]`) zählt 1,5 Sekunden lang als Schritt zurück; die Seite, die dabei aufgeht, wird wie nach «Zurück» an ihre gemerkte Stelle gestellt. Ohne gemerkte Stelle öffnet sie oben.
- Nicht geändert: Leiste unten, Seitenleiste, Karten und Menü öffnen weiter oben (neuer Link vorwärts). Offen als Vorschlag an Noah: Reiter, Filter und aufgeklappte Teile mitmerken; die zuletzt geöffnete Karte nach «Zurück» kurz markieren.
