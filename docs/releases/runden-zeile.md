# Runden-Zeile und Nachfassen: offene Fragerunden nicht übersehen

PR folgt · 20.12.2026 · Auftrag: Noah «1a 2c … 3a 4a» (Thread «Wi gaht's + Datenanalyse»), Punkte 3a und 4a

## Was ist neu
- **Runden-Zeile** ganz oben auf Heute: «Runde Mittag: 5 Fragen warten ›» (oder «Runde Morgen», «Runde Abend»). Sie zählt herunter, bis die Runde beantwortet oder weggelegt ist, und führt mit einem Tipp zur Runde. Unter dem Titel steht die nächste Frage der Runde, damit man gleich sieht, worum es geht.
- Solange die Zeile steht, fehlt die einzelne Frage unter dem Gruss (die Runde fragt dieselben Fragen und mehr).
- **Nachfassen:** bleibt eine Runde offen, kommt 90 Minuten nach ihrer Mitteilung eine zweite, leise («Runde noch offen»), nie nach 22:30. Ist die Runde beantwortet, kommt sie nicht.

## Was fällt weg oder rutscht tiefer
- Die einzelne Frage unter dem Gruss steht nicht mehr, solange eine Runde offen ist; ihre Fragen stehen in der Runde (Mittag und Abend in der Tageskarte, Morgen im Fenster hinter der Zeile).

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: eine ruhige Zeile statt der Frage, gleiche Höhe wie «Die App wartet auf dich»; sie steht nur, wenn etwas wartet.
- Die Zeile ist ein fester Baustein (`FIXED_BLOCKS`), kein Teil der frei anordenbaren Liste, wie die anderen Warnzeilen.
- Das Nachfassen gibt es nur für die drei Frage-Runden, nicht für Wochenplan und Wiegen.

## Entscheide (eigene Datei)
- `docs/decisions/runden-zeile.md` (Noah «3a» «4a», 20.12.2026)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute zwischen 11 und 18 Uhr: ganz oben steht «Runde Mittag: 2 Fragen warten ›»; die einzelne Frage unter dem Gruss fehlt. Beide Fragen beantworten: die Zeile verschwindet.
2. Ich › Erinnerungen aufs Handy, Karte «Täglich»: Mittag einschalten; eine Runde offen lassen: 90 Minuten nach der Zeit kommt «Runde noch offen».
