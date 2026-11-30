# Eine Wochenansicht

PR #NNNN · 29.11.2026 · Auftrag: Noah «1-5a» (Entwurf «Training + Wochenplan zusammen»), «1a 2a 3a 4a» (Ziehen, Wetter, Tagesform, Plan lernt) und «1-5a» («Stunden nur diese Woche»), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Training › Woche** ist die eine Ansicht der Woche. Oben eine Leiste: Wochenpfeile mit Name und Datum, «Art: Normal ▾» (leichter, härter, Fokus Intervalle, Fokus Kraft, Skitour, Regen und «Stunden nur diese Woche») und «Plan anpassen» (`src/lib/training/week/WeekBar.svelte`). Die Chips «Woche vorschlagen», «Leichter», «Härter», «Regenwoche», «Skitour-Woche» und die Sprungleiste sind weg.
- **Eine Karte «Diese Woche»** (`WeekStatus.svelte`): Geplant mit Ziel und Balken, Erledigt, «Abgehakt 3 von 14 Einheiten», Wochenstern, das nächste Rennen (einmal). Hinter «Details» (zu): dein Trainingsziel mit Formular, ein abgelaufenes Ziel mit «Neues Ziel setzen», die vergangenen Wochen. Die Karte «Dein Ziel» und die Rennzeile über der Woche entfallen, «Dein Stand» zeigt nur noch Bereitschaft und Ruhepuls.
- **Jede Einheit des Plans** in «Meine Woche» hat in der laufenden Woche ein Häkchen und ein «⋯»-Fenster (`week/UnitSheet.svelte`): warum sie dort steht, Abhaken, Verschieben (Tag und Zeit), Loslassen, «Zurück zum Vorschlag». Die Strava-Frage «Passt das zur Einheit?» steht unter der Einheit. Meditation und Dehnen haben eine kleine Zeile mit Häkchen.
- **Ziehen:** Einheiten des Plans und von Hand eingetragene Einheiten lassen sich auf einen anderen Tag der Woche ziehen, mit Rückgängig.
- **Wetter und Tagesform:** bei Regen an einem Draussen-Tag und bei tiefer Bereitschaft an einem harten Tag steht unter der Einheit eine ruhige Zeile mit einem besseren Tag; ein Tipp verschiebt (Rückgängig).
- **Stunden nur diese Woche:** in «Art» eine Zahl (6 bis 24 Std.), die der Plan auf die Woche verteilt; sie ersetzt «Leichter» und «Härter», gilt nur für diese Woche und zählt überall als Ziel (Feld `hours` im Wochenmodus, `modeCfg`, `hoursOverride`).
- **«Plan anpassen»** (früher «Wochenplan», dieselbe Adresse): «Ziel und Einheiten» und «Standardwoche», Winter und Sommer. Die Woche selbst steht nicht mehr dort.

## Was fällt weg oder rutscht tiefer
- Auf der Seite «Wochenplan»: die Tage der Woche mit Häkchen, die Karten «Diese Woche bisher», «Vergangene Wochen» und die Schalter der Art der Woche. Alles steht jetzt in Training › Woche (Häkchen und Menü pro Einheit, Karte «Diese Woche», «Art», «Details»). Die Umschalter «Diese Woche / Nächste Woche» der Seite fallen weg: die Wochenpfeile in Training zeigen jede Woche.
- Das Trainingsziel steht hinter «Details» statt als eigene Karte über der Woche.
- Der Knopf «Woche vorschlagen» fällt weg (mit Wochenplan steht die Woche immer als Vorschlag da).

## Selbst entschieden
- Das Wetter verschiebt eine Einheit nicht von selbst, sondern nur mit einem Tipp (Begründung in `docs/decisions/wochenansicht.md`).
- «Was nicht passt» und die Notizen des Plans bleiben in «Plan anpassen», weil der Ausweg «eine Einheit weniger» den Plan ändert.
- Die Zahl für «Stunden nur diese Woche» kennt wie der Plan nur 6 bis 24 Std. (ganze Stunden).
- Fertig-Regel: kein neues Feature, keine neue Seite; Seite, Absprung und «Gut zu wissen» sind die von Training › Woche und «Plan anpassen».

## Entscheide (eigene Datei `docs/decisions/wochenansicht.md`)
- 29.11.2026: eine Wochenansicht, Knopf «Art», eine Karte «Diese Woche», «⋯»-Fenster, «Plan anpassen» (Noah «1-5a»); Ziehen, Wetter, Tagesform (Noah «1a 2a 3a 4a»); Stunden nur diese Woche (Noah «1-5a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- «Wochenplan-Vorschläge verlässlich machen»: Training und Wochenplan sind eine Ansicht. Offen als eigenes Thema: «Plan lernt feste Zeiten» (Noah «4a»).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Woche: oben Leiste und Karte «Diese Woche»; «Details» öffnet dein Ziel und die vergangenen Wochen.
2. «⋯» bei einer Einheit: Verschieben und Loslassen probieren, «Rückgängig» in der Meldung. Eine Einheit auf einen anderen Tag ziehen.
3. «Art: Normal ▾» › «Stunden nur diese Woche» auf 8 stellen: Einheiten und «Ziel» ändern sich; «Zurück zum Ziel» beendet es.
4. «Plan anpassen» zeigt «Ziel und Einheiten» und «Standardwoche».
