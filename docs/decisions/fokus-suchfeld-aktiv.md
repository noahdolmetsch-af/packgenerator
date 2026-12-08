# Fokusrahmen am Suchfeld «Aktivität suchen» (B-02)

Noah hat Fund B-02 des wöchentlichen better-interface-Laufs vom 07.12.2026 freigegeben (Knopf «Freigeben»): Das Suchfeld unter Aktiv › Meine Aktivitäten soll bei Tastaturbedienung denselben sichtbaren Rahmen bekommen wie in Auswerten.

- Umsetzung: `.srch:focus-within { outline: var(--focus-ring); outline-offset: 2px; }` in `src/pages/flow/MySports.svelte`, gleiche Art wie `ListTable.svelte`.
- Ein eigener PR, Bilder vorher (Noah «alles Sichtbare mit Bildern»).
- Nicht Teil davon: die übrigen Stellen mit `outline: none` (B-02 nennt 33 in 32 Dateien, nur diese gerendert geprüft).
