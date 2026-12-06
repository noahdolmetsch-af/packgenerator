# Heute: ruhiger am Handy

Ein PR für den Ort Heute; Entscheide Noah «1-5a» 05.12.2026.

## Heute: Abhaken im ersten Bildschirm
05.12.2026 · Auftrag: Noah «1-5a» (Design-Analyse «Design-Potenzial», Bereich 2, Frage 3 «a»; nicht die Empfehlung «b»)

- **Abhaken zuerst**: «Heute abhaken» (Baustein `AbhakenOben`, Platz `gruss`, Ordnung 4) steht vor «Für heute» (5). Das ersetzt den Satz «Für heute vor Heute abhaken» (Noah 24.11. «1-5», Karte 29.11.2026).
- **Frage des Moments dünn am Handy**: eine Zeile mit der Frage, ein Tipp öffnet die Karte (`thin` in `FrageDesMoments.svelte`). Am Computer bleibt die Karte offen.

## Ein Wort zum Wegschieben
05.12.2026 · Auftrag: Noah «1-5a» (Design-Analyse «Design-Potenzial», Bereich 3, Frage 4 «a»)

- **«Nicht jetzt»** ist das eine Wort für jeden Knopf, der eine Karte oder Frage auf Heute für jetzt wegschiebt (`docs/namen.md` Zeile 107). Umgesetzt über die deutschen Texte (`Not today`, `Not now`, `Not this month`, `Not today|moment`); die Dauer jeder Karte bleibt.
- **«Passt nicht»** ist keine Karten-Taste mehr: Es steht im Fenster «Warum?» der Karte «Für heute» (`FuerHeuteWarum.svelte`, `onno`).

## Heute: ruhiger am Handy und nachts
05.12.2026 · Auftrag: Noah «1-5a» (impeccable-Test der Seite Heute mit seinen Daten).

- **2a:** Die Chips unter dem Gruss sind am Handy eine Wischreihe; Datum, Wetter und Rennen teilen eine Zeile (`GoalChips.svelte`, `Gruss.svelte`).
- **4a:** Von 22 bis 5 Uhr stehen Tageskarte, «Gewicht diese Woche?» und «Heute baden oder Sauna?» nicht auf Heute (`quiet` in `Home.svelte`); beim Anpassen bleiben sie in der Liste.
- **5a:** 320 px: Kachel-Überschrift kleiner auf sehr schmalen Handys (`TileHead.svelte`), Challenge-Karte ohne Spalten (`OutdoorCard.svelte`).
- Offen bei anderen Besitzern: 1a (gleiche Haken nur einmal) und 3a (Karte «Dein Gestern») gehen an den Thread «Für heute».

## Heute: jeder Haken nur an einer Stelle, Gestern nur mit Werten, 320 px
05.12.2026, Noah «1-5a» nach dem impeccable-Test der Seite Heute (Backup vom 05.12. 23:21). Dieses Paket ist 1a, 3a und der Teil von 5a, der die Gestern-Kacheln betrifft; Seitenanfang, Nacht-Regel und Überbreite der Seite baut das Design-Paket Heute.

- **1a (Entscheid):** Steht ein Haken im Raster «Heute abhaken», fallen seine eigene Zeile (zum Beispiel Freunde, Gym, Kaltwasser), sein Eintrag in «Heute baden oder Sauna?» und die Doppelung in «Was mir gut tut» weg. Die Wochenkreise erscheinen beim Antippen im Raster.
- **Selbst entschieden:** «Beim Antippen» heisst hier der lange Druck (Rechtsklick am Computer), weil der einfache Tipp abhakt; das Fenster zeigt oben die Kreise der letzten 7 Tage und die Tage in Folge. Die gerade gewählte Möglichkeit in «Heute baden oder Sauna?» bleibt stehen, auch wenn sie ein Feld im Raster ist: ihr Haken und ihre Challenge gehören zu dieser Kachel. Verglichen wird über den Namen (Gross-/Kleinschreibung und Leerzeichen egal), denn die beiden Listen sind eigene Listen. Steht der Block nicht auf Heute, bleibt alles wie bisher.
- **Offen für Noah:** Das Fenster «Welche Gewohnheiten oben?» bietet Aktivitäten weiter an; sie erscheinen aber nur noch, wenn der Block «Heute abhaken» nicht auf Heute steht.
- **3a (Entscheid):** Die Karte «Dein Gestern» zeigt nur Kacheln mit einem Wert; die Überschrift passt sich an («in drei, zwei, einer Zahl», ohne Wert «Dein Gestern»). Hat Gestern gar keinen Wert, steht nur die Zeile «Gestern: nichts gemessen». Die Hinweise «braucht eine Aufzeichnung mit Puls» und «Pulszonen sind nicht eingerichtet» entfallen auf dieser Karte.
- **5a (Teil):** In den Gestern-Kacheln ist bei 320 px kein Text abgeschnitten: die Kacheln stehen so breit nebeneinander, wie sie mindestens 7,5 rem haben (bei 320 px zwei), lange Wörter brechen um.
- **Verworfen (b):** Eigene Zeilen mit Wochenkreisen bleiben und die Haken verschwinden aus dem Raster; alle drei Kacheln bleiben mit einem klareren Hinweis statt «–».

