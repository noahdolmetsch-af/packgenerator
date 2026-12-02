# Was beim ersten Bild von Heute gebraucht wird, gehört zu `ready`

01.12.2026 · Auftrag: Koordination 01.12.2026 20:09/20:22 (Reparatur nach PR 1985), Thread «App doppelt so schnell machen»

- Seit `ready` in `Home.svelte` alle Speicher in einem Zug liest (PR 1985), meldet es früher. Jeder Speicher, aus dem eine Zeile von Heute gebaut wird, die schon beim ersten Bild stehen soll, gehört deshalb zu `ready`; ein Speicher, der mit `?? []` weich nachgereicht wird, lässt die Liste nach dem ersten Bild wachsen (Sprung).
- Betroffen waren `bagsQ`, `learnQ` und `mainLogQ` (Hinweise unter «Jetzt dran»). Der Test `jetzt-dran-ruhig` wird nicht angepasst: er wartet auf den fertigen Zustand, und Heute liefert ihn jetzt.
- Für das geplante stückweise Anzeigen von Heute (jeder Baustein mit seinen Daten): Platz vorab reservieren, damit nichts springt; kein Baustein füllt sich nach dem ersten Bild einzeln.
