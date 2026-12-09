# Heute ruhiger: «Abschnitte» als Zeile, Frage am Abend unter «Heute abhaken»

08.12.2026 · Auftrag: Noah «1 anderer Vorschlag? 2a 3a 4a» und «d» zum Knopf «Abschnitte» (impeccable-Test Heute, Bilder `/mnt/project-files/impeccable-taeglich/einzeltests/2026-12-08/heute/`)

- **Abschnitte (Punkt 1, «d»):** Der Knopf schwebt nicht mehr. Er steht als ruhige Zeile «Abschnitte ▾» direkt unter dem Gruss (Heute: Baustein `AbschnitteZeile.svelte`, Reihenfolge 0), unter der Kopfzeile von Velos und unter dem Kopf der Tour-Seite, und scrollt mit dem Inhalt weg. Wer weiter unten ist, tippt in der unteren Leiste auf «Heute» (springt nach oben, `scrollmem.js`). So verdeckt nichts mehr «Nicht jetzt», «Backup fällig» oder «Weiter mit Losfahren». Ersetzt «schwebt unter der Kopfzeile rechts nach anderthalb Bildschirmen» aus `abschnitte-knopf.md`.
- **Frage am Abend (Punkt 4a):** Am Handy steht abends «Heute abhaken» zuerst und die Frage am Abend direkt darunter (vorher schob die Frage «Heute abhaken» von ca. 450 auf ca. 757 px). Der Baustein darf dafür seine Reihenfolge je nach Lage wählen (`orderOf(h)` in `Bausteine.svelte`). Die Frage am Morgen bleibt oben (Noah «1» 07.12.2026), der Computer bleibt wie er war (Frage neben «Für heute»).
- **Gewählte Lesart:** nur die Frage am Abend zieht um. Wer sie auch am Morgen unter «Heute abhaken» will, sagt es.
