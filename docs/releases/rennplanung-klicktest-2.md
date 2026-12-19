# Rennplanung: schlanker Muster-Kasten, Spalten am Computer, leere Seite

PR (Nummer nach dem Öffnen) · 19.12.2026 · Auftrag: Noah «1-5a» und «weiter» (Thread «Rennplanung online als Nutzer durchklicken»), zweiter Schritt

## Was ist neu
- Der Muster-Kasten über einem Muster-Rennen ist nur noch eine kurze Zeile mit «Rundgang starten». «Muster zurücksetzen» und «Muster löschen» stehen am Ende der Seite.
- Am Computer stehen die Gruppen des Reiters «Bereit?» in zwei Spalten; am Handy bleibt es eine Spalte.
- Die leere Seite «Noch kein Rennen» nennt den Rennen-Check und hat den Knopf «Tour zum Rennen machen», der zur Auswahl der Tour springt.

## Was fällt weg oder rutscht tiefer
- «Muster zurücksetzen» und «Muster löschen» rutschen vom Seitenanfang ans Seitenende (die Knöpfe bleiben, nur tiefer).

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Der Kasten oben wird kleiner, der Inhalt rückt nach oben; nichts Neues über dem Inhalt. Der neue Knopf steht in einem Kasten, der schon da war.
- Eigene Entscheide: `docs/decisions/rennplanung-klicktest-2.md`.

## Entscheide (eigene Datei `docs/decisions/rennplanung-klicktest-2.md`)
- 19.12.2026: Funde 7, 8, 9 (Noah «1-5a», «weiter»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen öffnen: oben nur eine kurze Zeile mit «Rundgang starten»; die Liste «Bereit?» beginnt weiter oben als vorher.
2. Ganz nach unten scrollen: «Muster zurücksetzen» und «Muster löschen».
3. Am Computer (breites Fenster): die Gruppen von «Bereit?» stehen nebeneinander.
4. Ohne Rennen (zum Beispiel nach «Muster löschen») unter Touren › Rennen: «Noch kein Rennen» nennt den Rennen-Check; «Tour zum Rennen machen» springt zur Auswahl.
