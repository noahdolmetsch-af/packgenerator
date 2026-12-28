# Prüfung: ein Label bricht keinen laufenden Handy-Teil mehr ab

28.12.2026 · Auftrag: Noah «Ja» (Frage des Koordinators: die Handy-Prüfung bricht manchmal grundlos ab und hält Änderungen auf; kleine Änderung an der Prüf-Einstellung dauerhaft beheben?)

- Ursache (Bündler, belegt am Lauf 52194054909 und 52194055128, 28.12. 00:19 UTC): die Labels `ok` und `voll` starten je einen Lauf mit denselben Handy-Teilen und derselben Gruppe `e2e-part-<PR>-<Teil>`. Mit `cancel-in-progress: true` bricht der zweite Lauf die Teile des ersten ab, obwohl beide denselben Stand (denselben Kopf) prüfen. Der Sammel-Haken «e2e (phone)» des abgebrochenen Laufs bleibt rot und hält den Merge auf.
- Neu: `cancel-in-progress: ${{ github.event.action != 'labeled' }}` in der Aufgabe `e2e-part` von `deploy.yml`. Ein Label wartet hinter dem laufenden Teil desselben PR und bricht nichts ab. Ein Push (neuer Kopf) bricht den alten Lauf weiter ab, wie von Noah am 06.12.2026 («a und b», `ci-abbrechen-doku-leicht.md`) entschieden. `main`, Nachtlauf und Wächter bleiben unverändert.
- Preis: setzt der Bündler `voll` noch während des schnellen Laufs, beginnt der volle Lauf erst, wenn der schnelle fertig ist (bis etwa 13 Minuten später). Dafür gibt es keinen abgebrochenen Lauf mit rotem Haken mehr.
- Kein Test wird gelockert, die Auswahl der Specs ist dieselbe.
