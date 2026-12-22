# Gesperrte Videos in der Playlist werden übersprungen

Auftrag: Noah 22.12.2026 «Finde playlist nicht» und Karte «a) Zum nächsten Video springen» (Thread «Bewusstseinsschule in Meditation einbauen»)

## Was ist neu
- Meditation › Playlist: Sperrt der Besitzer eines Videos das Einbetten (Fehler 100, 101, 150), spielt der Player von selbst das nächste Video. Die Zeile unter dem Player sagt, wie viele Videos übersprungen wurden (höchstens 25 hintereinander).
- Technisch: der Player meldet den Fehler als Nachricht, die Seite antwortet mit «nächstes Video». Es wird kein Skript von YouTube geladen; die Adresse des Players enthält nur zusätzlich `enablejsapi=1` und die Adresse der App als `origin`.

## Was fällt weg oder rutscht tiefer
- Der Hinweis «Füge die Listenadresse ohne v=… ein» entfällt (der Player springt jetzt selbst weiter); «In YouTube öffnen» bleibt als Ausweg.

## Selbst entschieden
- Selbsterklärend / nichts überladen / nichts schlechter: die bestehende Hinweiszeile unter dem Player bekommt nur den Zähler; keine neue Karte, kein neuer Knopf.
- Das Einbetten der Hören-Videos (`ytStage`) bleibt unverändert: die Adresse bekommt den Zusatz nur auf Verlangen (`api`).

## Entscheide (eigene Datei)
- 22.12.2026: Noah wählte auf der Karte «a) Zum nächsten Video springen» (nicht Startvideo wählen, nicht beides).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Playlist «Spiritual Teachings Mix» › «Nur abspielen»: das gesperrte erste Video wird übersprungen, ein späteres Video spielt.
2. Unter dem Player steht «1 gesperrtes Video übersprungen.»
