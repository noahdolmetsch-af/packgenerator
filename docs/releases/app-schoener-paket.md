# App schöner: Paket 4 (Kursblick als Liste, Ein Anpassen, Träume/Wunschliste/Ideen, Fester Kopf, Hilfe und Inhalt zuerst, Bausteine gleich)

PR (Nummer folgt beim Öffnen) · 03.12.2026 · Auftrag: Noah «1a 2b 3a» 03.12.2026 (Sammel-Paket «App schöner»: die fertigen Pakete von Vereinfachen und Kursblick in einem PR)

## Ein Anpassen

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Noah «1-9» (Thread «Zu Kompliziertes in der App vereinfachen», Punkt 4)

### Was ist neu
- Am Ende einer Seite mit Kacheln gibt es nur noch **eine** Stelle zum Anpassen: «Diese Seite anpassen». Darin steht neu der Abschnitt «Kacheln am Ende dieser Seite» mit «Kachel hinzufügen» und «Kacheln anpassen».
- Die losen Knöpfe «+» und «Kacheln anpassen» unter den Kacheln sind weg. Es öffnen sich dieselben Fenster wie vorher.

### Was fällt weg oder rutscht tiefer
- Der Knopf «+» und der Knopf «Kacheln anpassen» unter den Kacheln → «Diese Seite anpassen» (ein Tipp mehr).
- Das «⋯»-Menü an jeder Kachel bleibt (Kachel ausblenden, Kacheln anpassen).

### Selbst entschieden
- Nur die Kacheln am Seitenende sind zusammengelegt. Die vielen «Ausblenden»-Knöpfe auf Heute gehören zu einem anderen Thema (Wegschieben, Heute-Thread) und sind nicht angefasst; die gemeinsamen Bausteine baut der Guss-Thread.

### Entscheide (eigene Datei `docs/decisions/ein-anpassen.md`)
- 01.12.2026: ein Anpassen statt loser Kachel-Knöpfe (Noah «1-9», Variante a).

### Stand im Plan (roadmap.md / vorhaben.md)
- Vereinfachen: Punkt 4 von 10 fertig gebaut.

### Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv öffnen, unten «Diese Seite anpassen» tippen: Abschnitt «Kacheln am Ende dieser Seite».
2. «Kachel hinzufügen» tippen: das Fenster zum Hinzufügen öffnet sich.

## Träume, Wunschliste, Ideen: eine Übersicht

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Noah «1-9» und Steckbrief «Vereinfachen 5», «Stufe 1 jetzt» (Thread «Zu Kompliziertes in der App vereinfachen», Punkt 5)

### Was ist neu
- Neue Seite Ich › **«Träume, Wunschliste, Ideen»** (`#/me/ideen`): drei Wörter, unter jedem alle Orte, an denen es liegt (Herkunft als Zeile, Tipp öffnet den Ursprung, «Zu finden in» nennt die Orte).
- Träume: Abenteuer-Träume ohne Tour, Box «Träume» im Kompass, Reisewünsche. Wunschliste: Material mit Wunschliste oder zu kaufen. Ideen: Box «Ideen» im Kompass und offene Punkte von «Meine Ideen».
- Sprung dorthin: «Passt hier» auf «Deine Träume», dazu Suche und «Alles hier» über den Funktionskatalog.

### Was fällt weg oder rutscht tiefer
- Nichts. Es wandert keine Datei, nichts wird gespeichert; die Seite liest nur.

### Selbst entschieden
- Stufe 1 ist eine Übersicht mit Sprüngen; Seitennamen bleiben (Reise-Wünsche, Mein Kompass, Träume). Das Zusammenführen der Daten (Stufe 2) ist bewusst nicht gebaut.
- Ein Abenteuer-Traum, der schon eine Tour wurde, steht nicht mehr unter «Träume».
- Fünf Zeilen pro Wort, «Alle n zeigen» zeigt den Rest.

### Entscheide (eigene Datei `docs/decisions/traeume-wuensche-ideen.md`)
- 01.12.2026: Stufe 1 jetzt (Übersicht ohne Datenumzug), Stufe 2 nur mit separatem Ja (Noah, Karte zum Steckbrief 5).

### Stand im Plan (roadmap.md / vorhaben.md)
- Vereinfachen: Punkt 5 Stufe 1 gebaut; Stufe 2 offen.

### Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Träume, Wunschliste, Ideen: drei Wörter mit Zeilen und Herkunft.
2. Eine Zeile tippen: öffnet den Ursprung.
3. Eine leere Gruppe zeigt, wofür sie da ist, mit einem Knopf zum Hinzufügen.

## Kursblick als Liste

Auftrag: Noah «A mit Veränderung gegenüber Vortag und mit Diagramm aus C» (01.12.2026, Thread «Kursblick»), «1a» bündeln (Liste und Titel-Seite in einem PR). Dieser PR bringt die Liste und die Titel-Seite mit dem Kursverlauf.

### Was ist neu
- **Liste «Was ich verfolge»** auf der ersten Seite (`#/kurse`, `Liste.svelte`, Rechnen in `liste.js`): unter der Karte «Mein Referenzwert» steht eine Liste mit Gold, SMI und allen Titeln aus «Märkte». Jede Zeile: Name, Schlusskurs, eine kleine Linie der letzten 90 Tage (`Spur.svelte`) und die Veränderung in Prozent.
- **«Veränderung seit»**: Vortag (Standard), Referenztag, 3 Monate, 12 Monate, Einkauf. Der Vortag zählt vom vorletzten Schlusskurs (ein Montag gegen den Freitag). «Einkauf» ist Gewinn oder Verlust deiner Posten aus «Meine Zahlen» (privat), ohne Einkauf steht ein Strich und ein Hinweis auf «Meine Zahlen». Die Wahl bleibt (Einstellung `kurse.ansicht`).
- **Gruppen-Chips** (Aktien, Fonds, Krypto, Metalle, Geld): zeigen eine Gruppe; «Alle» zeigt alles. «+ Gruppe» legt eine neue an (mit Rückgängig). **«Titel hinzufügen»** öffnet dasselbe Blatt wie in «Märkte». **«Vergleichen»** führt zum Vergleich in «Märkte».

- **Titel-Seite** `#/kurse/titel/<id>` (`Titel.svelte`; für Gold `#/kurse/titel/gold`, SMI `…/smi`, eigene Titel mit ihrer Id aus «Märkte»): Schlusskurs, Veränderung seit Vortag, Referenztag, 3 und 12 Monaten. Darunter der **Kursverlauf** (`Linien.svelte`, Rechnen `aufHundertAn` in `vergleich.js`): der Titel, Gold und der SMI, alle am Referenztag gleich 100, Zeitraum 3 Monate, 12 Monate (Standard) oder 5 Jahre; liegt der Referenztag weiter zurück, springt der Zeitraum auf den nächsten längeren und sagt es. Bis zu fünf Linien (weitere Titel als Chips zuschalten, Linie mit dem Kreuz entfernen), «Als Tabelle» mit denselben Zahlen. Ein **Schieber** verschiebt den Tag, an dem alle Linien 100 sind: nur die Ansicht, er springt beim Verlassen zurück; «Als Referenztag speichern» setzt ihn neu (mit Rückgängig). Bei Gold führt ein Link zu Referenzwert, Tabelle und Verkaufsrechner.

### Was fällt weg oder rutscht tiefer
- Die zwei Karten «Gold» und «SMI» auf der ersten Seite sind weg. Ihre Zahlen sind jetzt Zeilen der Liste (Schlusskurs, Veränderung). Der Verkaufswert von 1 kg («Ein Verkauf von 1 kg brächte …») steht nur noch im Reiter «Gold» unter «Was ein Verkauf bringt». Der Weg dorthin: Zeile «Gold» antippen.
- Die Zeile «{Zeitraum}: Veränderung» mit «Vergleichen mit» ist nicht mehr in der Karte; der Verlauf-Abschnitt «Vergleichen mit» darunter bleibt, die Veränderungen stehen in der Liste.
- Die alten Reiter bleiben; sie fallen erst mit dem nächsten PR («Meine Anlagen») weg.

### Selbst entschieden
- Eine Zeile führt auf die Titel-Seite; Ändern, Verschieben und Löschen eines Titels bleibt in «Märkte» (Link auf der Titel-Seite). Gold hat noch keine eigene Seite mit Tabelle und Rechner: die bleiben im Reiter «Gold» (kommt mit «Meine Anlagen»).
- Ringe für Käufe im Kursverlauf sind nicht dabei: das Diagramm kann noch keine Marken an einzelnen Tagen. Die Käufe stehen weiter in «Meine Zahlen».
- Die Titel-Seite ruft die Schieber-Tage aus dem Titel selbst ab (bei Gold: aus Gold), nicht aus der Summe aller Linien.
- Gruppen umbenennen, verschieben, löschen bleibt in «Märkte» (Hinweiszeile in der Liste); hier gibt es nur «Gruppe hinzufügen».
- Die Chips wischen seitwärts statt umzubrechen; die erste Titelzeile bleibt am Handy ohne Scrollen sichtbar.
- Die Titel werden beim Öffnen alle geholt (wie bisher in «Märkte»), die Antworten bleiben auf dem Gerät.

### Entscheide
- Siehe `docs/decisions/kursblick-liste.md`.

### Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Liste gebaut; offen: «Meine Anlagen» (Reiter weg), Wochenrückblick.

### Backup
- Eine neue Einstellung `kurse.ansicht` (Text). Sie liest `kurse.maerkte`, `kurse.bestand` und `kurse.referenz`, ändert sie nur beim Hinzufügen eines Titels oder einer Gruppe (wie «Märkte»). Keine Schema-Änderung; fehlt sie, gilt der Vortag.

### Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick öffnen: unter «Mein Referenzwert» die Liste «Was ich verfolge» mit Gold, SMI und deinen Titeln, jeder mit Schlusskurs und Veränderung seit dem Vortag.
2. Bei «Veränderung seit» auf «Referenztag» tippen, dann Seite neu laden: die Wahl bleibt.
3. Auf einen Gruppen-Chip tippen («Aktien»): nur diese Titel; «Alle» zeigt wieder alles.
4. «Einkauf» antippen: ohne Posten steht ein Strich und der Hinweis auf «Meine Zahlen».
5. Eine Zeile antippen (zum Beispiel «Gold»): Kursverlauf mit drei Linien. Den Schieber ein Stück nach links ziehen: die Linien beginnen an einem anderen Tag bei 100, und «Als Referenztag speichern» erscheint. «Zurück zum Referenztag» nimmt es zurück.

## Fenster behalten ihren Kopf

PR folgt · 01.12.2026 · Auftrag: Noah «a» (Fund 8 im Probelauf «Bessere Bedienung»; Thread «App aus einem Guss umsetzen»)

### Was ist neu
- In den Fenstern **«Neu»** und **«Hilfe zu dieser Seite»** bleiben Titel und ✕ oben stehen, wenn man die Mitte nach unten scrollt (vorher scrollte das ganze Fenster mit, und man konnte nur noch mit Esc oder einem Tipp daneben schliessen).
- Die Regel für den festen Kopf (`.vd-head`, `.vd-foot`) gilt für jedes Fenster, nicht nur für die neuen «vdlg»-Fenster.
- Der Wächter `fenster-nie-abgeschnitten.spec.js` prüft Titel und ✕ nach dem Scrollen, auch bei 320×568, und öffnet das Hilfefenster.

### Was fällt weg oder rutscht tiefer
- nichts.

### Selbst entschieden
- Nur die zwei Fenster aus dem Fund bekommen den festen Kopf; rund 80 weitere Fenster haben noch einen eigenen Kopf (Liste: `docs/decisions/fester-kopf-fenster.md`). Sie umzubauen ist ein grösserer Schritt, jedes Fenster sähe anders aus; das entscheidet Noah.

### Entscheide (eigene Datei `docs/decisions/fester-kopf-fenster.md`)
- 01.12.2026: Fester Kopf für «Neu» und das Hilfefenster; Wächter erweitert (Noah «a»).

### Stand im Plan (roadmap.md / vorhaben.md)
- Regel «Nie abgeschnitten»: erweitert um Titel und ✕ nach dem Scrollen.

### Prüfschritte (nach dem Merge, am Handy)
1. «+» öffnen, bis ganz nach unten scrollen: «Neu» und ✕ stehen oben.
2. «?» öffnen, bis ganz nach unten scrollen: «Hilfe zu dieser Seite» und ✕ stehen oben.

## Hilfe und Inhalt zuerst (Paket «Hilfe»)

PR folgt · 01.12.2026 · Auftrag: Noah «1-5a» (Test «App aus einem Guss», Thread «App aus einem Guss umsetzen»), Paket 2 von 4: F4 Hilfe, F5 Inhalt zuerst, F6 Seitenende

### Was ist neu
- **Eine Hilfe an einem Ort** (F4): überall dieselbe geschlossene Zeile «Was du hier tun kannst», dazu das «?»-Fenster. Die Karte «So geht's» auf der Seite gibt es nicht mehr; ihre Schritte, der Tipp des Tages, das «Wusstest du» und das Tour-Angebot stehen im «?»-Fenster (neue Bausteine `IntroSheet` und `GuideSheet`).
- **36 Seiten mehr mit Hilfezeile** (zum Beispiel Rennatlas, Touren nebeneinander, Meine Tagesliste, Mein Tag, Zuletzt gelöscht), jede Funktion mit ihrem «Gut zu wissen»-Satz.
- **Inhalt zuerst** (F5): wo ein langer Einleitungsabsatz unter dem Titel stand, steht jetzt ein Satz; der Rest steht im «?»-Fenster unter «Gut zu wissen» (zum Beispiel Material-Liste aufräumen, Leihliste, Vorrat, Stromplan, Kompass, Frei, Freunde, Sammlung, Tourenpass, Skalen, Dokumente, Kleine Apps, Mail, Erinnerungen aufs Handy).
- **Weg weiter auf jeder Seite** (F6): sieben Seiten ohne Ausgang (zum Beispiel Pässe, Sammlung, Ich › Was ist neu und «Teilen» unter Ich › Ruhig) bekommen «Weiter zu».
- **Wächter** `tests/e2e/hilfe-waechter.spec.js`: eine Hilfezeile, keine Karte auf der Seite, kein langer Absatz im ersten Bildschirm, ein Weg weiter; ein neues Problem macht den Test rot.

### Was fällt weg oder rutscht tiefer
- Die Einstiegskarte «So geht's» auf der Seite (Inhalt im «?»-Fenster), samt «Einführung ausblenden», «Einklappen» und «Einführungen wieder zeigen» im Handbuch.
- Lange Einleitungsabsätze unter dem Titel rutschen in das «?»-Fenster.
- Nichts wird gelöscht; alte Adressen bleiben.

### Selbst entschieden
- Den Rest eines langen Absatzes lege ich ins «?»-Fenster statt ans Seitenende der jeweiligen Seite: das Fenster ist der eine Hilfeort in der ganzen App (so wie Träume es schon macht, nur an einer Stelle statt in 15 Seiten).
- Das Tour-Angebot («Neue hier? Eine kurze Tour») erscheint im «?»-Fenster bei den ersten zwei Besuchen einer Seite, wie bisher auf der Karte.
- Offen in der Wächter-Liste (darf nur kürzer werden): Träume und Kursblick-Portfolio (ihr Text steht schon am Seitenende, nur auf der leeren Seite im ersten Bildschirm); zwei Kleine-Apps-Seiten (bewusst eine Seite für sich) und die Tour-Seite (`#/pack`, `#/tour/t`), deren Wege Reiter statt Links sind (Paket «Bausteine» ordnet den Tour-Kopf).
- Der Wächter läuft nur in der vollen Prüfung und in der Nacht, nicht bei jeder gemeinsamen Änderung (er braucht rund 10 Minuten).
- Tests neu geschrieben, nicht gelockert: `rundgang.spec.js`, `anleitungen.spec.js`, `training-eine-hilfe.spec.js`, `traeume-zuerst.spec.js`, `gpxweg.spec.js` (die Karte steht nicht mehr auf der Seite, die Inhalte stehen im «?»-Fenster).

## Dieselbe Sache sieht überall gleich aus (Paket «Bausteine»)

PR folgt · 01.12.2026 · Auftrag: Noah «1-5a» (Test «App aus einem Guss», Thread «App aus einem Guss umsetzen»), Paket 3 von 4: F7 Velo-Wahl, F8 leere Listen, F9 «Neu»-Knöpfe, F10 Kartentitel

### Was ist neu
- **Eine Velo-Wahl** (F7): das Velo wählst du überall mit derselben Chip-Reihe (Baustein `BikeChips`, neu auch als Link-Reihe mit Adresse `bike=…` und funktionierender Zurück-Taste), unter der Zeile unter dem Titel. Die eigenen Reihen in Inspektionen, Verschleiss, Griffe und Rundgang sowie die Velo-Wahl im Fahrten-Buch benutzen jetzt diese eine Reihe; schwarze Chips und unterstrichene Velo-Links entfallen.
- **Ein Wort für «etwas Neues anlegen»** (F9): jeder Knopf, der etwas Neues anlegt, heisst «Neue/r/s Sache» («Neue Tour», «Neuer Vertrag», «Neues Teil», «Neue Person», «Neues Foto»). 111 deutsche Texte wurden umgestellt. «Hinzufügen» steht nur noch im Eingabefeld einer Liste (ein Feld, ein Wort, Enter); «erfassen» bleibt für Messwerte. Wo ein Eingabefeld denselben Text trug (zum Beispiel «Person hinzufügen» im Namensfeld der Kostenteilung), hat es jetzt einen eigenen Text («… |field»).
- **Leere Listen mit nächstem Schritt** (F8): sieben leere Zustände, die nur einen Satz hatten, bekommen den Knopf: Aufgaben (Neues To-do), Gipfelbuch (Neuer Ort), Inspiration (Neuer Link), Dokumente (Neues PDF), Abenteuer (Abenteuer festhalten), Träume (Neuer Traum, Touren).
- **Zwei Titelgrössen** (F10): ein Kartentitel ist immer 18 px halbfett (`--fs-card`), ein Abschnittstitel immer 21 px fett (`--fs-section`), der Seitentitel bleibt gross. Titel mit 24 px, 17,6 px, 16,8 px und 16 px wurden auf diese Stufen gebracht; `h2` und `h3` sind ohne eigene Angabe halbfett.
- **Wächter** `tests/e2e/bausteine-waechter.spec.js`: öffnet jede Adresse der App-Karte am Handy und am Computer und prüft Velo-Reihe (höchstens eine, im oberen Teil), Knopfwort (kein «hinzufügen», «anlegen», «erstellen» ausser im Eingabefeld), leere Listen (Knopf oder Link) und Titelgrössen. Listen für das, was noch offen ist, mit Grund; sie dürfen nur kürzer werden.

### Was fällt weg oder rutscht tiefer
- Schwarze Chips und unterstrichene Velo-Links als Velo-Wahl (werden die Chip-Reihe in der Farbe des Ortes); im Fahrten-Buch zeigt die Velo-Reihe keine Zahl mehr je Velo.
- Wörter wie «Hinzufügen», «Person hinzufügen», «Eintrag anlegen» (werden «Neue/r/s …»); «PDF erstellen» heisst «PDF speichern», «QR-Code erstellen» heisst «QR-Code zeigen» (sie legen nichts Neues an).
- Titel mit 24 px, 17,6 px, 16,8 px und 16 px (werden 18 oder 21 px).
- Nichts wird gelöscht; alte Adressen bleiben.

### Selbst entschieden
- Der Knopf trägt das «+» als Zeichen (das Symbol vor dem Wort), der Text selbst ist «Neue/r/s Sache»; so passt derselbe Text auch als Titel eines Fensters («Neue Person»).
- Fotos, Dateien, PDF und Musik anhängen heissen ebenfalls «Neues Foto», «Neue Datei» …; Eingabefelder mit Bestätigungsknopf («Hinzufügen») bleiben, wie die Regel sagt.
- Überschriften unter 16 px (Beschriftungen) zählen für den Wächter nicht als Titel; Fenstertitel, nur für Bildschirmleser versteckte Überschriften und Seitentitel auch nicht.
- Offen in der Wächter-Liste (darf nur kürzer werden): Titel in der Skitour-Schrift, die grosse Rennkarte, ein Satz als Titel (Pace), die Versionszeile in Neuigkeiten, zwei Ruhig-Zeilen und der Hör-Tipp im Livebildschirm.
- Der Stern der Tour steht auf der Packliste (und allen Schritten der Tour) rechts in der Titelzeile, nicht mehr in der Zeile darüber; Unterwegs (Livebildschirm) bekommt keinen.
- Der Wächter läuft nur in der vollen Prüfung und in der Nacht, nicht bei jeder gemeinsamen Änderung (er braucht rund 5 Minuten).

## Selbst entschieden (beim Zusammenbau, 03.12.2026)
- Der Hilfe-Wächter meldete am Computer drei Velo-Unterseiten ohne Weg weiter (Vergleich eingeben, Taschen-Plan, Rig-Log: ihre Reiter stehen am Computer nicht im Inhalt). Statt die Ausnahmeliste des Wächters zu verlängern, bekommen die drei Seiten ein «Weiter zu» (Velos, Pflege): `weiterOf` kennt jetzt auch Adressen mit `tab` und `view`.
- Die Knopfwörter von «Träume, Wunschliste, Ideen» heissen jetzt «Neuer Traum», «Neuer Wunsch», «Neue Idee» wie die Bausteine (sonst zwei Übersetzungen für denselben Text).
- Beim Zusammenbau meldete der Bausteine-Wächter drei neue Titel, die nach der Guss-Arbeit auf main dazukamen: den Kartentitel der Packkarten auf Touren (16 px, jetzt 18 px halbfett wie alle Kartentitel) und die Titel der Skitouren-Vorschläge (Heldenkarte jetzt Kartentitel 18 px halbfett, Gruppentitel Abschnittstitel 21 px fett). Die Ausnahmeliste des Wächters bleibt unverändert.
