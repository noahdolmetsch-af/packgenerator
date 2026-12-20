# Kursblick: aufgeräumt und breit am Computer

PR (Nummer beim Öffnen) · 19.12.2026 · Auftrag: Noah «1a» (Thread «Kursblick mit vielen neuen Ideen ausbauen», Paket 1 «Aufräumen»)

Vorher: Der Start des Kursblicks war am Handy fast fünf Bildschirmhöhen lang, Gold stand dort fünfmal, die Karte «Mein Referenzwert» stand auf Start und auf Gold. Am Computer war die Seite nur 720 px breit, die rechte Hälfte blieb leer. Am Handy brachen die fünf Reiter auf zwei Zeilen um. Unter jedem Titel stand «Die Preise vom Vortag, mehr nicht», die Seite eines Titels hiess gross «Tageskurse», und die Linie am Ende des Starts begann beim Vortag (zwei Punkte).
Nachher: Start und Gold stehen am Computer in zwei Spalten, der Referenzwert steht nur auf Gold, es gibt vier Reiter, der Untertitel sagt, was die kleine App enthält, die Seite eines Titels heisst wie der Titel, und die Linie beginnt mit einem Jahr.

## Was ist neu
- **Zwei Spalten am Computer** (`src/pages/Kurse.svelte` mit `src/lib/ui/Cols.svelte`, mindestens 420 px je Spalte): Start links Satz der Woche und Liste, rechts «Die Woche in Zahlen», Ziele und die Linie; Gold links Referenzwert, Tabelle und ihre Linie, rechts Verkaufsrechner, Gold nach Teuerung und Entscheidung. Am Handy bleibt alles in derselben Reihenfolge untereinander. Die übrigen Ansichten (Meine Anlagen, Ideen, Quellen, Titel) bleiben so breit wie ein Text (`--w-text`).
- **Vier Reiter** (Tageskurse, Gold, Meine Anlagen, Ideen), auch in der kleinen App (`src/lib/miniapps.js`). «Quellen» öffnet die Zeile «Geholt … · Quellen» am Ende jeder Ansicht; `#/kurse/quellen` gilt weiter und leuchtet unter «Tageskurse».
- **Untertitel** «Kurse, Gold und deine Anlagen. Nur Beobachtungen.» statt «Die Preise vom Vortag, mehr nicht».
- **Titel-Seite** `#/kurse/titel/<id>` heisst gross wie der Titel («Gold», «Nestlé»); «Kursblick» bleibt im Pfad (`onname` in `Titel.svelte`).
- **Linie am Ende des Starts** beginnt mit «Jahr» statt «Vortag».
- **Daten in der Liste**: «Schlusskurs Fr., 20.11.2026» und «Referenztag: So., 1.11.2026» statt nur Monat und Jahr (`Liste.svelte`).
- **Weiter zu** am Ende des Kursblicks: «Währungen» und «Ich» statt «App-Symbole» und «Ich» (`src/lib/nav/weiter.js`).

## Was fällt weg oder rutscht tiefer
- Die Karte «Mein Referenzwert» (Referenztag, Betrag, «heute wert») fällt auf dem Start weg; sie steht unverändert zuoberst auf dem Reiter Gold. Auf dem Start nennt der Satz der Woche Gold gegenüber dem Referenztag; die Liste rechnet «Veränderung seit Referenztag» wie bisher.
- Der Reiter «Quellen» fällt weg; die Seite bleibt über die Zeile am Seitenende erreichbar.
- Am Computer rutscht «Die Woche in Zahlen» aus der Mitte des Starts in die rechte Spalte (höher als vorher).

## Selbst entschieden
- Prüfregel (Block 1): Die Seite erklärt sich selbst (Untertitel sagt, was drin ist; Titel-Seite heisst wie der Titel), nichts ist überladen (eine Karte weniger auf dem Start, ein Reiter weniger), nichts ist schlechter (der Referenzwert bleibt auf Gold, die Quellen über die Zeile am Seitenende).
- Aus dem Befund nicht in diesem PR: «Liste zeigt zuerst die gemerkten Titel» (K5, zweiter Teil) und eine eigene Zeile für «Märkte» (K7), weil beides eine neue Bedienung ist und mit dem Hintergrund-Paket besser zusammenpasst; die Liste hat den Weg zu «Märkte» schon («Vergleichen» und der Link darunter).
- Der grosse Titel einer Titel-Seite «Gold» ist gleich wie der des Reiters Gold; der Kopf-Wächter besucht Titel-Seiten nicht, der Pfad «Kursblick › Gold» ist auf beiden derselbe Ort.
- Fertig-Regel: keine neue Funktion; `docs/app-stand.md` beschreibt die neue Ordnung.

## Entscheide (eigene Datei `docs/decisions/kursblick-aufraeumen.md`)
- 19.12.2026: Noah «1a» und «2a 3b 4b 5b».

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick: Paket 1 «Aufräumen» gebaut; folgt Paket «Hintergrund» (feste Texte und Links pro Titel, Zusammenhänge aus den eigenen Kursen, Geschichte auf der langen Linie).

## Backup
- Keine Änderung an Daten, Backup, Sync oder `api/`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick am Computer öffnen: links Satz der Woche und Liste, rechts «Die Woche in Zahlen» und die Linie, die mit «Jahr» beginnt.
2. Reiter Gold: links Referenzwert und Tabelle, rechts Verkaufsrechner und Entscheidung; am Handy alles untereinander.
3. Eine Zeile der Liste antippen: der grosse Titel heisst wie der Titel.
4. Am Seitenende «Quellen» antippen: die Quellen öffnen sich; oben stehen vier Reiter.
