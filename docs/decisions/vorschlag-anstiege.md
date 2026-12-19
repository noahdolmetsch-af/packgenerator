# Anstiege bei jeder vorgeschlagenen Tour

Noah 17.12.2026 22:37, «1a und b 2a 3a 4b ja 5a», Thread «Beste Tourenplanung aller Welten skizzieren» (Skizze mit sechs Bausteinen A bis F).

- **1a und b:** erst Anstiegsliste und neue Filter, dazu auch Sammlungen und Favoriten.
- **2a:** das gemeinsame Blatt für alle Welten (Baustein A) erst nach Absprache mit den Threads «Skitouren-Vorschläge inspirierend ausbauen» und «100 kluge MTB-Touren»; die Pakete 1 bis 3 laufen unabhängig davon.
- **3a:** Sammlungen sind neue Daten und werden gebaut, mit Test an einer Kopie von Noahs Backup.
- **4b ja:** Touren aus einem Link einfügen über einen kleinen Weiterleiter auf dem Server (`api/`, Daten-Ausnahme: schriftliches Ja gegeben).
- **5a:** Kataloge für Gravel und Rennvelo (Veloland) nach den Filtern.

Umsetzung Paket 1: `src/lib/vorschlaege/anstiege.js` (Rechnen, nutzt `planClimbs` und `hoursOf`), `Anstiege.svelte`, Karte `vs:anstiege` in `src/pages/Vorschlaege.svelte`.

Umsetzung Paket 3 (18.12.2026): Sammlungen und Notizen in der Einstellung `tourmerkliste` (neue Felder `groups`, `notes`; `src/lib/vorschlaege/merkliste.js`, `Sammlungen.svelte`, `SammlungWahl.svelte`, `Notiz.svelte`). «Stand» und gespeicherte Suchen folgen als eigenes Paket.

Umsetzung Paket 4 (18.12.2026): «Bei dir» (Idee, Geplant, Gefahren; `src/lib/vorschlaege/stand.js`, liest nur Touren, Rückblicke und Merkliste, nichts Neues gespeichert) und gespeicherte Suchen in der neuen Einstellung `toursuchen` (`suchen.js`, `Suchen.svelte`). Noah «fortfahren» nach «Als Nächstes: Stand mit gespeicherten Suchen, danach Quellen und Import». Der Name «Bei dir» statt «Stand», weil «Stand» der erste Reiter von Auswerten ist.
