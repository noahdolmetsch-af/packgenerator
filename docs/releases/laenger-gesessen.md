# Länger gesessen

PR (nach Bildern) · 23.12.2026 · Auftrag: Noah «1a und c 2c 3b 4a 5a» (Thread «Länger meditiert automatisch erfassen»)

## Was ist neu
- Nach dem Gong ein Tipp auf **«Jetzt aufgestanden»** (Meldung nach dem Gong, Zeile unter dem Start auf der Meditationsseite, Seite nach der Sitzung; eine Stunde lang): die App zählt die Zeit seit dem Gong in Minuten und Sekunden und verlängert die Sitzung. Mit «Rückgängig».
- **«Ändern» einer Sitzung** hat oben «Wann bist du aufgestanden?» (Uhrzeit, «Jetzt»), mit Vorschau der Gesamtzeit; das Ende kann auch früher werden.
- Der **Puls** der Sitzung wird für die ganze neue Zeit neu von der Uhr geholt (der alte Puls der kürzeren Zeit wird verworfen).
- Auf der Sitzungsseite steht «Nach dem Gong +3:25, Ende 06:47».
- In den **Mustern** (Karte «Was deinen Puls sinken lässt») steht, wie stark der Puls in Sitzungen mit Zusatzzeit fiel, gegen die anderen (ab 3 Sitzungen je Gruppe, nur Beobachtung).
- **Hinweis unter den Dauern:** Sitzt du in 3 der letzten 10 Sitzungen länger, bietet eine Zeile die nächste längere Dauer an («15 Min wählen»), «Nicht jetzt» schweigt 30 Tage.

## Was fällt weg oder rutscht tiefer
- nichts. Die Meldung nach dem Gong bleibt jetzt stehen, bis sie angetippt oder geschlossen wird (sie tat das schon wegen «Wie war's?»), mit einer zweiten Zeile.

## Selbst entschieden
- Der Knopf gilt eine Stunde nach dem Gong, danach nur noch «Ändern» auf der Seite der Sitzung; unter 10 Sekunden zählt als Fehltipp.
- «Wie letztes Mal» startet weiter mit der geplanten Zeit (`target`), nicht mit der verlängerten.
- Spazier-Meditation: die Zusatzminuten zählen auch für die Challenge «Draussen» und gehen mit «Rückgängig» wieder weg.
- Ein neues Feld `gongSec` an der Sitzung (Sekunden beim Gong, einmal gesetzt); die Zusatzzeit ist `sec − gongSec`. Kein Schema-Wechsel, geht durch Backup und Abgleich.
- Selbsterklärend (Regel 1): die Zeile unter dem Start erscheint nur eine Stunde lang nach einem Gong, die Hinweiszeile nur bei deinem Muster; sonst ändert sich keine Seite.
- Fertig-Regel: Funktion `f.medlonger` mit Handbuch, So-geht's, Gut zu wissen und Moment; Absprung ist die Meditationsseite selbst; Leerzustand entfällt (die Zeile fehlt, wenn nichts anliegt).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 23.12.2026: Länger gesessen (siehe `docs/decisions/laenger-gesessen.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › 10 Minuten starten, am Gong eine Minute sitzen bleiben, in der Meldung «Jetzt aufgestanden»: Die Sitzung zeigt 11 min und «Nach dem Gong +1:0x».
2. Sitzung öffnen › «Ändern»: «Wann bist du aufgestanden?» ändern, «Fertig»: Minuten folgen; «Rückgängig» in der Meldung stellt die alte Zeit zurück.
3. Nach der Uhr-Synchronisierung steht auf der Sitzungsseite der Puls über die ganze Zeit.
