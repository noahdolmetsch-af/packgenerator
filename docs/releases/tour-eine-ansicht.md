# Der Tour-Pfad fällt weg: die vier Phasen stehen auf der Tour-Seite

PR folgt · 28.12.2026 · Auftrag: Noah «2b» und Karte «Der Tour-Pfad fällt weg» (Widersprüche-Jagd; Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

## Was ist neu
- Auf der Tour-Seite einer geplanten Tour steht unter «Diese Tour ist noch geplant» eine zugeklappte Zeile «Schritt 1 von 4 · Planen»; aufgeklappt zeigt sie die vier Phasen mit ihrem Stand, jede Zeile führt zur Seite, wo du es tust.
- Der Link oben auf den Tour-Schritten heisst «Tour-Seite»; «Alle Schritte» auf Heute, die Schrittanzeige und «Morgen: …» öffnen dieselbe Seite.
- Alte Links auf den Tour-Pfad (auch Favoriten) öffnen die Tour-Seite dieser Tour.

## Was fällt weg oder rutscht tiefer
- Die eigene Seite «Tour-Pfad» und der Eintrag im Handbuch und in den Hilfe-Seiten. Die vier Phasen stehen tiefer, auf der Tour-Seite unter der Karte mit dem nächsten Schritt.

## Selbst entschieden
- Die Rechnung der Phasen bleibt unverändert; nur der Ort wechselt. Die Phasen sind zugeklappt (sonst wird die Seite zwei Bildschirme länger), und der zweite Hauptknopf der alten Seite fällt weg (der Knopf der Karte darüber führt weiter).
- Auf der Tour-Seite selbst fehlt der Link «Tour-Seite» (er führte auf sich selbst).
- Auf fertigen Touren steht nur «Das fällt auf» (die Phasen sind dort erledigt).
- Selbsterklärend: keine neue Karte über dem Inhalt, ein Name («Tour-Seite») statt zwei.

## Entscheide (eigene Datei `docs/decisions/tour-eine-ansicht.md`)
- 27.12.2026: Noah «2b», Karte «Der Tour-Pfad fällt weg».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen, eine geplante Tour wählen: oben «‹ Touren · Tour-Seite», die Seite zeigt unter der Karte die vier Phasen, die laufende offen.
2. In der Adresszeile `#/trips/pfad?t=<Tour>` eingeben: die Tour-Seite dieser Tour öffnet.
