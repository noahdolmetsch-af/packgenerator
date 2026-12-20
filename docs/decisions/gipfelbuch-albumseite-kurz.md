# Gipfelbuch: Sammlungsseiten kürzer

20.12.2026 · Quelle: täglicher Design-Test 20.12.2026 (Funde F-18, F-19, `/mnt/project-files/impeccable-taeglich/2026-12-20/funde.json`), von Noah am Morgen freigegeben, über den Koordinator an den Thread «Gipfelbuch zum Sammelalbum ausbauen».

- **F-18:** Eine Sammlung zeigt höchstens 6 offene Plätze (`SLOTS_FIRST` in `src/lib/gipfelalbum.js`, vorher 24), dann «Alle n offenen Orte zeigen» (`src/lib/ui/ShowMore.svelte`). Grund: «Alle Viertausender» machte das Gipfelbuch am Handy 4154 px lang (320 px: 8712 px).
- **F-19:** «Diese Liste ausblenden» bekommt in `src/lib/flow/AlbumSeite.svelte` einen eigenen ruhigen Link-Stil; der von `Gipfelbuch.svelte` gilt dort nicht.
- Ersetzt: die Zahl 24 aus `docs/decisions/gipfelbuch-album.md` (Albumseite).
