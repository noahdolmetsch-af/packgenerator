# Kursblick: Hintergrund zu jedem Titel

PR (Nummer beim Öffnen) · 20.12.2026 · Auftrag: Noah «2a» und «1a» 19.12.2026 (Thread «Kursblick mit vielen neuen Ideen ausbauen», Paket «Hintergrund»)

Vorher: Die Seite eines Titels zeigte Zahlen und Linien, aber nicht, was der Titel ist, was seinen Preis bewegt und wo man mehr lesen kann. Lange Linien zeigten Einbrüche ohne zu sagen, was damals war. Der Start listete alle 26 Titel, auch die nie angefassten Vorschläge der App, und «Märkte» war nur über «Vergleichen» und einen kleinen Link zu finden.
Nachher: Jede Titel-Seite hat unter dem Kursverlauf die Karte «Hintergrund» mit kurzem Text, «Was den Preis oft bewegt», einer Beobachtung aus den eigenen Kursen und Links. Lange Linien tragen nummerierte Marken für sieben Tage der Börsengeschichte. Die Liste zeigt zuerst deine Titel, die Vorschläge der App zugeklappt, und endet mit der Zeile «Titel ordnen und entdecken».

## Was ist neu
- **Karte «Hintergrund»** auf `#/kurse/titel/<id>` (`src/lib/kurse/Hintergrund.svelte`, Texte `src/lib/kurse/hintergrund.js`): eigener Text für Gold, SMI und alle 25 Vorschläge der App, sonst der Text der Art (Aktie, Fonds, Krypto, Rohstoff, Währung); «Was den Preis oft bewegt» als ruhige Stichworte; «Mehr dazu» mit Links (SNB, Fed, EZB, ESTV-Kursliste, SIX, MSCI, justETF, Fachverbände wie World Gold Council, LBMA, Silver Institute, ICO, ICCO, dazu immer die Yahoo-Seite des Symbols; alle öffnen in einem neuen Tab).
- **«Bei dir zu sehen»** in derselben Karte (`gemeinsam` in `hintergrund.js`): an den Tagen der letzten 12 Monate, an denen der SMI sich um mehr als 1 % bewegte, wie oft der Titel in dieselbe Richtung ging (der SMI selbst gegen Gold); erst ab fünf solchen Tagen, mit «Vergangenheit, keine Vorhersage.»
- **Geschichte auf der langen Linie** (`src/lib/kurse/geschichte.js`, `Geschichte.svelte`, neue Option `marks` in `src/lib/charts/LineChart.svelte`): die Linie am Ende des Starts, die Linie auf Gold und der Kursverlauf eines Titels zeigen kleine Nummern an den Tagen, die sie enthalten; darunter zugeklappt «Was damals war (n)» mit Tag, zwei Sätzen und Quelle. Andere Diagramme der App bleiben, wie sie sind.
- **Deine Titel zuerst** (Befund K5, `teilen` in `src/lib/kurse/liste.js`): unter «Alle» Gold, SMI, selbst hinzugefügte und gehaltene Titel; die nie angefassten Vorschläge in «Vorschläge der App (n)»; ein Gruppen-Chip zeigt alle Titel seiner Gruppe.
- **Zeile «Titel ordnen und entdecken»** am Ende der Liste (Befund K7) statt des kleinen Satzes mit dem Link «Märkte».

## Was fällt weg oder rutscht tiefer
- Die Vorschläge der App, die du nie angefasst hast (am Anfang 25 Titel), rutschen in die zugeklappte Zeile «Vorschläge der App»; ein Tipp öffnet sie, die Gruppen-Chips zeigen sie weiter.
- Der Satz «Gruppen und Titel sind Vorschläge … Märkte» unter der Liste fällt weg; die neue Zeile führt an denselben Ort.

## Selbst entschieden
- Prüfregel (Block 1): Die Titel-Seite erklärt sich jetzt selbst (was ist das, warum bewegt es sich); nichts ist überladen (der Hintergrund steht unter dem Kursverlauf, die Geschichte ist zugeklappt, der Start wird kürzer); nichts ist schlechter (alle Titel bleiben einen Tipp entfernt).
- Bezug für «Bei dir zu sehen» ist für jeden Titel der SMI (eine Regel statt vieler), der SMI selbst wird mit Gold verglichen; der Dollar-Vergleich aus der Skizze wäre nur für Gold sinnvoll gewesen.
- Links zeigen auf stabile Hauptseiten (keine tiefen Pressemitteilungen, die sich ändern können); Ereignisse verlinken auf Wikipedia oder die SNB. Die Cloud konnte snb.ch nicht öffnen; die SNB-Seite «Entscheide» ist die schon im Befund vom 19.12. geprüfte Adresse.
- Für die Firmen aus «Ideen» gilt der Text der Art «Aktie» plus Yahoo-Link; eigene Texte für alle 48 Firmen wären eine Liste, die schnell veraltet.
- Kein «Passt hier» für Märkte: die eine sichtbare Zeile reicht, ein zweiter Weg an denselben Ort wäre doppelt.
- Fertig-Regel: keine neue Funktion im Katalog, es sind Teile der Titel-Seite und der Liste; `docs/app-stand.md` beschreibt sie.

## Entscheide (eigene Datei `docs/decisions/kursblick-hintergrund.md`)
- 19.12.2026: Noah «2a» (feste Texte und Links), «1a» (Reihenfolge), «3b» (keine Termine).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick: Pakete «Aufräumen» und «Hintergrund» gebaut; folgt «Analysen» (Franken-Effekt, grösster Rückschlag, Depot gegen Index, Treue zur eigenen Regel), dann «Leitsatz»; «Werte am 31.12.» später.

## Backup
- Keine Änderung an Daten, Backup, Sync oder `api/`; keine neue Einstellung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick öffnen: die Liste zeigt Gold, SMI und deine eigenen Titel; darunter «Vorschläge der App (n)», ein Tipp klappt sie auf; am Ende «Titel ordnen und entdecken».
2. Eine Zeile antippen, zum Beispiel Nestlé: unter dem Kursverlauf steht «Hintergrund: Nestlé» mit Text, Stichworten, «Bei dir zu sehen» und Links.
3. Unten im Kursblick bei der Linie «20 Jahre» wählen: kleine Nummern auf der Linie; «Was damals war» aufklappen.
