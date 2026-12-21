# Teil-Fenster: das Wichtige zuerst

Material einfacher, Schritt 2 von 4. Auftrag: **Noah 20.12.2026 12:54 «1-5a»** (Thread «Materialverwaltung einfacher machen»), Antworten 1a und 3a, siehe `docs/decisions/material-einfacher.md`.

- **3a:** Das Teil-Fenster zeigt oben gleich Foto und Name, Kategorie und Gewicht, «Wo es hinkommt» (Am Körper oder die Tasche) und «Kommt mit auf» (Jede Tour = Standard, ein Baustein oder nur von Hand). Darunter zwei Zeilen: «Auf Tour» (Lebenslauf und «Dabei auf Touren», nur lesen) und «Mehr Angaben» (Status, Marke, Notiz, Bausteine, Griffbereit, Dazu nötig, Wetter, leichtere Alternativen, Zu Hause und Vorrat, Strom, Links, Hauptausrüstung, Vorlagen, Mehr). Dasselbe Fenster für ein neues und ein bestehendes Teil.
- **1a:** «Mit Foto» wird die erste Wahl im Fenster «+ Teil»: Das Fotofeld steht vor dem Namen, die App liest das Foto auf dem Gerät wie bisher «Teil per Foto» (Strichcode, Aufdruck) und füllt nur leere Felder. «Speichern, nächstes Teil» bleibt. Das eigene Fenster «Teil per Foto» und der Knopf «Mit Foto» neben «+ Teil» fallen weg. Das ersetzt für Material den Entscheid vom 17.12.2026 «Mit Foto neben + Teil» (`docs/decisions/teil-per-foto.md`).

Abgelöst: v0.23.0 (AP08) «die vier Hauptfelder zuerst, der Rest unter Mehr Angaben» nur für neue Teile und v0.63.0/v0.72.0 «Material-Detail ruhig» (Gewicht als erste Klappzeile, Name und Kategorie in «Name, Marke, Notiz») für bestehende Teile.
