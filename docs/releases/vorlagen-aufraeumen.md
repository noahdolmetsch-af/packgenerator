# Vorlagen und Bausteine aufräumen, «Velo und Taschen» (Packvorlagen auffindbar)

Auftrag: Noah 19.12.2026 «ja» (Altlasten aufräumen) und «1-5a» (fünf Fragen), Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- Am Ende der Seite Vorlagen steht «Aufräumen», nur wenn die App etwas findet. Jede Zeile sagt, was sie gefunden hat und warum, und hat einen Knopf: Benennen, Weglassen, Aufteilen, Zusammenlegen, Löschen, Umbenennen oder Übernehmen. Nach jedem Tipp kommt die Meldung mit «Rückgängig».
- Die Regeln sind allgemein (`src/lib/tpl/aufraeumen.js`): Bausteine ohne eigenen Namen, Temperatur-Pakete mit einem Teil (nur wenn es Wetter-Bausteine gibt), Bausteine und Vorlagen mit Test-Namen (auch archivierte Vorlagen), ein Baustein, der genau die Summe anderer ist, zwei Vorlagen desselben Bereichs mit fast denselben Teilen (90 %), technische Namen mit Bindestrichen, englische Beschreibungen.
- Beim Aufteilen und Weglassen behalten die Vorlagen genau ihre Teile (`linkEntries`). Beim Zusammenlegen zeigen die Touren der weggefallenen Vorlage auf die bleibende.
- In einer Vorlage heisst die Velo-Zeile «Velo und Taschen» (Velo und Taschenzahl darunter). «Mein Setup» beim Velo zeigt unter dem Taschenplan den Link zur Vorlage mit diesem Velo (bei mehreren zur Liste).

## Was fällt weg oder rutscht tiefer
- Nichts. Die Aufräum-Liste steht am Seitenende und verschwindet, wenn nichts mehr zu tun ist.

## Selbst entschieden
- Selbsterklärend-Prüfung: jede Zeile nennt den Grund in einem Satz und den einen Schritt; nichts steht über dem Inhalt; die Seite ist ohne Funde unverändert.
- Der Prefix der Testdaten (`test_data_…_`) zählt nicht als Test-Name, damit die Muster-Daten nicht als Test gelten; «tested» oder «testing» ebenso nicht.
- Kein «Alles aufräumen»-Knopf: Noah tippt jeden Vorschlag einzeln (so zugesagt).

## Entscheide (eigene Datei `docs/decisions/vorlagen-aufraeumen.md`)
- 19.12.2026: Noah «ja» und «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Weiter: Bausteine-Seite entschlacken, Suche ordnen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material › Vorlagen öffnen, ans Ende scrollen: «Aufräumen» listet die Vorschläge. Einen antippen, dann «Rückgängig»: alles wie vorher.
2. Eine Vorlage mit Velo öffnen: die Zeile «Velo und Taschen» zeigt Velo und Taschen. Dann Velos › Mein Setup: unter dem Taschenplan führt ein Link zur Vorlage.
