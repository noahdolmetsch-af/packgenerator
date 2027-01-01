# Fenster der Woche

PR folgt · 01.01.2027 · Auftrag: Noah «1-5a» (Thread «Fenster der Woche auf Heute bauen», Idee C aus «Neue Ideen für die App gemeinsam entwickeln»)

## Was ist neu
- **Fenster der Woche** auf Heute: unter den ersten Karten des Tages (nach den Favoriten) eine zugeklappte Zeile, die Noah selbst öffnet. Sie nennt den besten Tag der nächsten sieben für eine längere Fahrt und zeigt vier Zeilen: Wetter, Du, Woche, Runde. «Tour und Packliste anlegen» macht die Tour an diesem Tag und öffnet die Packliste (Rückgängig löscht sie), «Anderer Tag» zeigt den nächsten passenden Tag, «Nicht diese Woche» legt die Zeile bis Montag weg.
- Passt kein Tag, steht nur eine ruhige Zeile mit dem Nächstbesten. **Keine Mitteilung.**
- «Runde für mich» kann jetzt eine Tour für einen anderen Tag als heute anlegen (`planRound` mit `day` und `hours`, auch ohne Strecke).

## Was fällt weg oder rutscht tiefer
- Die kleine Karte «Bester Tag zum Fahren» (unter der Wetterkarte auf Heute) bleibt weg, solange das Fenster der Woche einen Tag nennt: Heute nennt nie zwei verschiedene beste Tage (Jede Sache nur einmal). Ohne Wohnort oder Velo, ohne gutes Fenster und mit «Nicht diese Woche» steht sie wie bisher.

## Selbst entschieden
- Selbsterklärend geprüft: eine Zeile, zugeklappt, unter den ersten Karten des Tages, nie über dem Inhalt (Content first); ohne Wohnort, ohne Velo oder ohne Wetter steht nichts da. Heute ist sonst unverändert.
- Kein neues Fenster: die Karte klappt auf der Seite auf (kein neuer Wächter für Fenster nötig).
- «Nicht diese Woche» merkt sich nur das Gerät (`pg.fensterSkip`), keine neue Einstellung im Backup.
- Fertig-Regel: Eintrag `f.fensterwoche` (featreg), Absprung ist Heute selbst, Leerzustand = ruhige Zeile oder nichts, nächster Schritt = Packliste, Zeile in `docs/app-stand.md`; «Gut zu wissen» entfällt (Heute hat keine Karte «Was du hier tun kannst»).

## Entscheide
- `docs/decisions/fenster-der-woche.md`.

## Stand im Plan
- Keine Änderung an `roadmap.md` / `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen (mit Wohnort und Velo): Die Zeile «Fenster der Woche» steht unter den ersten Karten des Tages.
2. Aufklappen: Wetter, Du, Woche und Runde; «Tour und Packliste anlegen» legt eine Tour an diesem Tag an und öffnet die Packliste.
3. «Anderer Tag» und «Nicht diese Woche» probieren.
