# Wochenziele zählen Montag bis Sonntag, ein Ziel pro Sportart

PR 2726 · Noah 28.12.2026 «1a 2a 3a» auf die drei Fragen der Widersprüche-Jagd Runde 5 (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»).

## Was ist neu
- **1a: ein Ziel von «7 Tagen» ist die Woche Montag bis Sonntag** (`inWindow` in `src/lib/flow.js`). Ziele, Ringe (auch der Achtsam-Ring: Tage dieser Woche von 7), «Deine Ziele», Sport-Seite und Tennis («x von y diese Woche») zählen wie Stunden und Einheiten; am Montag fangen sie bei 0 an. Andere Fenster (1, 10, 30 Tage) rollen wie bisher. Der Editor nennt das Fenster «Woche» und sagt, dass es von Montag bis Sonntag zählt. Die Ring-Texte (Aktiv, Rundgang, Hinweise, Einführung) sagen «Woche von Montag bis Sonntag» statt «letzte 7 Tage». Die Punktereihen «letzte 7 Tage» (Verlauf) bleiben.
- **2a: ein Ziel pro Sportart** (`src/lib/flow/wochenziel-eins.js`): Hat eine Sportart genau ein Ziel von 7 Tagen und ein Wochenziel, sind beide dieselbe Zahl. Wer zuletzt ändert, gewinnt (beim Speichern in `putSetting` und `saveAct`); beim Start gewinnt das Wochenziel. Mit deinem Backup: Tennis und Gym zeigen jetzt beide 2×.
- **3a: «Im Plan stehen noch …» zählt Meditation und Dehnen mit** (Training › Auf Kurs und Ziele › Wochenstunden): nur der freie Ruhetag hat keine Stunden, wie bei «Geplant».
- Eigene Wochenziele auf Ziele sagen «Noch 2× bis Sonntag» statt «in 7 Tagen».

## Was fällt weg oder rutscht tiefer
- «Zählt immer die letzten 7 Tage, egal welcher Wochentag.» fällt für Ziele mit Fenster «Woche» weg (der Satz bleibt für 1, 10 und 30 Tage). Ein Ruhetag kostet am Sonntag nicht mehr «nicht gleich alles»: am Montag beginnt die Woche neu.

## Selbst entschieden
- Der Punkt «rollend» bleibt nur dort, wo er Verlauf zeigt (Punkte, 28 Tage); alles, was gegen ein Ziel zählt, ist Mo–So.
- Eine Sportart mit mehreren Teilzielen oder Jahreszeiten wird nicht an ein Wochenziel gebunden.
- Selbsterklärend: nichts überladen; die Wörter sagen jetzt, was gezählt wird.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-5b.md`)
- 28.12.2026: Noah «1a 2a 3a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Aktiv: Ringe sagen «diese Woche»; am Montag stehen sie bei 0.
2. Wochenziele und Sportart mit demselben Ziel zeigen dieselbe Zahl; eine ändern, die andere folgt.
3. Training › Woche: «Im Plan stehen noch …» plus Erledigt ergibt die Woche mit Meditation und Dehnen.
