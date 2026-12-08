# Die Frage des Moments steht am Handy wieder offen

PR folgt · 07.12.2026 · Auftrag: Noah «ich werde in der app nicht mehr gefragt, die fragen zu beantworten», Idee «1» (Thread «Wi gaht's + Datenanalyse»)

## Was ist neu
- Am Handy steht die Frage am Morgen oder Abend offen mit den Antwort-Knöpfen, solange von diesem Teil des Tages noch nichts beantwortet ist. Nach einer Antwort ist der Rest wieder die dünne Zeile (ein Tipp öffnet sie).
- Die Frage steht über der Karte «Letzte Aktivität», nicht mehr darunter. Am Computer ändert sich nichts (zwei Spalten, «Letzte Aktivität» zuoberst).

## Was fällt weg oder rutscht tiefer
- Am Handy ist die Seite vor der ersten Antwort etwa 150 Pixel länger, «Letzte Aktivität» rutscht dafür tiefer. Die dünne Zeile gibt es erst nach einer Antwort.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: die Frage ist das, was man beim Öffnen sieht; sie hat «Heute nicht» und verschwindet dann.
- Nur der Anfang jedes Teils des Tages ist offen; danach bleibt Noahs Entscheid «a» vom 5.12.2026 (dünne Zeile, damit «Heute abhaken» auf den ersten Bildschirm passt).

## Entscheide (eigene Datei `docs/decisions/frage-offen-handy.md`)
- 07.12.2026: Noah «1» (offen, bis du antwortest, und über «Letzte Aktivität»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Heute am Handy, bevor du heute etwas beantwortet hast: Die Frage steht offen, über «Letzte Aktivität».
2. Beantworte sie mit einem Tipp: Die nächste Frage ist die dünne Zeile; ein Tipp öffnet sie.
3. «Heute nicht» auf der offenen Frage: Sie verschwindet für heute.
