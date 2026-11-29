# Heute in Bausteine aufteilen

29.11.2026 · Auftrag: Noah «a» (Thread «Heute in Bausteine aufteilen»)

- Die Seite Heute wird technisch in einzelne Dateien («Bausteine») geteilt, ohne etwas Sichtbares zu ändern (Grund: mehrere PRs auf Heute sollen gleichzeitig laufen können, ohne sich in die Quere zu kommen; verworfen: die Seite wie bisher in einer Datei lassen und «nur ein Heute-PR zur Zeit» beim Bündler behalten).
- Neue Blöcke (Tagesempfehlung, «Auf Kurs?», Abenteuer-Zeile, Meditation/Challenges) docken als eigene Datei an (`src/lib/home/heute/README.md`), statt `Home.svelte` zu ändern.
- Danach kann der Bündler die Regel «nur ein Heute-PR zur Zeit» lockern: PRs, die verschiedene Bausteine ändern, dürfen gleichzeitig laufen; PRs, die `Home.svelte` selbst ändern (Daten, Rahmen), bleiben einzeln.
