# Skitouren: das Tourenblatt mit allen freien Quellen

PR · 19.12.2026 · Auftrag: Noah 19.12.2026 13:49 «viel mehr Informationen zu den Skitouren, wirklich alle verfügbaren Informationen aus allen Quellen», Antworten «1-4a 5b, zudem Webcams» (Skizze auf «Offene Mockups 3»)

## Was ist neu
- **Auf der Seite einer Skiroute steht unter «Der Anstieg» das Tourenblatt** (`src/lib/skivorschlaege/blatt/`): oben vier Kurzzeilen (Schutzgebiet an der Route, nächste Station mit Temperatur, Wind und Schneehöhe, Sonne, SAC-Zeit), darunter zugeklappte Zeilen in fünf Gruppen, jede mit einem Satz, Quelle und Alter.
- **Jetzt:** Lawinenbulletin des SLF (wörtlich, die Region wählt man einmal, nichts wird von der App bewertet); Schnee und Wetter an den nächsten Stationen von MeteoSchweiz und SLF (Temperatur, Wind, Schneehöhe, Neuschnee 3 Tage).
- **Gelände:** Link auf die swisstopo-Karte mit Skirouten, Hängen über 30°, Wildruhezonen und Jagdbanngebieten.
- **Regeln und Natur:** Wildschutz (BAFU: Jagdbanngebiete und Wildruhezonen, die die Route berührt, mit Regel, Zeitraum und Verordnung des Kantons); Winterwege, Schneeschuhwege und SAC-Schneeschuhrouten in 60 m Nähe (ASTRA, swisstopo).
- **Hin und zurück:** der Zug (auf Tipp, es geht nur der Start der Route raus), Bergbahnen und Haltestellen beim Start, Parkplätze (OpenStreetMap).
- **Unterwegs:** Hütten und Einkehr mit Telefon und Webseite, Gipfelaussicht (die Berge, die über dem Gipfel stehen, mit Richtung und Abstand), Webcams (Liste von MeteoSchweiz und OpenStreetMap als Links, kein Bild von fremden Servern), Notfall (Rega 1414, 112, Koordinaten von Start und Gipfel in Grad und LV95), «Quellen und Stand» mit «Neu laden».
- Die Daten laden beim Öffnen der Route, bleiben drei Stunden auf dem Gerät (Tabelle `meta`, Schlüssel `vs.blatt`, nie exportiert, höchstens 12 Routen); die Blätter der Wunsch- und geplanten Touren laden im Hintergrund vor (höchstens drei, nur mit Netz).

## Was fällt weg oder rutscht tiefer
- nichts. Die vier kleinen Karten («Warum dieser Vorschlag?», «Aufstieg und Licht», «Am Berg», «Die Wetterzahlen») sind jetzt zugeklappte Zeilen im Blatt (Wetterzahlen unter «Jetzt», die zwei Gelände-Zeilen unter «Gelände», «Warum» und «Deine Zahlen der letzten Tage» unter «Für dich»). Alle Zahlen und Sätze sind dieselben, nur ein Tipp weiter weg.

## Selbst entschieden
- **Wie in der Skizze:** die vier kleinen Karten sind ins Blatt gefaltet (Auftrag des Koordinators 19.12.); die Tests öffnen die Zeilen zuerst, die Wortprüfung («sicher», «ideal» …) liest danach den ganzen aufgeklappten Text, wurde also nicht gelockert.
- **Webcams nur als Link:** ein Bild von einem fremden Server zu laden hiesse, deine Adresse dorthin zu schicken («alles bleibt bei dir»).
- **Lawinenbulletin:** die App liest die Antwort des SLF so, wie sie dort steht; die Warnregionen haben keine Karte in der Antwort, darum wählt man die Region einmal (bleibt auf dem Gerät, `localStorage`). Der Weg ist **ungeprüft an echten Daten** (aus der Sandbox nicht erreichbar): Lässt sich das Bulletin nicht laden, steht ein Hinweis und der Link zum SLF bleibt.
- Selbst-erklärend geprüft: alles zugeklappt, nichts über dem Inhalt der Seite, jede Zeile mit Quelle und Alter; Wildschutz steht oben in den Kurzzeilen, wenn die Route ein Schutzgebiet berührt, sonst nur in seiner Zeile.
- Keine Datenänderung: kein neues Feld, kein neuer Speicher ausser dem Zwischenspeicher `meta` (wie beim Fahrplan).
- Nichts kostet: alle Quellen sind offen und brauchen keinen Schlüssel.

## Entscheide (eigene Datei `docs/decisions/skitour-tourenblatt.md`)
- 19.12.2026: Noah «1-4a 5b, zudem Webcams».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Skiroute in den Tourenvorschlägen öffnen: unter «Der Anstieg» «Das Tourenblatt» mit vier Kurzzeilen und zugeklappten Zeilen. «Wildschutz», «Winterwege», «Hütten und Einkehr», «Gipfelaussicht», «Webcams» öffnen.
2. «Lawinenbulletin (SLF)» öffnen, die Region wählen: der Text des SLF mit Zeit erscheint (oder der Hinweis, dass es nicht lädt).
3. «Quellen und Stand»: jede Quelle ok oder nicht erreichbar; «Neu laden». Netz aus, Route noch einmal öffnen: das Blatt vom letzten Besuch ist da.
4. Unter «Jetzt» «Die Wetterzahlen», unter «Gelände» «Aufstieg und Licht» und «Am Berg», unter «Für dich» «Warum dieser Vorschlag?» öffnen: dieselben Zahlen und Sätze wie früher in den kleinen Karten.
