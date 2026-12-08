# Pulsdiagramm: antippbar, Höchstpuls, Erholung, Zone färben, Letztes Mal

08.12.2026 · Auftrag: Noah «Noch besser machen … Diagramm antippbar», dann «Gute Idee, vor allem für die Erholung am Ende», «Höchstpuls markiert soll zwingend kommen», «1a und überall sonst in der App wo sinnvoll 2a 3a 4b».

- 1a: ein gemeinsames Diagramm (`src/lib/home/UhrPulsKurve.svelte`, dasselbe wie auf Heute, grösser) für die Seite einer Fitbit-Einheit und einer Strava-Einheit. «Überall sonst»: geprüft, die anderen Verlaufs-Diagramme (Analyse einer Fahrt, Garmin-Diagramme, Form, Wohl) lassen sich schon antippen; die kleinen Kacheln auf der Übersicht sind Vorschauen, ein Tipp öffnet die Seite dahinter.
- 2a: Erholung = Puls am Ende und nach 1 und 2 Minuten mit Unterschied. Der Server holt dafür bis 3 Minuten Puls NACH dem Ende (`tail`, höchstens 5 Minuten); Durchschnitt, Höchstwert, Anzahl und die Zonenminuten zählen nur die Einheit selbst. Ohne Werte nach dem Ende (Uhr abgenommen) fehlt die Zeile. Auf Heute wird der Teil nach dem Ende abgeschnitten.
- 3a: Der Satz «Nur zum Ansehen …» am Ende der Seite fällt weg; «deine Zonen aus Strava» heisst auf Einheiten der Uhr «Zonen der App (aus Strava übernommen)».
- 4b: graue Vergleichslinie des letzten ähnlichen Trainings der Uhr (gleiche Art, halbe bis doppelte Länge, davor); deren Kurve holt die App einmal und behält sie wie diese.
- Höchstpuls: Pflicht von Noah; Punkt im Diagramm, mit Zahl und Minute auf der Seite eines Trainings.
- Daten: eine schon auf dem Gerät gespeicherte Kurve ohne Erholung wird einmal neu geholt und bleibt bei Fehler, wie sie ist. Die Kurven liegen nur auf dem Gerät (`db.meta`), nie im Backup; keine Datenänderung am Backup.
