# Testserver-Zeitlimit: 480 statt 300 Sekunden

21.12.2026 · Auftrag: Noah «A und B (risiko?)» (21.12.2026 17:45) auf die Frage des Wackel-Threads nach den ausgefallenen Nachtteilen

- **Entscheid (A):** In `playwright.config.js` wartet der Testserver-Start (`webServer.timeout`) 480 statt 300 Sekunden.
- **Grund:** In zwei von drei Nächten liefen je zwei Teile (Gesamttest Computer 5, e2e Handy 3) gar nicht, weil Bauen und Server-Start über 300 Sekunden brauchten («Timed out waiting 300000ms from config.webServer»); die Nacht zählte dann nicht als grün.
- **Kosten:** keine; ein gesunder Lauf wird nicht langsamer, nur ein hängender Start wird später aufgegeben. Die Frist eines einzelnen Tests bleibt unverändert.
- **Offen (B):** den Bau einmal in `volle-pruefung.yml` machen und an alle Teile weitergeben; eigener Workflow-PR, vorher mit dem Risiko in einfachem Deutsch bei Noah.
