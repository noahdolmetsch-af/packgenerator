# Die Abschnitte unter der Einkehr als Zeilen

13.12.2026 · Auftrag: Noah «3a» (Thread «Lange Seiten einklappen und vereinfachen»; Heute bleibt unberührt, «5b»)

- Auf der Tourseite der Tourenvorschläge sind «Wo schlafen», «Höhe und Untergrund», «Anreise mit dem Zug» und «Neuland auf dieser Tour» am Handy je eine Zeile mit einem Satz Inhalt (`CardFold`, gemerkt pro Karte). Die Einkehr bleibt offen (Hauptsache der Seite), «Passt die Tour zu mir?» und Wetter bleiben, wie sie sind.
- Der Baustein `CardFold` hat dafür `keepMounted`: zugeklappt bleibt der Teil in der Seite (versteckt), weil «Tour planen» den Schlafplatz (`sleepKind`) und die Verbindung (`timetable`) aus ihm liest.
- Die Zeile «Springe zu» öffnet einen zugeklappten Teil und scrollt erst dann hin.
- Am Computer bleibt alles offen wie bisher (der Baustein klappt nur am Handy zu).
