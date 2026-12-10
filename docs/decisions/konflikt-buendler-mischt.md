# Konflikte mischt der Bündler selbst ein

10.12.2026 · Quelle: Noah «3a» 10.12.2026 03:18 auf die Frage der Koordination «3. Konflikte: a) Der Bündler mischt main bei Konflikten selbst ein, statt auf den Thread zu warten, b) wie bisher» (Thread «Regeln und Anweisungen auf neuen Stand bringen» trägt die Regel ein). Anlass: Der Weg eines PR ist langsam, Konflikte warten auf den Besitzer-Thread.

## Was gilt

Hat ein PR einen Konflikt mit `main`, mischt der Bündler `main` selbst in den PR-Branch, statt auf den Thread zu warten, dem der PR gehört.

## Selbst entschieden

- Ich lese «einmischen» als Merge von `main` in den Branch, wie es `CLAUDE.md` bei einem echten Konflikt schon vorsieht; nie Rebase oder Force-Push (Force-Push braucht weiter Noahs «Ja force push NNN»).
- Zwei Zusätze von mir: Der Bündler sagt dem Thread danach in einem Satz, was er gemischt hat; ist der Konflikt nicht eindeutig lösbar (Streit um Inhalt statt reiner Verschiebung), geht er an den Thread zurück.
- Block 3 («Pushen erst mit Noahs angehängter Nachricht») bekommt die Ausnahme in der Klammer, sonst widersprächen sich die beiden Zeilen; der alte Wortlaut steht im Archiv («Ergänzt am 10.12.2026»).
- Die Fragen 1 (Bündeln pro Ort) und 2 (kürzere Prüfung) hat Noah noch nicht beantwortet; sie stehen hier nicht drin. Die kürzere Prüfung für kleine PRs gilt seit 07.12. schon (Block 7).
- Technik laut Bündler (10.12.): Er benutzt dafür «Branch aktualisieren» von GitHub (`update-branch`); das mischt nur, wenn es keinen echten Textkonflikt gibt. Bei einem echten Konflikt antwortet GitHub mit 409, dann geht der PR an den Thread zurück.
