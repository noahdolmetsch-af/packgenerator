# Am Velo gemacht

29.12.2026 · Auftrag: Noah «1a, b und d, 2a, 3a, 4a, 5a b c» (Thread «Kette geölt schnell erfassen»)

- **Eine Aktion «Am Velo gemacht»** statt vieler Einzelknöpfe: zuerst was (Kette geölt, Velo gewaschen, Dichtmilch, Reifen gepumpt, Etwas anderes mit eigenem Text), dann das Velo, dann «Eintragen». Drei Wege hinein: das «+»-Menü (Noah 1a), eine Kachel «Kette geölt» als letzte Kachel von «Heute abhaken» (1b) und die Suche, in der «kette» sofort die Velos zeigt (1d). Verworfen: nur die Suche verbessern (d allein).
- **Das Velo wird immer gefragt** (2a): das zuletzt gefahrene steht oben und ist vorgewählt, die anderen darunter. Hat Noah nur ein Velo, trägt ein Tipp auf die Arbeit sofort für heute ein (kein Datum, kein Produkt, dafür schnell).
- **Geschrieben wird, was die Knöpfe von Heute schon schreiben** (`quickLog`: Eintrag am Teil mit Datum und km; die Wäschen in `bike.washes`); neu nur «Etwas anderes» in `bike.jobs` [{ date, km, text, by }] und das Öl oder Wachs der Kette als Feld `product` am Eintrag. Keine neue Tabelle, kein Schema. Die Namen der Öle und Wachse merkt sich die Einstellung `amvelo.products` (nur dieses Gerät, im Backup).
- **Eigene Ideen von Noah gewählt** (5a b c): (a) die Meldung nach dem Eintrag sagt, wann es zuletzt war und wie viele km her, und bei der Kette «Nächstes Mal in etwa 150 km» (das eigene Intervall des Velos); (b) das Datum nachtragen: Heute, Gestern, Vor 2 Tagen, Anderer Tag (die km kommen aus dem Kilometerbuch des Tages); (c) «Womit?» bei der Kette, freiwillig.
- **Verlauf pro Velo** (4a): Log und Verlauf werden eine Liste (eigener Schritt, eigener PR; siehe `docs/decisions/verlauf-eine-liste.md`).
