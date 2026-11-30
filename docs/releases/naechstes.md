# Ein «Als Nächstes» pro Tour

PR #1937 · 30.11.2026 · Auftrag: Noah «1a» (Gesamttest UX, Fund 1); Thread «Packen nach Taschen am Bike ausbauen»

## Was ist neu
- **Eine Regel:** `src/lib/tourpfad/naechstes.js` (`tourNext`) gibt die erste offene Zeile des Tour-Pfads weiter. «Meine Tour» auf Heute las sie schon so; jetzt lesen sie auch die Karten bei Touren › Packen (`PackKarten.svelte`) und der Hauptknopf unter dem Titel der Tour-Seite (`CalmPack.svelte`).
- **Ein Text:** «Weiter mit Route», «… Wetter», «… Körper», «… Packen» und so weiter, überall gleich.
- **Der richtige Ort:** Route, Wetter, Anreise und Etappen springen zur Karte auf der Tour-Seite; Packen öffnet die Packliste (am wartenden Schritt, wie vorher); die anderen Zeilen öffnen ihre Seite für diese Tour.

## Was fällt weg oder rutscht tiefer
- Der Knopf «Weiter zu Packen» auf der Tour-Seite sagt nicht mehr immer «Packen»: ist vorher etwas offen (zum Beispiel die Route oder die Form), steht dort dieser Schritt. «Weiter: Kleider» auf den Karten bei Touren heisst jetzt «Weiter mit …» und nennt den Schritt der Tour; den Packschritt zeigt die Packliste selbst.
- Der Reiter «Packen» der Tour-Seite führt weiter direkt in die Packliste.

## Selbst entschieden
- Gelesen wird der Tour-Pfad, wie auf Heute: ist die Form oder die Velopflege unbekannt (keine Körperdaten, kein Velo-Stand), steht «Körper» oder «Velo» vor «Packen». Das ist die Regel von «Meine Tour»; ich habe sie nicht für diese Orte geändert, damit überall dasselbe steht.
- Ist nichts offen (alles gepackt und bereit) oder die Tour läuft schon, bleiben die bisherigen Knöpfe («Alles gepackt», «Weiter zu Unterwegs»).
- Keine neue Seite, keine neuen Daten, kein neuer deutscher Text ausser der News; «Weiter mit {title}» gab es schon.
- Wächter: `tests/tournext.test.js` (Regel), angepasst `areas`, `pack-calm`, `pack-karten`, `rundgang-trip` (die Tour kennt dort Form und Velo, damit «Packen» dran ist und die Rückfrage bleibt getestet).

## Entscheide (eigene Datei `docs/decisions/naechstes.md`)
- 30.11.2026: ein «Als Nächstes» pro Tour (Noah «1a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: Karte «Meine Tour» ansehen, den Knopf lesen.
2. Touren: die Karte derselben Tour, der Knopf sagt dasselbe.
3. Tour-Seite: der Hauptknopf unter dem Titel sagt dasselbe; ein Tipp führt zur Karte oder Seite dieses Schritts.
