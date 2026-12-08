# Dein Tempo nach Steigung

PR (noch nicht geöffnet) · 07.12.2026 · Auftrag: Noah «1a, ohne mitbauen» (Thread «Lernen: Tempo nach Steigung aus GPX»)

## Was ist neu
- In «Dein Tempo» (`#/debrief/pace`) steht unter den kleinen Diagrammen die Karte **«Tempo nach Steigung»**: dein Tempo auf sieben Arten von Steigung (steil bergab bis sehr steil bergauf), gelernt aus deinen aufgezeichneten Fahrten (`src/lib/tempo-steigung.js`).
- Eine **Probe** sagt ehrlich, ob das deine Fahrten besser schätzt als die zwei Zahlen der Regel: Sie lässt jede Fahrt weg, lernt aus den anderen, schätzt die weggelassene und vergleicht mit ihrer echten Fahrzeit. «Besser» steht nur da, wenn die Probe es sagt.
- «Deine nächsten Touren, auf beide Arten geschätzt»: bis zu drei kommende Touren mit Route, mit der Zeit nach Steigung und der Zeit nach deiner Regel nebeneinander.
- Neue Fahrten, die du hochlädst, behalten pro Steigung nur Kilometer und Sekunden (kleine Tabelle, `grades` an der Fahrt in «Dein Tempo»). «Steigungen zu deinen Fahrten ergänzen» liest die Dateien älterer Fahrten noch einmal (auf dem Gerät) und ergänzt diese Tabelle bei Fahrten, die schon in «Dein Tempo» stehen.

## Was fällt weg oder rutscht tiefer
- nichts. Die Fahrzeit überall in der App rechnet unverändert mit deiner Regel (km/h und Höhenmeter pro Stunde); die Zeit nach Steigung steht nur in dieser Karte, ausdrücklich so benannt.

## Selbst entschieden
- Prüfregel Block 1: (1) Die Karte sagt in einem Satz, was sie ist, und zeigt vor der Kurve nur eine Zeile zum Ergänzen; (2) nichts Neues über dem Inhalt, sie steht am Ende der linken Spalte unter den Diagrammen und nur, wenn schon Fahrten da sind; (3) nichts wurde schlechter, kein bestehender Text und keine Zahl ändert sich.
- Keine neue Seite, kein Eintrag in `features.js`: die Karte lebt auf «Dein Tempo». Absprung, «Gut zu wissen» und leerer Zustand sind die Zeilen der Karte selbst («Die Kurve braucht 5 Fahrten …»).
- Stücke von 250 m, sieben Klassen, Höhen geglättet wie beim feinen Höhenprofil; Mindest-Weg pro Klasse 5 km, sonst wird das Tempo der nächsten Klasse geliehen und so benannt.
- Die Kurve zählt Weg durch Zeit pro Klasse (nicht Mittel der Stücke), damit sie Fahrzeiten richtig aufaddiert und mit nur Summen pro Fahrt auskommt.
- Die Fahrzeit der Touren bleibt bei der Regel, solange Noah nicht sagt, dass die Kurve sie ersetzen soll.

## Entscheide (eigene Datei `docs/decisions/tempo-nach-steigung.md`)
- 07.12.2026: «Tempo nach Steigung» als Lernprojekt, Noah baut nicht mit (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient der Klarheit («wie schnell bin ich wo?») und dem Leitfaden; keine Änderung an Plan-Dateien.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › … › «Dein Tempo» öffnen (`#/debrief/pace`): unter den kleinen Diagrammen steht «Tempo nach Steigung».
2. «Steigungen zu deinen Fahrten ergänzen» tippen und GPX-Dateien älterer Fahrten wählen: «n Fahrten haben ihre Steigungen bekommen».
3. Ab 5 Fahrten: sieben Zeilen mit km/h, darunter die Probe-Zeile.
