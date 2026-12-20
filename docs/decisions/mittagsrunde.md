# Mittagsrunde: die dritte Runde von «Wi gaht's?» (Noah «1a», 20.12.2026)

Thread «Wi gaht's + Datenanalyse», Auftrag: «ich möchte jeden Tag 2-3 Fragerunden, mit möglichst allen Fragen».

- **1a** Eine dritte Runde um 13:00, die Mittagsrunde: eigene Karte oben im Teil «Tag» (11–18 Uhr) der Tageskarte auf Heute, dazu eine Mitteilung um 13:00 in der Karte «Täglich» (aus, bis sie eingeschaltet wird).
- Im Modell (`rounds.midday`, Standard 13:00): eine Frage, deren eigene Zeit zwischen 11:00 und 17:59 liegt, fragt jetzt in der Mittagsrunde (vorher in der Abendrunde). Wer vor 11:00 fragt, bleibt in der Morgenrunde, wer ab 18:00 fragt, in der Abendrunde.
- Die Stimmung fragt mittags und abends (`at('13:00', '20:00')`); es gibt eine Antwort pro Tag; wer mittags antwortet, wird abends nicht noch einmal gefragt (die Abend-Karte zeigt sie als beantwortet).
- Die Seiten bleiben Morgen und Abend: eine ausgeschaltete Frage der Tagesmitte wird auf der Abendseite unter «Weitere Fragen» angeboten.
- Ohne die feste Runde (Runden aus) bleibt alles wie vorher.
