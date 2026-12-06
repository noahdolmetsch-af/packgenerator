# Volle Taschen, Stufen, Verschleiss und Cut-offs

PR #<Nummer> · 06.12.2026 · Auftrag: Noah «1-4a» (Thread «Ideen aus ChatGPT-Analyse prüfen»)

## Was ist neu
- **Packliste:** Eine Tasche sagt ab 80 % ihrer Grösse schon in einer eigenen Zeile unter dem Namen «82 % voll» (auch zugeklappt), über ihrer Grösse «über 10 L». Die Gewichtskarte zeigt je Tasche «11 von 14 L · 79 %» und ein Zeichen «fast voll» oder «zu voll». Nur aus Litern, die du eingetragen hast; fehlen bei Teilen die Liter, steht «mindestens».
- **Stufen:** Jede Zeile der Packliste hat (wenn es eine gibt) eine Stufe: **Pflicht** (Erste Hilfe, dein Block «Standard»), **Empfohlen** (eine Regel hat es gebracht) oder **Optional** (als «Zu Hause lassen» markiert). Sie steht zuoberst im «Warum?»-Fenster; «Dein Vorschlag» zählt sie in einer ruhigen Zeile.
- **Verschleiss:** «Bereit zur Abfahrt?» hat eine Zeile «Verschleiss: Kette ist auf dieser Tour am Ende» (ein Tipp führt zu Velopflege › Verschleiss). Im Punkt «Velo» der Rennplanung steht dieselbe Warnung.
- **Cut-offs:** Der Punkt «Stunden pro Tag und Stopps» der Rennplanung nennt den engsten Cut-off mit seinem Puffer; unter 2 Stunden ist er eine Warnung.

## Was fällt weg oder rutscht tiefer
- nichts. «x von y L» in der geöffneten Tasche, Vorne/Hinten in «Gewicht › Mehr», die Puffer-Tabelle im Briefing und der Cut-off-Rechner im Rennmodus bleiben, wie sie sind.

## Selbst entschieden
- Selbstprüfung (Block 1): Erklärt sich die Seite selbst? Ja, die neuen Wörter stehen in bestehenden Zeilen und Fenstern. Überladen? Nein, es kommt kein neuer Block und keine neue Spalte dazu; Stufen stehen nur im Fenster und in einer Zählzeile. Schlechter? Nein, nichts fällt weg; ohne Liter oder ohne Verschleiss-Daten erscheint nichts.
- Eine Tasche, bei der Liter fehlen, bekommt «mindestens …» statt einer geratenen Zahl.
- Eine Zeile ohne Regel und ohne Marke hat keine Stufe (wie sie keine Warum-Zeile hat).
- Verschleiss ist gelb («Fast bereit»), nie rot: es ist ein Hinweis zum Planen.
- Cut-off-Grenze 2 Stunden wie im Briefing; kein neuer Einstellwert.
- Nicht gebaut: Fotoerkennung, Hersteller-Daten, Konten, Bike-Kompatibilität, KI-Analyse (siehe Entscheid).
- Fertig-Regel: Es ist keine neue Funktion und keine neue Seite, sondern vier Hinweise in bestehenden Seiten (Packliste, Dein Vorschlag, «Bereit zur Abfahrt?», Rennplanung). Darum gibt es keinen neuen Eintrag in `features.js`, keinen neuen Absprung und keinen neuen «Gut zu wissen»-Text; der App-Stand ist in den vier Zeilen ergänzt.

## Entscheide (eigene Datei `docs/decisions/tasche-voll-stufen.md`)
- 06.12.2026: Noah «1-4a»; nur echte Lücken gebaut, weil das meiste schon da war.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung an Plan oder Vorhaben.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Packen: eine Tour mit einer Tasche öffnen, deren Liter eingetragen sind, Teile mit Litern hineinlegen: ab 80 % steht in einer Zeile unter dem Namen «… % voll».
2. «Warum?» neben einer Zeile tippen, die eine Regel gebracht hat: oben steht «Empfohlen».
3. «Dein Vorschlag» öffnen: eine ruhige Zeile zählt Pflicht, Empfohlen und Optional.
4. Eine Tour mit Velo und einer langen Strecke planen, bei der eine Kette fast am Ende ist: «Bereit zur Abfahrt?» zeigt die Zeile «Verschleiss».
5. Beim Rennen die Rennplanung öffnen: «Velo» und «Stunden pro Tag und Stopps» zeigen Warnungen, wenn etwas eng ist.
