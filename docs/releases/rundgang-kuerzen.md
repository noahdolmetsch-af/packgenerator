# Kürzen auch von der Tour und vom Haken aus (Rundgang)

PR folgt · 02.01.2027 · Auftrag: Noah «b» 02.01. 04:11 (Thread «Laufband-Tempo erfassen, Aktivitäten kürzen», Schritt 4b von 4)

## Was ist neu
- **Tour: «Kürzen …» im Menü «…»** (`src/pages/Tour.svelte`): eine Tour aus genau einer Strava-Aktivität öffnet die Seite der Aktivität mit dem Kürzen-Fenster schon offen. Eine Tour aus mehreren Aktivitäten hat den Eintrag nicht; dort hat jede Aktivität ihr eigenes «Kürzen …» auf ihrer Seite.
- **Haken: Link «Timer nicht angehalten? Kürzen …»** (`src/pages/flow/Geschafft.svelte`, in der Karte «Freiwillig: wie lange und wie war es», mitten im Inhalt): für Haken aus Strava und für Haken, die aus einem Training der Uhr entstanden sind. Er öffnet die Seite der Aktivität (`#/flow/training/a/<id>?kuerzen=1`) oder des Uhr-Trainings (`#/flow/training/w/<id>?kuerzen=1`) mit offenem Fenster.
- **Adresse mit `?kuerzen=1`** (`TrainingAct.svelte`, `TrainingWatch.svelte`): öffnet das Fenster einmal, sobald die Aktivität geladen ist.
- **Eine von Hand korrigierte Zeit der Tour weicht dem Kürzen** (`src/lib/strava/kuerzen.js`): «Werte korrigieren» schrieb die Zeit in `own.movingS`, und die Tour liest sie vor der Strava-Zeit; ohne diese Regel hätte das Kürzen auf der Tour nichts bewirkt. Beim Kürzen wird die Handzeit in `cut.ownMovingS` gemerkt, «Ganze Aufzeichnung zählen» bringt sie zurück; eine nach dem Kürzen neu getippte Zeit bleibt (neuer als die gemerkte). Ein neuer Abruf von Strava behält beides.

## Was fällt weg oder rutscht tiefer
- nichts. Der Link beim Haken steht in der Karte mit «Wie lange» und «Wie war es», nichts über dem Inhalt.

## Selbst entschieden
- Kein neues Wort im Menü der Dinge (⋯): «Kürzen …» ist ein Eintrag im Menü der Tour-Seite, wie «Werte korrigieren», nicht ein neues Verb von `ItemMenu`.
- Bei Touren aus mehreren Aktivitäten kein Eintrag, weil offen wäre, welche gekürzt wird.
- Kein neuer Katalog-Eintrag (Heimat-Wächter voll); die Hilfe «Alle Aktivitäten» nennt das Kürzen schon.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (der Weg von Tour und Haken zum Kürzen ist da, wo man den Fehler sieht), nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/rundgang-kuerzen.md`)
- 02.01.2027: Noah «b».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen. Damit ist «Kürzen für alles in der App» (Uhr, Strava, Tour, Haken) abgeschlossen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Strava-Fahrten › eine Tour aus einer Aktivität öffnen › «…» › «Kürzen …»: das Fenster ist offen.
2. Ende früher setzen, speichern: die Tour zeigt die kürzere Zeit; «Ganze Aufzeichnung zählen» bringt die alte zurück.
3. Training › Aktivitäten › einen Haken öffnen: in der Karte «Wie lange und wie war es» steht «Timer nicht angehalten? Kürzen …».
