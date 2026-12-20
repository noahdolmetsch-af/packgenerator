# Arbeit erfassen

PR (Nummer folgt) · 20.12.2026 · Auftrag: Noah «1-5a», Frage 3a (Thread «Lücken in meinen Daten erfassen»)

## Was ist neu
- Ich › Zusammenhänge › «Ebenfalls verglichen»: neuer Teil «Arbeit». Die Arbeitszeit eines Tages kommt aus drei Quellen: Haken der Aktivität «Arbeit» (mit Dauer, sonst ihre übliche Dauer), Termine im Google-Kalender, deren Titel eines deiner Wörter enthält (zu Beginn «Arbeit, Büro, Lektion», änderbar), und deine festen Tennis-Lektionen an ihrem Wochentag. Die Zeile «Letzte 7 Tage» sagt, wie viel und woher.
- Ein Knopf legt «Arbeit» als Aktivität an (Ring «Alltag»: zählt nie als Sport oder Erholung, ohne Ziel), mit Rückgängig.
- Neue Abendfrage «Wie streng war dein Tag: gemütlich oder Vollgas?» (eingeschaltet, 20:00).
- Die Zusammenhänge vergleichen Arbeitszeit und «streng» mit Schlaf, HFV und Ruhepuls der Nacht danach und mit Stimmung und Akku.
- Ich › Kompass: «Fertiges Ziel: Jobsuche» legt ein Ziel mit 8 Wochen Schritten an (zuerst Lebenslauf, dann 2 Bewerbungen pro Woche), mit Rückgängig.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfregel (Block 1): Erklärt sich die Seite selbst? Ja, der Teil «Arbeit» sagt in einem Satz, was zählt, und die Zeile «Letzte 7 Tage» zeigt woher. Überladen? Nein, er steht am Ende der Seite bei den anderen Quellen, nicht oben. Schlechter geworden? Nein.
- Die Kalender-Minuten werden bei jedem Abruf pro Tag auf dem Gerät gemerkt (wie die Zahl der Termine, `db.meta` `dayWork`), weil die Kopie des Kalenders nur 7 Tage zurückreicht; es wird kein Haken und keine Antwort geschrieben.
- Feste Lektionen zählen an ihrem Wochentag ab dem Tag, an dem die Kundin oder der Kunde angelegt wurde, und erst wenn der Tag vorbei ist; steht zur selben Zeit ein Termin mit deinen Wörtern, zählt nur der Termin. Abgesagte feste Lektionen kennt die App nicht (die Buchungen liegen nur auf dem Server).
- Ein Kalendertag über 14 Stunden zählt nicht (meist Ferien oder ein Ausflug, keine Arbeit).
- «Arbeit» bekommt das neue Symbol «Mappe».
- Jobsuche ist ein fertiges Ziel im bestehenden Kompass, keine neue Seite; die Schritte sind danach deine eigenen Wörter (ändern, löschen wie jeder Schritt).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Zusammenhänge, ganz unten «Ebenfalls verglichen»: «Neue Aktivität ‹Arbeit›» tippen, die Wörter im Kalender ändern.
2. In Aktiv lange auf «Arbeit» drücken, mit Dauer abhaken: «Letzte 7 Tage» zählt sie (ab morgen, heute zählt noch nicht).
3. Am Abend fragt «Wi gaht's?» «Wie streng war dein Tag?».
4. Ich › Kompass: «Fertiges Ziel: Jobsuche» tippen.
