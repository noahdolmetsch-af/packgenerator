# «Neu für dich»

PR #(folgt) · 10.12.2026 · Auftrag: Noah «5a» (07.12.2026), «1-7 alle umsetzen» (10.12.2026), Thread «App reagiert auf jeden Haken», Schritt 4

## Was ist neu
- Hat die App für eine Sportart zum ersten Mal genug Aktivitäten, um deinen Normalbereich zu kennen (ab 9 in 12 Monaten, Velo und Lauf), sagt die Karte «Letzte Aktivität» einmal: «Neu für dich: Beim Velo weiss die App jetzt, was bei dir üblich ist.» mit «Ansehen» zum Jahr der Sportart.
- Das Gerät merkt sich nur, dass es das gesagt hat (nur dieses Gerät, nicht im Backup). Die Zeile bleibt für diese Aktivität und kommt bei der nächsten nicht wieder.
- Der Schalter «Sätze zu deinen Zahlen» schaltet auch diese Zeile aus.

## Was fällt weg oder rutscht tiefer
- nichts (die Zeile ersetzt eine andere nur, wenn sie stärker ist: nach einem Rekord, vor «Fast geschafft»)

## Selbst entschieden
- Eine Art zum Start (Normalbereich), weil nur dafür eine feste Schwelle im Code steht; das Gerüst nimmt weitere auf.
- Keine Zeile auf Heute dazu und kein neuer Block: es ist die bestehende eine Zeile der Karte (Inhalt zuerst, eine Rückmeldung pro Ereignis).
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/neu-fuer-dich.md`)
- 10.12.2026: Merkdatei nur im Gerät (`meta`), getestet an der Kopie des Backups.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: Bei «Letzte Aktivität» steht nach der ersten Fahrt oder dem ersten Lauf nach dem Update einmal «Neu für dich: …» mit «Ansehen».
2. «Ansehen» öffnet das Jahr der Sportart mit dem Bereich «Das ist bei dir üblich».
3. Nach der nächsten Aktivität ist die Zeile weg. Ich › Darstellung › Bedienung › «Sätze zu deinen Zahlen» schaltet sie aus.
