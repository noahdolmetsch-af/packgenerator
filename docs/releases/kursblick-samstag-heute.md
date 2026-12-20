# Samstag: die Woche in einer Zeile auf Heute

PR (Nummer beim Öffnen) · 19.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b», Antwort 5b (Thread «Kursblick mit ruhigem Wochensatz»)

Vorher: Der Satz der Woche stand nur im Kursblick; wer Kursblick nicht öffnete, sah ihn nie.
Nachher: Am Samstag (ausser nachts) steht in der Tageskarte auf Heute eine ruhige Zeile «Kursblick · Die Woche bis Freitag, …» mit dem Satz der Woche; ein Tipp öffnet Kursblick.

## Was ist neu
- **Zeile in der Tageskarte** (`src/lib/home/KursWocheZeile.svelte`, am Ende von `TagesKarte.svelte`, Teil Morgen, Tag und Abend): nur am Samstag, Symbol, kleiner Kopf «Kursblick · Die Woche bis Freitag, …», darunter der Satz fett, Pfeil nach rechts, ganze Zeile ist ein Link auf `#/kurse`.
- **Ohne Netz** (`src/lib/kurse/heutesatz.js`): liest nur die Kurse aus dem Speicher, den Kursblick schon füllt (Cache API `kursblick-v1`), und rechnet den Satz mit denselben Regeln (`wochensatz.js`, `woche.js`). Die Datei wird erst am Samstag mit `import()` geladen; Heute bleibt an allen anderen Tagen gleich schwer.

## Was fällt weg oder rutscht tiefer
- nichts. Am Samstag wird die Tageskarte um eine Zeile länger.

## Selbst entschieden
- Prüfregel (Block 1): Die Zeile erklärt sich selbst («Kursblick · Die Woche bis Freitag, …» sagt, woher und wovon), nichts ist überladen (eine Zeile, nur einmal pro Woche, nicht nachts), nichts ist schlechter (die anderen Tage bleiben unverändert, Heute lädt nichts Neues).
- Nur der Markt-Satz steht auf Heute; der eigene Satz (Gold gegenüber dem Referenztag, Ziele) bleibt im Kursblick, damit auf Heute nichts über eigenes Geld steht.
- Hat Kursblick auf dem Gerät noch nie Kurse geholt, fehlt die Zeile still (kein leerer Platz, kein Hinweis): Heute fragt den Kursdienst nie.
- Die Zeile sitzt am Ende der Tageskarte, nach den Punkten des Tages, damit sie nichts Wichtigeres nach unten schiebt.
- Fertig-Regel: Kursblick hat keine Einträge in `features.js`; die Zeile selbst ist der Absprung von Heute in den Kursblick; das leere Bild ist «keine Zeile».

## Entscheide (eigene Datei `docs/decisions/kursblick-samstag-heute.md`)
- 19.12.2026: Noah «5b»: Satz zusätzlich am Samstag als Zeile in der Tageskarte.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Satz der Woche oben und Samstagszeile auf Heute gebaut.

## Backup
- Keine Änderung an Daten, Backup, Sync oder `api/`. Liest nur den Kurs-Speicher von Kursblick.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick einmal öffnen, damit die Kurse auf dem Gerät sind.
2. Am Samstag Heute öffnen: in der Tageskarte unten «Kursblick · Die Woche bis Freitag, …» mit einem Satz.
3. Zeile antippen: Kursblick öffnet sich mit demselben Satz oben.
4. An einem anderen Tag: keine Zeile.
