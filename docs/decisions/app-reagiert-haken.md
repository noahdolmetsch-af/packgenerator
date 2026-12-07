# App reagiert auf jeden Haken: eine ruhige Rückmeldung pro Ereignis

07.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (07.12.2026 17:03, Thread «App reagiert auf jeden Haken»)

- **1a** Auch Aktivitäten, die von selbst zählen (Strava, Uhr, Wochenplan-Haken), lösen die Rückmeldung aus: eine Zeile bei «Letzte Aktivität» auf Heute (verworfen: nur bei Hand-Haken).
- **2a** Eine zentrale Stelle `src/lib/rueckmeldung/` entscheidet pro Ereignis über genau eine Zeile; die stärkste gewinnt: Stern, Wochenziel, Challenge-Meilenstein, Serie/Rekord, «Fast geschafft», Vergleich mit dem letzten Mal (verworfen: jeder Ort wie bisher). Nichts kommt über den Inhalt; die Zeile steht an bestehenden Orten (Meldung nach dem Haken, Geschafft, Letzte Aktivität).
- **3a** «Fast geschafft» auch für Wochenziel, Jahresziele und Challenge-Tage, höchstens einmal pro Tag und Ziel, nur als Hinweis mit dem Schritt, der es schliesst; ist ein Ziel erreicht, bietet die App das nächste an (wie beim Draussen-Jahr). Verworfen: nur Sterne wie bisher.
- **4a** Motivierende Sätze nur aus eigenen Zahlen, rund 30 deutsche Vorlagen, wechselnd (Tag als Anker, ohne Speicher), Beobachtung ohne Urteil, mit Aus-Schalter; keine Zitate, kein Fremdtext, keine KI.
- **5a** «Neu für dich»: erreicht eine Auswertung genug Daten, meldet die App sie einmal mit «Ansehen». Dafür merkt sich das Gerät, was schon gezeigt wurde (neue Merkdatei in `meta`, nicht im Backup, wie «Was die App über dich weiss»). **Neue Datenspeicherung: Noah hat Ja gesagt; getestet wird mit der Kopie eines Backups** (Block 5, Daten-Ausnahme).
- Nicht doppelt: «Von der Uhr gezählt», «Muster lernen», «Letztes Mal» für Uhr (Noah 07.12. 00:29, Auswahl 4.1 bis 4.3) bleiben bei ihren Threads.
