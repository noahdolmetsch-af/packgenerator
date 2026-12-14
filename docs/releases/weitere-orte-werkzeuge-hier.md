# Weitere Orte offen, Werkzeuge dort, wo man sie braucht

PR folgt · 13.12.2026 · Auftrag: Noah «2b» (13.12.2026) und «7-8 in 1 thread» (13.12.2026 17:52), Vorschläge 7 und 8 des kompletten Navigationstests (Thread «Ich-Menü und Werkzeuge vereinfachen»)

## Was ist neu
- **Weitere Orte (7):** Unter Ich ist das zugeklappte «Mehr» weg. Stattdessen steht unter «Hilfe» die offene Liste «Weitere Orte» mit zehn Orten als Chips (Favoriten, Kursblick, Hören, Neue Gemeinden, Träume Wunschliste Ideen, Angebote und Anfragen, Projekt-Ablage, Meine KI-Projekte, Kleine Apps, Selten gebraucht). Das Menü am Handy zeigt unter «Weitere Orte» genau dieselbe Liste (eine Quelle, `src/lib/nav/menumore.js`), dazu «Hilfe und Funktionen». Vorher standen dort nur fünf Zeilen, Kursblick und Hören doppelt.
- «Ausprobieren», «Aufräumen von Testdaten» und «Test- und Beispiel-Reste» stehen in der geschlossenen Zeile «Ausprobieren und Aufräumen» (sie sind keine Orte).
- **Werkzeuge hier (8):** Am Seitenende steht die Zeile «Werkzeuge hier» auf der Tour-Seite (Tour-Kosten; bei einer Tour im Ausland auch Zeitzonen, Sätze und Währungen), bei Setup (neu auch Sitzposition) und bei Material (Kisten-Etiketten, Strichcode, Packliste per Foto). Der Werkzeugkasten bleibt die Heimat unter Touren.

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Acht Orte rücken von «Ich › Mehr» (2 Tipps) auf «Ich» (1 Tipp). Ausprobieren und Aufräumen bleibt unter Ich, in einer zugeklappten Zeile mit neuem Namen.

## Selbst entschieden
- Selbsterklärend-Prüfung: (1) Die Liste hat Namen und Erklärzeile je Ort, die Überschrift sagt, was drin ist. (2) Über dem Inhalt steht nichts Neues: Die Liste steht unter «Hilfe», die Werkzeug-Zeile am Seitenende. (3) Die Ich-Seite ist länger; die Dichte-Wächter laufen. Nichts ist schlechter: kein Weg ist länger geworden.
- Favoriten und Neue Gemeinden stehen jetzt auch unter Ich, damit die Liste wirklich gleich ist.
- Die Zeile «Werkzeuge hier» ist die bestehende Zeile «Passt hier» mit eigener Überschrift, keine neue Bauart.
- `src/lib/nav/weiter.js` bleibt unberührt (gehört dem Navigationstest-Thread, PR 2354).

## Entscheide (eigene Dateien)
- 13.12.2026: `docs/decisions/weitere-orte-offen.md` und `docs/decisions/werkzeuge-im-zusammenhang.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient der Klarheit und Auffindbarkeit (Navigationstest, Vorschläge 7 und 8); ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Ich: unter «Hilfe» steht «Weitere Orte» offen; tippe «Selten gebraucht»: die Seite öffnet sich.
2. Am Handy: tippe «Menü»: am Ende stehen dieselben Orte unter «Weitere Orte».
3. Öffne eine Tour im Ausland: am Ende der Seite steht «Werkzeuge hier» mit Tour-Kosten, Zeitzonen, Sätzen und Währungen; tippe «Tour-Kosten».
4. Öffne Velos › Setup: «Werkzeuge hier» hat jetzt auch «Sitzposition».
