# Abend-Mitteilung mit zwei Knöpfen

29.12.2026 · Auftrag: Noah wählte «C Antworten aus der Mitteilung antippen» auf die Frage, wie die Antworten auf «Wi gaht's» weiter erleichtert werden (Thread «Erholungsnote und Langzeit-Analysen bauen», Idee 4 «Nur die Antworten weiter erleichtern»)

- Die Abend-Mitteilung bekommt zwei Knöpfe, «Guter Tag» und «Schwerer Tag», genau wie die Morgen-Mitteilung «Gut» und «Müde» hat. Ein Tipp speichert die Stimmung des Tages (8 oder 3 von 10, Frage «spass.stimmung») im Posteingang `pg-inbox`; die App nimmt sie beim nächsten Öffnen als normale Antwort (Regel: eine Antwort in der App für denselben Tag gewinnt).
- Nur die allein stehende Abend-Mitteilung (Schlüssel `moment:<Tag>`) bekommt die Knöpfe. Eine gebündelte Mitteilung («taeglich:…») hat keine, weil dann nicht klar wäre, worauf der Tipp antwortet. Verworfen: Knöpfe auch für Mittag, weil die Mittagsfragen keine Ja/Nein-Frage sind.
- Bekannte Grenze: die leise zweite Mitteilung «Runde noch offen» (90 Minuten später) wird auf dem Server geplant und kann nach einem Tipp noch kommen.
