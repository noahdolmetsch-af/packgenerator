# Packvorlagen einfach auffindbar: «Als Vorlage speichern» sichtbar (Schritt 3)

18.12.2026 · Noah «3a» (Thread «Packvorlagen einfach auffindbar machen»).

- **Wo:** am Ende der aufgeklappten Karte «Bereit zur Abfahrt?» (`TourAmpel.svelte`, Eigenschaft `ontemplate`, aus `CalmPack.svelte`) und als Zeile `[data-tpl-line]` unter «Fertig. Gute Tour!» im Rückblick (`TripSaved.svelte`).
- **Rückblick:** Velotour ohne Vorlage und mit Liste → «Als Vorlage speichern» (öffnet `TemplateOffer`, Name wie bisher `templateName`); Tour aus Vorlage → «Aus deiner Vorlage …» und, mit Hinweisen (`templateHints`), «Vorlage verbessern: n Hinweise» (Link auf die Vorlage). Das Angebot «nur erste Tagestour» (`templateOffer`) bleibt für Heute unverändert.
- **Nicht gebaut:** neues Fenster für «Vorlage verbessern» (die Seite der Vorlage kann es schon).
