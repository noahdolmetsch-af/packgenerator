# Update-Fenster: nach einem Update geht ein Fenster von selbst auf

PR (offen) · 30.11.2026 · Auftrag: Noah «1b 2b 3a 4a 5a» (Thread «Alle Releases mit Testanleitung auflisten»)

Nach einem Update geht auf **jeder Seite** ein Fenster von selbst auf, bei jeder neuen Version. Es zeigt die drei neuesten Neuheiten, je mit ihrer PR-Nummer, dem ersten Testschritt, «Zeig mir», «Klappt» und «Klappt nicht». Die Karte auf Heute fällt weg.

## Was ist neu
- **Fenster «Neu seit deinem letzten Besuch»** (`src/lib/know/NeuFenster.svelte`, `NeuFensterWindow.svelte`, Regeln in `neufenster.js`): öffnet 2,5 Sekunden nach dem Start, wenn die Person nichts anderes tut (kein anderes Fenster, keine Tour, kein Feld mit Cursor, keine Aufnahme, Seite sichtbar); sonst fragt es alle 15 Sekunden noch einmal. Es lädt die App nie neu.
- **«Fertig»** (Hauptknopf im Fuss) schliesst es für diese Version. **«Später»**, ✕, Escape und Zurück holen es nach einer Stunde beim nächsten Öffnen zurück (Regel 19 der Fenster zum Einchecken).
- «+N weitere» und «Alle Neuheiten mit Testanleitung» führen auf Ich › Was ist neu (Titel und Zeile «Alle»).
- Der Schalter «Meldung nach Updates zeigen» unter Ich › Was ist neu bleibt (Standard an) und bringt das Fenster nach «Fertig» zurück; der Text sagt jetzt «Fenster».
- `CheckWindow.svelte`: «Heute nicht» steht nur, wenn ein Fenster es verlangt.
- Neues Wort: **Update-Fenster** (`docs/namen.md`).

## Was fällt weg oder rutscht tiefer
- Die Karte «Neu seit deinem letzten Besuch» unter den Chips auf Heute (`NewsBanner.svelte`, `NeuBanner.svelte`) fällt weg; der Inhalt von Heute rutscht auf dem Handy um ihre Höhe nach oben.
- Die Erkennung des Updates (`noteUpdate`) läuft jetzt beim App-Start auf jeder Seite; Heute macht sie weiter als zweites Netz.
- «Zeig mir» auf der Karte gibt es im Fenster weiter.

## Selbst entschieden
- «Später» = eine Stunde, wie bei den Fenstern zum Einchecken (Regel 19), statt eines eigenen Werts.
- Das Fenster zeigt nach 7 Tagen nichts mehr (wie die Karte); der Schalter lässt es nicht über die 7 Tage hinaus leben.
- Browser-Tests, die ein Update vortäuschen, laden danach neu: das Fenster prüft nur beim Start der App, nie mitten in einer Sitzung.

## Entscheide (eigene Datei `docs/decisions/update-fenster.md`)
- 30.11.2026: Noah «1b 2b 3a 4a 5a» zu Wann, Inhalt, Schliessen, Karte und Schalter.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Alle Releases in der App»: Update-Fenster gebaut. Offen: Kommentar pro Neuheit, Link-Wächter.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nach dem nächsten Update die App auf einer beliebigen Seite öffnen: nach ein paar Sekunden geht das Fenster «Neu seit deinem letzten Besuch» mit drei Neuheiten auf.
2. «Klappt» bei einer tippen: Antwort bleibt, im Logbuch steht ein Eintrag.
3. «Später» tippen und die App nach einer Stunde öffnen: das Fenster kommt wieder.
4. «Fertig» tippen: es bleibt weg; unter Ich › Was ist neu den Schalter aus- und einschalten und neu öffnen: es kommt zurück.
