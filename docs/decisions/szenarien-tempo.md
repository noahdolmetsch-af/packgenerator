# Szenarien, Paket 1: drei Tempi nebeneinander

17.12.2026 · Noah 17.12. 06:18 (Karte «Gross: Szenarien vergleichen», P2 des UX-Entwurfs «Rennplanung Soll–Ist»): vorsichtig, realistisch und ehrgeizig nebeneinander für Zeit, Gewicht, Energie und Schlaf, mit gespeicherten Ständen, in mehreren Paketen mit Bildern je Paket. Funktionsstopp ist aufgehoben (16.12.).

- Paket 1 (dieses): Tabelle «Drei Tempi nebeneinander» im Kasten «Szenarien» (Reiter Plan). «Wie geplant» ist der Plan, wie er ist; «Vorsichtig» und «Ehrgeizig» verschieben Tempo auf der Ebene und am Berg (je 10 %), Stopps und Müdigkeit (je 5 Punkte) und die Fahrstunden pro Tag (je 1 Stunde) innerhalb der Grenzen der Annahmen. Die Regeln stehen in `PACE_RULES` (`overview.js`).
- Gezeigt: Tempo, Stopps, Tage, Ziel, Fahren pro Tag, Schlaf gesamt, Risiken. Gewicht, Energie und Folgen kommen in den nächsten Paketen.
- Es wird nichts gespeichert, ausser Noah tippt «Dieses Tempo nehmen»: dann kommen die geänderten Werte in die schon bestehenden eigenen Annahmen (`assume`, Form unverändert), mit Rückgängig. Keine neue Datenform, kein Backup-Test nötig.
- Gespeicherte Szenarien bleiben unverändert darunter.
