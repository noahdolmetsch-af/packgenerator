# Meine ideale Woche

PR (Nummer folgt) · 20.12.2026 · Auftrag: Noah «1-5a», Frage 5a (Thread «Lücken in meinen Daten erfassen»)

## Was ist neu
- Auswerten › Gut tut › **Meine ideale Woche** (`#/me/idealwoche`): Tag für Tag die Woche, die dir laut deinen eigenen Daten guttut. Oben einmal die Bettzeit für jeden Abend (die Bettzeit-Gruppe mit dem längsten Schlaf, mit dem üblichen Aufwachen danach), darunter deine festen Termine aus dem Wochenplan, die lange Fahrt (der Wochentag, an dem du bisher am meisten Sport gemacht hast, Start 90 Minuten nach deinem üblichen Aufwachen) und der Ruhetag (der Wochentag mit dem wenigsten Sport).
- Die Woche rechnet aus den 12 Monaten bis Ende des letzten Monats und ist darum einmal im Monat neu, nicht jeden Tag anders.
- «Warum so»: jede Regel mit ihren Zahlen (Schlaf und HFV nach Bettzeit, Nacht nach einem Velotag, HFV nach dem dritten harten Tag in Folge, Wochen mit drei und mehr Velotagen, Sport pro Wochentag), jede mit «Woher kommt die Zahl?». Eine Regel mit zu wenigen Nächten fällt weg, ebenso eine, deren zwei Gruppen sich kaum unterscheiden (unter 15 Minuten Schlaf und unter 3 ms HFV).
- «In meinen Wochenplan übernehmen»: der Ruhetag wird erster fester Ruhetag, die lange Fahrt erster Wunsch für «Velo draussen» im Plan der Jahreszeit; alles andere bleibt, Rückgängig bringt den alten Plan zurück.
- Wochenplan: unter «Als Nächstes» der Weg «Meine ideale Woche aus meinen Daten».
- Zusammenhänge: neue Karte «Über das Jahr» (Schlaf nach Bettzeit, dritter harter Tag in Folge, Velowochen, aufklappbar «Jeder Wochentag in Zahlen» mit Einschlafen, Aufwachen, Schlaf, HFV, Schritte; die letzten 12 Monate) und drei neue Paare: spät gegessen gegen Schlaf und HFV derselben Nacht, gut gegessen gegen den Schlaf der Nacht danach.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfregel (Block 1): Erklärt sich die Seite selbst? Ja, oben die Woche, darunter «Warum so» mit einem Satz pro Regel; die Herkunft steht zugeklappt. Überladen? Nein, eine Karte pro Regel, nur wenn es genug Nächte gibt. Schlechter geworden? Nein, Zusammenhänge bekommen eine Karte am Ende der Muster, die nur mit genug Daten erscheint; der Wochenplan einen Link am Ende.
- Die Regeln der Seite und der Karte «Über das Jahr» stehen an einer Stelle (`src/lib/idealwoche/rechnen.js`) und nutzen die Bettzeit- und Velo-Gruppen des Verlaufs (`auswerten/muster.js`), damit nirgends andere Zahlen stehen.
- Ein harter Tag: mindestens 60 Aktivzonenminuten oder 2 h auf dem Velo.
- Liegen die längsten Nächte nach 01:30, nennt die Seite keine Bettzeit (keine Empfehlung «später ins Bett»).
- Die Seite schreibt nur auf Knopfdruck in den Wochenplan; der Plan rechnet die Woche danach wie immer selbst.
- Funktion `f.idealwoche` mit Handbuch, «Passt hier» (Wochenplan, Zusammenhänge, Was mir gut tut) und «Gut zu wissen».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Gut tut › Meine ideale Woche öffnen, «Warum so» lesen, «Woher kommt die Zahl?» aufklappen.
2. «In meinen Wochenplan übernehmen» tippen und den Wochenplan öffnen: Ruhetag und lange Fahrt sind drin; «Rückgängig» bringt den alten Plan zurück.
3. Training › Wochenplan, ganz unten «Als Nächstes»: «Meine ideale Woche aus meinen Daten».
4. Zusammenhänge: Karte «Über das Jahr», «Jeder Wochentag in Zahlen» aufklappen.
