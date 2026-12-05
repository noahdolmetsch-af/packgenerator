# Platz am Computer: Heute

Auftrag: Noah «1-5a» 05.12.2026, Punkt 3a (Dichte-Reihe wieder aufnehmen, Seite für Seite), Seite 1: Heute. Abgestimmt mit dem Heute-Prototyp-Thread (nichts offen, Bahn frei).

## Was ist neu
- Am Computer mit Maus (Fenster ab 900 px) stehen die Blöcke von Heute eine Stufe näher beieinander (`gap: var(--sp-4)` statt 24 px in `Home.svelte`, 32 px im Gruss `heute/Gruss.svelte`). «Heute abhaken» beginnt bei 1440×800 bei 642 statt 696 px.
- Die Karte «Meine Tour» stellt ihre kleinen Links am Ende (Unterwegs-Modus, «Passt jetzt», «Noch n Touren», «Alle Schritte») nebeneinander in eine Zeile (511 → 424 px hoch).
- Gemessen (1440×800, erfundene Daten): Seitenhöhe 4633 → 4380 px, Wörter auf dem ersten Bildschirm 99 → 110. Handy unverändert (Seitenhöhe 6275 px vorher und nachher).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Abstände und eine Zeile Links; keine neue Reihenfolge, keine neuen Zeilen. «Heute abhaken» am Computer bleibt, wie es ist (Noah 30.11.2026): seine Dateien sind unberührt, es rückt nur nach oben.
- Ratsche in `tests/dichte-basis.json`: Heute 99 → 105 Wörter (nicht 110, weil Heute je nach Tageszeit und Daten um etwa 8 % schwankt).
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/dichte-heute.md`)
- 05.12.2026: Dichte-Reihe, Seite 1 Heute (Noah «1-5a», Punkt 3a).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dichte (Mausmodus): Seite Heute gemacht; Favoriten/Woche/Touren, Auswerten, Velos und Material, Ich folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer Heute öffnen: weniger Luft zwischen den Blöcken, «Heute abhaken» beginnt weiter oben.
2. Bei geplanter Tour: «Meine Tour» endet mit einer Zeile kleiner Links.
3. Am Handy sieht Heute aus wie vorher.
