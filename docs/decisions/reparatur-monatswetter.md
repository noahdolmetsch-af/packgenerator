# Reparatur: Wetter nach dem Monat respektiert «Kein Wetter» und macht keinen Rückgängig-Schritt

22.12.2026 · Koordinator-Hinweis: seit PR 2618 waren drei Handy-Tests auf main rot (Thread «Ganze Tour-Reise live durchklicken»)

- Wer im Fenster einer Tour ein Wetter von Hand wählt (auch «Kein Wetter»), speichert `wxTouched`; der Monat und die Vorhersage ersetzen es nie.
- Das Wetter nach dem Monat ist eine Vorbelegung der App, keine Änderung der Person: kein Rückgängig-Schritt, keine Zeile «Geändert: …» (`quiet` in `change` von `Pack.svelte`).
- Die Tests bleiben wie sie sind.
