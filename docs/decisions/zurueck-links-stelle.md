# Zurück-Links der Pfadzeile behalten die Stelle

06.12.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»): «beim navigieren in der app mit dem zurück soll der nutzer immer an derselben stelle landen, wo er war. momentan oft nur auf der seite, aber zuoberst». Baut auf `docs/decisions/zurueck-stelle-neuladen.md` und `zurueck-stelle-symbol.md` auf.

- Befund (Handy 390, Testkopie, jede Seite der Wächter-Liste: scrollen, Seite vorwärts, Browser-«Zurück»): 62 von 62 scrollbaren Seiten landen an der Stelle. Die «Seite, aber zuoberst» entsteht an anderer Stelle: der Link «‹ Zurück zu …» und die Schritte der Pfadzeile (`PfadZeile.svelte`) sind gewöhnliche Links, also ein neuer Eintrag des Verlaufs, und eine neue Seite beginnt oben.
- Entscheid: Ein Klick auf einen Link in der Pfadzeile (`[data-pfadzeile]`, `[data-crumb-back]`) zählt 1,5 Sekunden lang als Schritt zurück; die Seite, die dabei aufgeht, wird wie nach «Zurück» an ihre gemerkte Stelle gestellt. Ohne gemerkte Stelle öffnet sie oben.
- Noah «1b 2a 3a» (06.12.2026 09:06): Die Orte der Leiste unten und der Seitenleiste kommen an der gemerkten Stelle zurück (ein Ort ist dann ein Schritt zurück an den Ort). Ein zweiter Tipp auf den Ort, der schon offen ist, springt nach oben (so macht es auch die Statusleiste am Handy).
- Ein Ort, den man noch nie verlassen hat, öffnet oben; Karten und Menü öffnen weiter oben (neuer Link vorwärts).
- Reiter, Filter und aufgeklappte Teile mitmerken und die zuletzt geöffnete Karte kurz hervorheben sind eigene Pakete (je ein PR).
- Gefunden beim Testen: Wer die App direkt auf einer tiefen Seite öffnet (Eingang, `src/lib/nav/eingang.js`) und von dort weitergeht, hatte für diese Seite keine Marke «schon gezeigt»; ein Zurück dorthin öffnete sie oben. Der Eintrag bekommt jetzt die Marke.
