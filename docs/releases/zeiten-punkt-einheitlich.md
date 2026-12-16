# Zeiten «min» und «h», Dezimalzahlen mit Punkt

Auftrag: Noah «a) Alles vereinheitlichen» und «a) Überall Punkt» (14.12.2026, Thread «App bis Mittwoch durchtesten und polieren»). Reparatur-PR, nur Texte.

## Was ist neu
- Rund 350 feste Texte in der ganzen App sagen «min» und «h» statt «Min.» und «Std.» (zum Beispiel «Heute fehlen noch 35 min.», «Du hast letzte Nacht 4 h 55 min geschlafen»). Das Handbuch zieht mit.
- Rund 40 Texte mit Dezimalkomma schreiben jetzt den Punkt («2.5 h»), wie die berechneten Zahlen der App.
- Fahrten › Tempo › «Geplant und gefahren» (Tabelle, Handy-Karten, «In Zahlen» und die Zeile im Rückblick-Kopf): «1 h 50 geplant · 1 h 40 gefahren», Differenz «−10 min» statt «1:50 h» und «−0:10».
- Die Eingabehilfe für Regeltexte macht aus «5h» jetzt «5 h».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Zeitvorlagen mit zwei Teilen («{h} h {m} min», «7 h 5 min») blieben; die Schreibweise «7 h 05» der gemeinsamen Stelle ist ein eigener Schritt.
- Ausgeschriebenes «Minuten» und «Stunden», englische Schlüssel, alte «Was ist neu»-Texte und die Handbuch-Geschichte blieben unverändert.
- Selbstprüfung (Block 1): Seiten erklären sich wie vorher, nichts Neues, nichts überladen; Text wird kürzer und einheitlicher.
- Tests: nur die Texte in den Erwartungen angepasst («Min» → «min», «Std.» → «h», Komma → Punkt); keine Prüfung gelockert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/zeiten-punkt-einheitlich.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Fahrten › Tempo öffnen: «Geplant und gefahren» zeigt «1 h 50» und «−10 min» (nicht «1:50» und «−0:10»).
2. Heute: eine Zeile mit Stunden zeigt «2.5 h» (Punkt).
3. Ein beliebiger Text mit Minuten (zum Beispiel «Heute fehlen noch 35 min.» in der Challenge) schreibt «min» klein.
