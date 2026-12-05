# Auswerten › Woche neu

PR (Nummer folgt beim Öffnen) · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5a» und «1-5a» auf die impeccable-Prüfung des Wochenrückblicks mit seinen Daten (fünf Pakete in einem Stand)

## Paket 1: eine Woche, eine Rechnung

### Was ist neu
- Der Zeitraum «Woche» ist überall die Kalenderwoche Montag bis Sonntag (`rangeOf` in `src/lib/flow/zeitraum.js`), die laufende bis heute. Vorher waren es die letzten 7 Tage, der Wochenrückblick rechnete schon Montag bis Sonntag.
- Eine Regel für zählende Einträge (`moveLog` in `src/lib/weekcalc.js`): ohne Tour-Tage und ohne tägliche Gewohnheiten. Sie gilt für Bericht, Wochenpensum, Wochenrückblick, Wochenstreifen, Sportjahr und Sport-Rückblick.
- Der Vergleich «Zeitraum davor» einer laufenden Woche nimmt dieselben Tage der Woche davor, nicht eine ganze Woche.
- «Blick nach vorn» sagt die übliche Woche aus derselben Rechnung (vorher nur Strava, daher 1:06 h gegen 12:27 h).
- Die Zeile «Dein Tag und deine Woche» sagt «nur die gemessene Zeit», weil sie die Schätzung nie vergleicht.
- Neuer Zahlen-Wächter `tests/zahlen-woche.test.js`: dieselbe Woche gibt in Bericht, Wochenpensum und Wochenrückblick dieselben Stunden, Einheiten und Tage.

### Was fällt weg oder rutscht tiefer
- Nichts. Am Montag hat die laufende Woche nur einen Tag; der Pfeil ‹ zeigt die Woche davor.

### Selbst entschieden
- Die gemessene Zeit in «Dein Tag und deine Woche» bleibt getrennt (Regel vom 27.11.: die Schätzung wird nie verglichen), das Wort «gemessen» steht jetzt dabei.
- Sportjahr und Sport-Rückblick nutzen dieselbe Regel, damit alle Zahlen übereinstimmen.

### Entscheide (eigene Datei `docs/decisions/woche-neu.md`)
- 05.12.2026: Noah «1a» (überall Montag bis Sonntag, alle Zahlen aus einer Rechnung).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Auswerten › Woche: Zeitraum zeigt Montag bis heute; Stunden im Bericht, Wochenpensum und Wochenrückblick sind gleich.
2. ‹ im Zeitraum: eine ganze Woche Montag bis Sonntag.

## Paket 2: Zähneputzen nie Bewegung, Doppelte zusammenfassen

### Was ist neu
- Alltagspflege wie Zähneputzen oder Zahnseide wechselt einmal in den Ring «Alltag» (`src/lib/flow/alltag-umzug.js`, Einstellung `flow.alltagUmzug`). Name, Ziele, Haken und Serie bleiben. Ein Hinweis mit «Rückgängig» sagt es; wer den Ring danach selbst ändert, behält seine Wahl.
- `moveLog` (`src/lib/weekcalc.js`) zählt «Alltag» nie als Bewegung: weder Zeit noch Einheit, längste Einheit, Trainingstag oder «Bewegen» im Haken-Raster.
- Dieselbe Sportart, am selben Tag innerhalb von 15 Minuten (die Lücke der Uhr-Teile, `PIECE_GAP`) zweimal abgehakt, ist eine Einheit (`src/lib/flow/doppelt-ticks.js`, gerechnet in `einheiten()`, nichts gespeichert). Ein Haken ohne Zeit nimmt die Zeit des anderen, zwei gemessene Zeiten werden addiert, derselbe Wert nach wenigen Sekunden zählt einmal.
- Unter «Die längsten Einheiten» steht bei einer zusammengefassten Einheit «zusammengefasst» und der Knopf «Trennen» (`src/lib/flow/trennen.js`, markiert die Haken mit `apart`), mit «Rückgängig».

### Was fällt weg oder rutscht tiefer
- Zähneputzen steht nicht mehr unter «Bewegen», sondern unter «Alltag».

### Selbst entschieden
- Nie zusammengefasst werden gezählte Mengen (Liegestütze), Timer-Einheiten, Strava-Haken, der Weg zur Arbeit, Tour-Tage und «Alltag».
- Das Zusammenfassen ist eine Rechnung, keine Datenänderung: «Trennen» setzt nur eine Markierung. Die Tagesziele zählen die einzelnen Haken weiter.
- Mit Noahs Sicherung vom 01.12. geprüft: Zähneputzen zog um, fünf Doppelte wurden zusammengefasst (Stretching, Sauna, Yoga, Tennis, Indoor-Velo), sonst nichts.

### Entscheide (eigene Datei `docs/decisions/woche-neu.md`)
- 05.12.2026: Noah «2a» (Zähneputzen und Ähnliches nie als Bewegung; Doppelte innerhalb 15 Minuten zählen einmal).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Heute abhaken öffnen: einmal der Hinweis «Zähneputzen gehört jetzt zu «Alltag»» mit Rückgängig.
2. Auswerten › Woche: Zähneputzen steht nicht in den Stunden und nicht unter «Bewegen».
3. Auswerten › Woche › Die längsten Einheiten: eine zusammengefasste Einheit zeigt «zusammengefasst» und «Trennen».

## Paket 3: Diese Woche zuerst

### Was ist neu
- Ganz oben steht «Diese Woche» (`src/lib/flow/WochenRueckblick.svelte`): die fünf Zahlen, «Gut gelaufen · gefehlt» und die Notiz der Woche. Alles andere der Seite liegt hinter einer Zeile «Mehr dazu» (Beobachtungen, Rhythmus, Form, Streifen, Antworten, Ältere Wochen, Höhepunkte, Blick nach vorn, dann «Dein Tag und deine Woche», Haken-Verlauf, Was auffällt, Zeitraum und Bericht).
- Nur noch ein Zeitraum-Schalter: der unter dem Titel. Die Woche oben folgt ihm (im Modus «Woche»; in den anderen Modi zeigt sie die laufende Woche). Das zweite ‹ › des Wochenrückblicks entfällt. Ein alter Link `?w=<Tag>` stellt den Zeitraum auf diese Woche.
- «Ältere Wochen» steht nur noch einmal (die Beobachtungen sind jetzt «Ältere Beobachtungen»).
- Am Computer bleibt alles offen (wie bisher), und die Sprungleiste «Auf dieser Seite» bleibt beim Scrollen oben (`QuickLinks` mit `sticky`). Ein Chip öffnet auch «Mehr dazu», wenn nötig.
- Am Handy sind es nur noch zwei Karten-Zeilen statt vier: «Mehr dazu», darin die Zeilen der bisherigen Karten.

### Was fällt weg oder rutscht tiefer
- Das zweite Wochen-Blättern im Wochenrückblick; die Karte «Wochenrückblick» am Seitenende (sie steht jetzt oben). Alles Weitere rutscht hinter «Mehr dazu».

### Selbst entschieden
- Am Montag zeigt die Seite die laufende Woche mit einem Tag (Regel Montag bis Sonntag aus Paket 1); der Pfeil ‹ führt zur Woche davor.
- Die Karten-Zeilen «Wochenrückblick» (`wo:rueckblick`) gibt es nicht mehr; eine gespeicherte Wahl dazu bleibt unbenutzt.

### Entscheide (eigene Datei `docs/decisions/woche-neu.md`)
- 05.12.2026: Noah «3a» und «4b».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Auswerten › Woche: «Diese Woche» mit fünf Zahlen steht zuerst, darunter «Mehr dazu».
2. ‹ unter dem Titel: Woche oben und Bericht gehen zusammen zurück.
3. Computer: Scrollen, die Sprungleiste bleibt oben.

## Paket 4: Worte statt Zahlen und Kleinkram

### Was ist neu
- Ziele unter einmal pro Woche in Worten (`src/lib/flow/zielworte.js`): 0.2 = «ca. 1 pro Monat», 0.5 = «alle 2 Wochen», 0.7 = «ca. 3 pro Monat» (Ritual-Karte, «Alles, was du angelegt hast»).
- Die Vorwoche ohne Prozent: Bericht («Der Zeitraum davor: 6:30 h in 8 Einheiten») und Wochenpensum («Diese Woche bisher 2:30 h, letzte Woche zur gleichen Zeit 1:00 h»; «Ganze Vorwoche (die Woche davor: 9:00 h)»).
- Stunden im Bericht und im Wochenpensum als 2:36 h, wie im Wochenrückblick (vorher 2.6 h neben 2:36 h und 2 h 36 min). Die Balken-Zahlen und die ausgeschriebenen Diagramm-Werte bleiben.
- «Vor einem Jahr» mit nur einer Einheit sagt «zu wenig Daten zum Vergleichen» statt «1:27 h, 1 Einheit».
- Kommende Tage in «Wetter und Termine» sagen «noch kein Wert» statt vier Punkten.
- «Deine Antworten» sagt, an wie vielen Tagen mindestens eine Frage beantwortet wurde, und dass mehrere Antworten am Tag alle zählen (vorher «7 Antworten» neben «an 4 von 6 Tagen»).
- «1 Fahrt» statt «1 Fahrten»; ein Velo ohne Namen in «Km pro Velo» bietet «Velo wählen» (führt zum Fahrtenbuch).
- Zahlen über den kleinen Balken (Schlaf, Schritte) laufen nicht mehr ineinander.
- Die Karte heisst «Beobachtungen der Woche» (ohne Zahl im Titel), ihr Fold «Ältere Beobachtungen».
- Die Zahl hinter «Was du hier tun kannst» nennt beim Darauftippen «n Funktionen».

### Was fällt weg oder rutscht tiefer
- Die Prozent-Angaben gegen die Vorwoche in Bericht und Wochenpensum.

### Selbst entschieden
- «Velo aus Strava nehmen»: der Name kommt schon aus dem Strava-Velo (`gearId`); wo Strava keines nennt, führt «Velo wählen» zum Fahrtenbuch, es wird nichts geschrieben.
- Die Zeit steht auf der Wochenseite nur als 2:36 h in den Zahlenfeldern; die ausgeschriebenen Diagramm-Werte («2 h 36 min») bleiben, weil sie vorgelesen werden.
- Ein «Körper-Block» mit gleicher Mittelrechnung bleibt offen: Die Wochenseite hat Körper-Zahlen in drei Karten; ich lege sie nicht zusammen, ohne dass du das Bild gesehen hast.

### Entscheide (eigene Datei `docs/decisions/woche-neu.md`)
- 05.12.2026: Noah «1-5a» (Ziele in Worten, Vorwoche ohne Prozent) und «1a 2a 3a 4b 5a».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Auswerten › Woche › Mehr dazu: ein Ziel unter einmal pro Woche ist in Worten gesagt.
2. Wochenpensum: Stunden als 2:36 h, kein Prozent.
3. Wetter und Termine: kommende Tage sagen «noch kein Wert».

## Paket 5: ein Körper-Block, eine Rechnung

### Was ist neu
- Ruhepuls, HFV und Schlaf standen in der Wochenansicht zweimal mit zwei Rechnungen (Mittel in «Körper diese Woche», Median in «Wie du dich erholt hast»). Jetzt gibt es eine Rechnung, den Mittelwert pro Tag mit Wert, und einen Block: «Körper diese Woche».
- Dort steht bei den drei Werten die Zeile «Tiefer/Bei dir üblich/Höher … · Üblich: … bis …» (die mittlere Hälfte der letzten 12 Monate), wie sie die Karte bisher zeigte. Unter drei Tagen mit Wert bleibt die Zeile weg.
- «Wie du dich erholt hast» bleibt für Monat, Jahr und Alles und rechnet dort ebenfalls den Mittelwert (`periodRecovery`).

### Was fällt weg oder rutscht tiefer
- Die Karte «Wie du dich erholt hast» in der Wochenansicht.

### Selbst entschieden
- Die Karte bleibt für Monat, Jahr und Alles, weil die Körper-Kacheln dort die laufende Woche zeigen und nicht den gewählten Zeitraum.

### Entscheide (eigene Datei `docs/decisions/woche-neu.md`)
- 05.12.2026: Noah «1-5a», Punkt 1a: ein Körper-Block mit einer Rechnung und der Spanne «bei dir üblich».

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte
1. Auswerten › Woche › Mehr dazu › Körper diese Woche: Ruhepuls, HFV und Schlaf zeigen «Üblich: … bis …».
2. Dieselben Werte stehen in der Wochenansicht nicht ein zweites Mal.
3. Oben «Monat» wählen: «Wie du dich erholt hast» erscheint mit drei Werten.
