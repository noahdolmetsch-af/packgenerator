# Fragedichte und Ausblenden in der Runde (Noah «2c», 20.12.2026)

Thread «Wi gaht's + Datenanalyse», Auftrag: «ich möchte jeden Tag 2-3 Fragerunden, mit möglichst allen Fragen».

- **2c** Ein Regler «Wenig · Mehr · Alle» (`density` in den Einstellungen der Fragen): Wenig = die Startliste (22), Mehr = Startliste plus `MORE_ON` (etwa 40, verteilt auf die drei Runden), Alle = jede Frage, die nicht in eine andere zusammengelegt ist (`MERGED_INTO`). Was die Person selbst an- oder ausgeschaltet hat (`q[id].on`), gilt in jeder Stufe.
- Dazu: eine Frage lässt sich gleich in der Runde auf Heute ausblenden («…» → «Ausblenden», mit Rückgängig) und später in den Einstellungen (Schalter der Gruppe) wieder einblenden.
- Einmalig (`fragedichte2026`, `update.fragedichte2026`): eine gespeicherte Liste ohne gewählte Dichte bekommt «Mehr», weil Noah zu wenig Fragen beantwortet hat. Eine gewählte Dichte und eigene Schalter bleiben.
- `density` wird nur gespeichert, wenn sie gewählt wurde (nie `null`): eine frisch angelegte Liste soll beim Abgleich die Wahl eines anderen Geräts nicht überschreiben.
