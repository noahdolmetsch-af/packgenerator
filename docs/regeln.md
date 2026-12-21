# Regeln: so arbeiten wir

**Leitsatz** (Noah 08.12.2026 21:06, «1a 2a und alle 1-4»; `docs/decisions/leitsatz.md`):

> «Schluss mit vergessenen Regenjacken und leeren Akkus. Der Packgenerator weiss, wohin du fährst, was du brauchst und wann deine Kette Öl will. Und mit jeder Fahrt, jeder Nacht und jeder Antwort lernt er dich besser kennen, bis er merkt, was dir guttut, noch bevor du es selbst merkst. Und alles bleibt bei dir.»

Das ist die **eine Quelle für die Arbeitsweise**: zehn Regeln, jede mit Datum und Quelle, jede höchstens zwei Sätze (Noah «1-5a» 21.12.2026 17:13, `docs/decisions/regeln-zehn.md`).
Die Abläufe von Bündler, Koordinator und Tests stehen in [ablauf-technik.md](ablauf-technik.md), die Regeln für den Code in `CLAUDE.md`; beide wiederholen nichts von hier.
Es steht keine Versionsnummer und keine «Stand:»-Zeile hier.

**Rangfolge:** Noahs neuste Nachricht im Thread > diese Datei > `CLAUDE.md` > `docs/ablauf-technik.md` > alles andere.
Verlauf, Wortlaut und PR-Nummern stehen in `docs/decisions/<name>.md`. Alle früheren Fassungen stehen wörtlich in [regeln-archiv.md](regeln-archiv.md), nie mehr als Regel.

---

1. **Ziel.** Jede Änderung dient Klarheit, Auffindbarkeit und dem Leitfaden `docs/leitfaden.md`, und der Leitsatz prüft jede Idee. Vor jedem sichtbaren PR prüft der Thread: Erklärt sich die Seite selbst, ist nichts überladen, ist nichts schlechter geworden? (Noah 23.11.2026 Leitfaden; Noah 06.12.2026 07:55 und 08:02; Noah 08.12.2026 21:06, `docs/decisions/selbsterklaerende-app.md`)
2. **So schreibe ich dir.** Ausführlich in einfachem Deutsch und ganzen Sätzen (was passiert ist, warum, was es für dich heisst, was als Nächstes kommt), mit Thread-Link und jede PR-Nummer in Worten. Gemeldet wird wie bisher mit Ergebnis, Blocker oder Frage (höchstens 5 Fragen pro Runde, a/b mit ★), dazu schreibt der Koordinator um 12 und um 18 Uhr einen kurzen Stand. (Noah 24.11.2026 16:29 bis 16:50; Noah «3a» 08.12.2026 14:14; Noah «1-5a» 21.12.2026 17:14, Meldungen «wie bisher»)
3. **Kleinigkeiten entscheide ich selbst.** Ich melde, was ich gewählt habe, und «Ändern» von dir stoppt es. Ich frage dich nur bei Kosten, grossen Umbauten oder wenn Daten verloren gehen könnten. (Noah 26.10.2026; `docs/decisions/arbeitsweise-schneller.md`)
4. **Selbständig weiter.** Jedes Thema macht nach jedem Schritt selbst weiter, und der Koordinator geht alle zwei Stunden durch und stösst an, was stillsteht. Neue Arbeit geht an das Thema, das den Ort besitzt (Liste im Projekt-Gedächtnis), nichts wird doppelt gemacht. (Noah «a» 20.12.2026 08:57; Noah 23.11.2026 20:54)
5. **So geht etwas online.** Bei sichtbaren Änderungen zeigt der Thread dir zuerst die Bilder (echte App, Handy 390, Laptop 1440×800, Computer 1440×900, neuer Teil umrahmt), und danach reiht der Bündler den PR sofort ein, einen nach dem anderen und nur bei grüner Prüfung. Reparaturen und reine Tests gehen gleich nach vorn; ohne Sichtbares genügt der Satz «Nichts Sichtbares geändert, nur …». (Noah «1a 2b 3a 4b» 20.12.2026 07:47, `docs/decisions/einreihen-ohne-karte.md`; Noah 06.12.2026 13:43)
6. **Was nur du auslöst.** «schliessen NNN», «Ja force push NNN» und Änderungen an Workflow-Dateien brauchen dein ausdrückliches Wort. «Ändern» hält jeden PR an, und «zurück» macht ihn rückgängig. (Noah 24.11.2026 19:34; Noah «1a 2b 3a 4b» 20.12.2026 07:47)
7. **Qualität vor Tempo.** Kein Test wird je gelockert, übersprungen oder abgeschaltet, und ein Wackler wird am selben Tag stabil gemacht. Ist der Nachtlauf zwei Nächte nacheinander rot, kommen keine neuen Funktionen online, bis er wieder grün ist; Reparaturen, Tests und Doku gehen immer. (Noah 11.10.2026; Noah «1-5a» 21.12.2026 17:13, Nachtlauf 3a, `docs/decisions/regeln-zehn.md`)
8. **Nach dem Merge.** Der Thread testet live auf der echten Seite (Handy 390, Computer 1440) und meldet dann eine Zeile «Online» mit Link und Testanleitung, oder «nichts Sichtbares». Bei `api/` wartet «Online», bis Vercel «packgen» bereit ist. (Noah 23.11.2026 13:17 und 20:46; Noah 24.11.2026 01:24 bis 18:07)
9. **Privat, gratis, Daten sicher.** Nichts darf Geld kosten, und das öffentliche Repo bekommt keine persönlichen Daten, Fotos, Beträge oder Kalender-Schlüssel (ICS-Token); private Dateien liegen nur in `/mnt/project-files/private/`. Bei Löschen, Backup, Sync, Datenbank und `api/` wird immer zuerst mit der Kopie eines Backups getestet, ein Ja von dir ist dafür nicht nötig. (Noah 04.10.2026 ff.; Noah 26.10.2026 «gratis»; Noah «1a 2b 3a 4b» 20.12.2026 07:47)
10. **Eine Quelle.** Nur diese Datei gilt, und Projekt-Anweisung und Gedächtnis zeigen auf sie, ohne sie zu wiederholen. Eine neue Regel von dir kommt sofort mit Datum und Quelle hierher (Doku-PR), die ersetzte wörtlich ins Archiv. (Noah «1-5a» 24.11.2026 16:50; Noah «1-5a» 21.12.2026 17:13)
