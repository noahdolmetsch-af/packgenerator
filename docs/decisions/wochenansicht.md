# Eine Wochenansicht

29.11.2026 · Auftrag: Noah «wie können wir das aus sicht des nutzers noch besser machen? …» (zum Wochenplan) und «gleiche frage wie oben. plus wie steht es in zusammenhang mit dem wochenplan? braucht es beides?» (zu Training); Antworten «1-5a» (17:27 UTC), «1a 2a 3a 4a» (17:37 UTC) auf den Vorschlag zu Ziehen, Wetter, Tagesform, «Plan lernt», und «1-5a» (17:53 UTC) auf den Entwurf «Stunden nur diese Woche» (Thread «Wochenplan-Vorschläge verlässlich machen»).

## Eine Wochenansicht (1–5a)
- **1a:** Training › Woche ist die eine Ansicht der Woche für den Alltag (ansehen, abhaken, verschieben, loslassen, Verpasstes). Der Wochenplan wird die Seite für die Einstellungen. Beide Adressen bleiben (`#/flow/training`, `#/flow/wochenplan`).
- **2a:** Ein Knopf «Art: Normal ▾» für die Art der Woche (leichter, härter, Fokus Intervalle, Fokus Kraft, Skitour, Regen). Der Chip «Woche vorschlagen» fällt weg: mit Wochenplan steht die Woche immer als Vorschlag da, ohne Wochenplan steht der ältere Vorschlag unten.
- **3a:** Eine Karte «Diese Woche»: Geplant mit Ziel und Balken, Erledigt, Abgehakt x von y, das Rennen (einmal). Das Ziel steht einmal. Dein Trainingsziel mit Formular, ein abgelaufenes Ziel («Neues Ziel setzen») und die vergangenen Wochen stehen hinter «Details» (zu). «Dein Stand» zeigt nur noch Bereitschaft und Ruhepuls.
- **4a:** Pro Einheit ein «⋯»-Fenster statt drei Knöpfen: warum sie dort steht (immer sichtbar), Abhaken, Verschieben (Tag und Zeit), Loslassen / «Wieder zählen», «Zurück zum Vorschlag» oder «Zurück zur Standardwoche». Jede Änderung hat Rückgängig in der Meldung.
- **5a:** Die Seite «Wochenplan» heisst «Plan anpassen» mit zwei Ansichten, «Ziel und Einheiten» und «Standardwoche», dazu Winter und Sommer. «Was nicht passt» und die Notizen des Plans bleiben dort, weil ihr Ausweg (eine Einheit weniger) den Plan ändert.

## Ziehen, Wetter, Tagesform (1a 2a 3a 4a)
- **1a Ziehen:** Auch eigene Einheiten lassen sich in Training › Woche auf einen anderen Tag ziehen (Maus am Eintrag, Finger: lang drücken), mit Rückgängig. TrainingPeaks, Teamtermine und Erledigtes bleiben stehen.
- **2a Wetter:** Bei Regen an einem Draussen-Tag erscheint unter der Einheit eine ruhige Zeile mit dem nächsten trockenen Tag, der passt (derselbe Ortssucher wie «Verpasst?»); ein Tipp verschiebt. Die Einheit rutscht nicht von selbst: sonst würde sich der Plan bei jeder neuen Vorhersage ändern und Häkchen und «Heute dran» könnten auseinanderlaufen. Das ist die einzige Abweichung vom Wortlaut «von selbst».
- **3a Tagesform:** Bei tiefer Bereitschaft heute und einer harten Einheit des Plans heute erscheint die Zeile «Du bist heute müde. Mi 18:00 wäre ruhiger.» mit «Verschieben» und «Behalten» (derselbe Schlüssel `training.todaykeep` wie «Heute passt eine leichtere»).
- **4a Plan lernt:** wird ein eigenes Thema, nicht in diesem Paket.

## Stunden nur diese Woche (1–5a)
- **1a:** Der Plan schlägt die Einheiten aus den Stunden neu vor (wie «Aus Stunden vorschlagen»); feste Plätze, TrainingPeaks und Teamtermine bleiben.
- **2a:** «Leichter» und «Härter» sind grau, solange Stunden eingetragen sind; die Zahl ersetzt die Prozente.
- **3a:** Gilt nur für die gezeigte Woche (Feld `hours` in `mode` der Woche in `training.weeklog`), danach wieder das normale Ziel.
- **4a:** Die Zahl ist das Ziel dieser Woche überall: Karte «Diese Woche», «Dir fehlen noch …» und «Verpasst? Ich verteile neu» in Training, «Heute dran» auf Heute und die Zeile «Nur diese Woche» in «Plan anpassen» (alles läuft über `modeCfg`). `hoursOverride` (`wochenlog.js`) gibt die Zahl für andere Stellen, z. B. «Auf Kurs».
- **5a:** Die Zahl gilt für die ganze Woche inklusive TrainingPeaks und Teamterminen; das zweite Ziel für solche Wochen ist in dieser Woche gleich der Zahl.
