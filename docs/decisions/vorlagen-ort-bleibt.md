# Vorlagen-Seite bleibt am Ort (Impeccable-Test 01.01.2027)

Noah 01.01.2027 02:33 (Zürich): «impeccable test für https://noahdolmetsch-af.github.io/packgenerator/#/pack/templates?von=mitnehmen». Der Koordinator bestätigte 01:41 UTC: Reparaturen brauchen kein Startzeichen, der Test-Thread baut sie selbst.

- Die Vorlagen-Seite steht an zwei Orten (Touren und, mit `?von=mitnehmen`, Velos und Material; Noah «1a» 18.12.2026). Eine einzelne Vorlage und «Neue Vorlage» trugen den Ort bisher nicht mit und sprangen nach Touren. Jetzt tragen ihre Adressen `?von=mitnehmen` mit, wenn die Liste so geöffnet wurde (`src/lib/tpl/view.js`, `FROM_MITNEHMEN`).
- «Verwerfen» im Fenster «Neue Tour» führt zur Seite zurück, von der das Fenster gerufen wurde (`newTrip(id, null, zurück)`); angelegt oder von selbst gespeichert bleibt man auf der Tour.
- Offen, beim Bericht `notes/impeccable-vorlagen-2027-01-01/bericht.md` als Fragen an Noah: F1 Aufräumen-Karte, F4 Zeile «Auf dieser Seite», F5 Text der Zeilen, F6 «Aus deinen Touren», Sammel-Knopf für Beschreibungen.
