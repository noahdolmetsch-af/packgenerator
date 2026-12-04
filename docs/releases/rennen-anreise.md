# Anreise-Check

Auftrag: Noah 02.12.2026 «1b dann c und a» (Thread «Bikepacking-Rennen: Stand und Ideen zeigen»), «jetzt» am 03.12.2026. Stützt Klarheit: vor dem Rennen ist auf einen Blick sichtbar, was bei der Anreise noch fehlt.

## Was ist neu
- Touren › Rennen › dein Rennen › Vorbereiten hat eine neue Box «Anreise»: Hinreise und Rückreise (Weg: Zug, Auto, Velo, Flugzeug, etwas anderes; Tag; Zeit; gebucht; Platz fürs Velo gesichert) und das Bett vor dem Start (Ort, gebucht).
- Unter der Box sagt die Prüfung, was fehlt oder nicht passt: «Die Hinreise fehlt», «Die Rückreise fehlt», «Du kommst nach dem Start an», «Du reist heim, bevor das Rennen vorbei sein kann», «Kein Platz fürs Velo auf dem Hinweg/Heimweg» (bei Zug und Flugzeug), «Der Hinweg/Heimweg ist nicht gebucht und der Start ist nah» (ab 21 Tagen vor dem Start).
- Touren › Rennen › Kommende: das nächste Rennen hat einen weiteren Haken «Anreise» (noch nicht geplant / was zuerst fehlt / hin und zurück geplant) mit dem Link «Anreise planen» zur Box.

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile «Reise zum Start und zurück» unter «Papierkram» bleibt als Merkzettel.

## Selbst entschieden
- Die App liest keine Fahrpläne und keine Preise (keine Schnittstelle, und Preise sind Beträge): Dauer und Preis bleiben bei dir; die App prüft nur, ob Weg, Tag, Buchung und Velo-Platz stimmen.
- Die Anreise liegt im bestehenden Rennen-Eintrag (`travel`, Einstellungen, im Backup); keine neue Tabelle, daher keine Datenmigration. Ein Rennen ohne Eintrag zeigt «noch nicht geplant».
- Ein Weg zählt als geplant, wenn Weg und Tag stehen. Die Warnung «nicht gebucht» gibt es nur bei Zug, Flugzeug und «etwas anderes» und erst in den letzten 21 Tagen vor dem Start.
- Fertig-Regel: Seite = Box unter Vorbereiten; Absprung = Haken und Link «Anreise planen» in «Kommende»; Inhalt = Info-Knopf der Box (was, wofür, woher); Leerzustand = «Noch nichts geplant …»; nächster Schritt = die Prüfung; Zeile in `docs/app-stand.md` und `docs/namen.md` ergänzt.

## Entscheide (eigene Datei `docs/decisions/rennen-anreise.md`)
- 03.12.2026: Anreise als Box mit Prüfung und als Haken beim nächsten Rennen

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennatlas / Bikepacking: Versorgung, Erfahrungen und Anreise fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen › Vorbereiten: die Box «Anreise» ist da.
2. «Zug» bei der Hinreise und einen Tag wählen: die Prüfung sagt, dass der Heimweg und der Platz fürs Velo fehlen.
3. Zurück zu «Kommende»: der Haken «Anreise» nennt das Erste, was fehlt.
