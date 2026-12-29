# Heute abhaken ist ruhiger

PR folgt · 29.12.2026 · Auftrag: Noah «1-5a» und «also alle befunde» (Thread «Flow-Startseite mit impeccable testen»); Bericht `notes/impeccable-flow-2026-12-29/bericht.md`

## Was ist neu
- **Challenge-Karte auf Aktiv** (F1, `OutdoorCard.svelte`, Prop `fold`): Titel, Minuten, Balken, «Abhaken» und «+15 · +30 · +60» (mit «Eigene Dauer» und der Sonnenzeit) bleiben sichtbar; Punkte, «8 von 37 Tagen geschafft» (statt «8 Tage geschafft · 29 verpasst»), «Etwas im Rückstand» und die Erinnerungen stehen hinter der geschlossenen Zeile «Verlauf und Erinnerung». Heute und Challenges zeigen die Karte wie vorher (nur die Zählzeile sagt auch dort «8 von 37 Tagen geschafft»).
- **Die Woche** (F2): die Zahl «1 von 10 geplanten Einheiten» steht nur noch im Kopf der Wochenkarte, nicht mehr unter dem Titel; die Tageszeile heisst «Freunde + 1» statt «✓ 2 Freunde».
- **«Wie war's?»** (F3, `FeelAsk.svelte`): die neuste offene Aktivität steht offen, die älteren als eine Zeile «2 ältere Aktivitäten: Namen ›»; der Erklärabsatz ist ein Link «Wohin deine Antworten fliessen».
- **Abhak-Fenster** (F4, `TickSheet.svelte`): Kopf und Fuss mit «Abhaken» bleiben am Handy stehen (vorher lag «Abhaken» bei 390×844 auf y 942, unter dem Rand).
- **Kleinigkeiten**: «Skitour ›» unter dem Titel heisst «Skitour planen»; «Etwas dahinter» heisst überall «Etwas im Rückstand» (`docs/namen.md` Zeilen 71 und 72); «Auf dieser Seite» nennt auch «Meine Wochenziele»; die Hinweiszeile «Tippen hakt ab …» steht auf Aktiv nur bis zum ersten Haken; das Hilfefenster sagt «Typisch hier» und «So nutzt du Heute abhaken» nicht mehr dreimal dasselbe.

## Was fällt weg oder rutscht tiefer
- Die Wochenzahl unter dem Titel von Aktiv fällt weg (steht in der Wochenkarte).
- Punkte, Tage, «Etwas im Rückstand» und Erinnerungs-Angebote der Challenge rutschen hinter «Verlauf und Erinnerung».
- Die älteren «Wie war's?»-Fragen rutschen hinter eine Zeile; der Satz zum Weg der Antworten wird ein Link.
- Die Zeile «Tippen hakt ab …» fällt nach dem ersten Haken weg (Heute zeigt sie weiter).

## Selbst entschieden
- Der Vorschlag c) von F2 («geplanten Trainings» im Kopf der Wochenkarte) ist nicht gebaut: das App-Wort ist «Einheiten» (`docs/namen.md`), und die Rechnung bleibt unverändert.
- Die Sonnenzeit («Die Sonne geht um 16:42 unter») und «Eigene Dauer» bleiben sichtbar, weil sie am Nachmittag die Entscheidung tragen.
- «8 von 37 Tagen geschafft» zählt die vergangenen Tage (heute nicht); die Zeile gilt auch auf Heute und Challenges, damit die Challenge überall dasselbe sagt.
- Die Liste «daily-gooodys» bleibt (Frage 5a).
- Selbstprüfung «erklärt sich die Seite selbst»: besser als vorher (weniger gleichzeitig, eine Zahl statt zwei), nichts Neues über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/flow-startseite-ruhiger.md`)
- 29.12.2026: Noah «1-5a» zum Impeccable-Bericht der Startseite «Heute abhaken».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute abhaken öffnen: die Challenge-Karte hat eine geschlossene Zeile «Verlauf und Erinnerung», darin Punkte und Erinnerung.
2. Die Wochenzahl steht nur in der Karte «Diese Woche».
3. Am Handy bei einer Kachel «•••» tippen: «Abhaken» bleibt im Bild.
