# Tagesakte: alles von einem Tag auf einem Blatt

29.12.2026 · Auftrag: Noah «alle Ideen 1-9, 2c» (Thread «Tür «Was die App über dich weiss» bauen», Paket A, Idee 2)

- Noah wählte für die Analysen-Idee 2 «c». Gebaut als Knopf «Alles von diesem Tag ansehen» im Fenster eines angetippten Tages (das gemeinsame Fenster `ChartSheet` bekommt dafür die Angabe `day`; die Fenster mit einem echten Kalendertag geben sie mit) und im Tagesblatt der Woche. Verworfen: eine eigene Seite (die Tür dorthin wäre ein neuer Block; der Tag wird dort gebraucht, wo man ihn antippt) und eine neue Zahl (alles kommt aus den bestehenden Stellen: `messwerte.js`, `auswerten/normal.js`, `flow/alle-aktivitaeten.js`, `daydata.js`, `ruhe/anlass.js`).
- Nichts wird gespeichert, nichts bewertet: das Blatt liest nur; «über deiner üblichen Spanne» ist eine Beobachtung, kein Urteil.
- «Was die App an dem Tag sagte» kann nicht nachgerechnet werden (die Zeilen der App werden nicht gespeichert); das Blatt zeigt deshalb nur, was die App festhält: den Ruhe-Vorschlag des Tages und deine Antwort darauf.
