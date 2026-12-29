# Speichern einer Aktivität sagt es jetzt

PR folgt · 29.12.2026 · Auftrag: Noah «a» (Thread «Skipiste als Abhaken-Aktivität erfassen»)

## Was ist neu
- Meine Aktivitäten › «Neue Aktivität» (und «Ändern» einer Aktivität): nach «Speichern» steht unten eine ruhige Meldung «Ski Piste hinzugefügt.» oder «… gespeichert.» mit «Rückgängig».
- «Rückgängig» nimmt eine neue Aktivität wieder weg (hat sie schon Haken, landet sie unter «Gelöscht» statt zu verschwinden) und stellt bei einer geänderten Aktivität den alten Stand samt «Üblicher Dauer» her.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Meldung nutzt die schon vorhandenen Texte «… hinzugefügt.» und «… gespeichert.» (kein neuer deutscher Text) und das bekannte Meldungsband der App.
- Bei einer neuen Aktivität mit Haken (Rückgängig kurz nach dem Speichern, nach dem ersten Haken) bleibt der Verlauf erhalten: die Aktivität geht dann nach «Gelöscht», nie mit ihrem Verlauf verloren.
- Die Selbstprüfung «erklärt sich die Seite selbst»: besser als vorher, weil Speichern jetzt eine sichtbare Antwort gibt; nichts Neues auf der Seite, nichts überladen.

## Entscheide (eigene Datei `docs/decisions/aktivitaet-gespeichert.md`)
- 29.12.2026: Speichern bei Aktivitäten antwortet immer mit Meldung und «Rückgängig» (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute abhaken › Meine Aktivitäten › «Neue Aktivität», Name «Probe», «Speichern»: Meldung «Probe hinzugefügt.» mit «Rückgängig».
2. «Rückgängig»: «Probe» ist weg.
