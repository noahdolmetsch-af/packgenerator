# Kursblick am Samstag in der Tageskarte

19.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b», Antwort 5b (Thread «Kursblick mit ruhigem Wochensatz»)

- **Am Samstag eine ruhige Zeile in der Tageskarte auf Heute** mit dem Satz der Woche aus Kursblick («Kursblick · Die Woche bis Freitag, …»); ein Tipp öffnet Kursblick. Nicht in der Nacht, an den anderen Tagen nie.
- Sie liest nur die Kurse, die Kursblick auf diesem Gerät gespeichert hat: Heute fragt den Kursdienst nie, und `src/lib/kurse/heutesatz.js` lädt erst am Samstag (`import()`), damit Heute nicht schwerer startet. Hat Kursblick noch nie Kurse geholt, fehlt die Zeile einfach.
- Nur der Markt-Satz steht auf Heute; der eigene Satz (Gold gegenüber dem Referenztag, Ziele) bleibt im Kursblick, damit auf Heute nichts über eigenes Geld steht.
- Es gilt weiter, was `kursblick-wochensatz.md` sagt: feste Woche Freitag bis Freitag, feste Regeln ohne KI, keine Mitteilung, nur Beobachtungen.
