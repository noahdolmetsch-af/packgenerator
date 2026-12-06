# Inspiration › Vorschläge der App: Kartentitel auf der Stufe der Kartentitel

Auftrag: Reparatur von main (Noah 05.12.2026 «1a 2a 3a», Nachtlauf wieder grün). Der Bausteine-Wächter (`TITEL`: Titel von Karten sind 18 px halbfett, keine dritte Grösse) wurde auf allen Pull Requests rot, die main nach PR 2077 («Vorschläge der App») enthielten: die sechs Karten unter `#/inspiration?thema=ski` hatten 16 px statt 18 px.

## Was ist neu
- `src/lib/inspiration/VorschlagKarte.svelte`: Der Titel der Vorschlags-Karte nimmt `var(--fs-sub)` (= Kartentitel, 18 px) statt `var(--fs-body)` (16 px). Das ist dieselbe Stufe wie bei den eigenen Links (`InspoCard.svelte`), die Karten sehen jetzt gleich aus. Kleine sichtbare Änderung: der Titel ist 2 px grösser.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Seite angepasst statt den Wächter oder seine Ausnahme-Liste: Eine dritte Titelgrösse ist nicht gewollt, die eigenen Links zeigen die richtige Stufe.
- Kein Bild und keine News: Titel 16 → 18 px, sonst nichts; Reparatur von main.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Inspiration › «Vorschläge der App» › Thema Ski öffnen: die Kartentitel sind gleich gross wie bei einem eigenen Link.
