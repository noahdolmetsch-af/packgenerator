# Weiterhören auf Heute

Auftrag: Noah «a» am 31.12.2026 (Thread «Hören-Bereich mit impeccable testen»).

## Was ist neu
- **Weiterhören** oben auf Heute (unter dem Gruss, vor «Letzte Aktivität»): eine ruhige Zeile mit der angefangenen Folge oder dem Kapitel, «Noch 30 min» und einem runden Knopf, der dort weitermacht, wo du aufgehört hast. Nur bei Unfertigem, nur 14 Tage lang, «Heute nicht mehr» blendet sie für den Tag aus.

## Was fällt weg oder rutscht tiefer
- Auf Heute ist die kleine Player-Leiste weg, solange die Zeile «Weiterhören» steht (nichts zweimal). Auf anderen Seiten bleibt sie.

## Selbst entschieden
- Selbsterklärend geprüft: eine Zeile im Grussband, keine neue Kachel, nichts wird überladen, Heute ist ohne angefangene Folge unverändert.
- Die Zeile steht im Grussband und nicht bei «Weiter, wo du warst»: Dort steht bei vollem Heute alles erst nach rund 1900 px (Handy). Neben der Zeile «Heute hören» (neue Vorschläge) bleibt sie bestehen, die beiden haben verschiedene Aufgaben.
- Sender und Klänge zeigen keine Zeile (keine Stelle zum Weitermachen).
- Tests: `hoeren-weiterhoeren.spec.js` und `hoeren-player.spec.js` angepasst (die Leiste steht dort nicht mehr auf Heute, sondern auf Woche).
- Fertig-Regel: kein neuer Eintrag in `features.js` (gehört zur Funktion «Hören»), Sprungstelle ist Heute selbst, Leerzustand = keine Zeile.

## Entscheide
- `docs/decisions/hoeren-weiterhoeren-heute.md`.

## Stand im Plan
- Keine Änderung an `roadmap.md` / `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. In Hören eine Folge anfangen und anhalten, dann Heute öffnen: Die Zeile steht da, der Knopf macht weiter.
2. «Heute nicht mehr»: Die Zeile ist weg.
