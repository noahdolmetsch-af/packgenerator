# Einen Abend verpasst? Am Morgen nachtragen

PR (Nummer folgt) · 19.12.2026 · Auftrag: Noah «1-5a», Frage 2a (Thread «Lücken in meinen Daten erfassen»)

## Was ist neu
- Heute › Frage des Moments: Nach Schlaf und Akku fragt der Streifen bis 12 Uhr «Und gestern Abend?», wenn Stimmung oder Zufriedenheit von gestern offen blieben. Eine Frage nach der anderen, ein Tipp speichert für gestern; «Nicht jetzt» legt sie für heute weg. Dasselbe steht oben auf der Morgenseite (`#/check/morning`).
- Morgen-Mitteilung (Täglich › Morgen): zwei Knöpfe «Gut» und «Müde». Ein Tipp speichert den Akku des Morgens, ohne die App zu öffnen; beim nächsten Öffnen steht er wie eine Antwort im Streifen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfregel (Block 1): Erklärt sich die Seite selbst? Ja, die Zeile sagt «Und gestern Abend?» über der Frage. Überladen? Nein, sie kommt nur nach den Morgenfragen, nur bis 12 Uhr und nur, wenn gestern etwas offen blieb. Schlechter geworden? Nein, «Nicht jetzt» legt sie weg; der Dank kommt danach wie vorher.
- Nachgefragt werden die zwei Abend-Kernfragen (Stimmung, Zufriedenheit), nicht der Akku: der Akku von heute Morgen ist schon gefragt, und der Akku von gestern Abend ist im Rückblick wenig verlässlich.
- Nur wer in den letzten 14 Tagen abends geantwortet hat, wird gefragt; wer gestern Abend «Heute nicht» gewählt hat, wird nicht nochmals gefragt.
- Die nachgetragene Antwort steht ohne Uhrzeit (sonst würde der Vorschlag für die Abend-Erinnerung eine falsche Zeit lernen).
- «Gut» speichert den Akku 7, «Müde» den Akku 3 (Skala 1 bis 10). Die Knöpfe folgen der Sprache des Handys, weil die Mitteilung die Einstellung der App nicht lesen kann. Der Server (`api/`) ändert sich nicht: die Knöpfe hängt das Handy selbst an die Morgen-Mitteilung.
- Ohne Bild für «Was ist neu»: die Mitteilung lässt sich nicht im Bild der App zeigen; der Punkt auf Heute nennt, wann er erscheint.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Einen Abend die Abendfragen offen lassen. Am Morgen auf Heute Schlaf und Akku beantworten: «Und gestern Abend?» erscheint; ein Tipp speichert für gestern.
2. Mit eingeschalteter Morgen-Mitteilung in der Mitteilung «Gut» tippen, dann die App öffnen: Der Akku des Tages steht auf 7.
