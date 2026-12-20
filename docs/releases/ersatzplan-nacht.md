# Ersatzplan, wenn kein Hotel in Reichweite ist

PR · 20.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» (Thread «Etappen, Übernachtung und Karte bündeln»)

## Was ist neu
- Im Rennmodus gibt es in der Karte «Hotels für heute Nacht» einen zugeklappten Kasten «Ersatzplan, wenn kein Bett da ist»; er öffnet sich von selbst, wenn die Karte «kein Hotel» meldet.
- Stufe 1, weiter suchen: die Schlafplätze bis 60 km um dein Abendziel, auch Gasthöfe, Hostels und Camping (mit Anruf-Knopf), und eine Live-Suche im Umkreis von 30 km um deine Position.
- Stufe 2, Zug: der nächste Bahnhof an der Strecke und die nächste Abfahrt nach Hause.
- Stufe 3, letzte Lösung: zwei Links, die im Browser eine Bettensuche für heute Nacht öffnen (Booking.com und Google Maps), mit dem Hinweis, die Rennregeln zu prüfen.
- Die Karte zeigt sich nach Mitternacht (bis 05:00) von selbst, nicht erst ab 12:00.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/ersatzplan-nacht.md`.
- Selbstprüfung (Block 1): erklärt sich selbst (Stufen 1 bis 3 mit Satz); nichts überladen (zugeklappt, öffnet sich nur, wenn man es braucht); nichts schlechter (die bestehende Karte und der Satz zum Anrufen bleiben).
- Fertig-Regel: (1) Seite: Teil des Rennmodus, kein eigener Eintrag; (2) Absprung: in der Karte selbst; (3) Wissen: keine neue Seite; (4) leerer Zustand: jede Stufe sagt, was fehlt; (5) nächster Schritt: Anrufen, Zug oder Link; (6) App-Stand: neue Zeile.

## Entscheide (eigene Datei `docs/decisions/ersatzplan-nacht.md`)
- 20.12.2026: Noah «1a 2a 3a 4b 5b».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Rennen mit geladenen Orten öffnen, Rennmodus, Karte «Hotels für heute Nacht» (nach Mitternacht von selbst, sonst «Jetzt zeigen»).
2. Den Kasten «Ersatzplan» öffnen: Stufe 1 zeigt Orte und eine Live-Suche, Stufe 2 den nächsten Bahnhof und «Nächster Zug nach Hause» (braucht den Heimatort unter «Ich»), Stufe 3 zwei Links.
3. Die Links antippen: Booking.com bzw. Google Maps öffnet sich im Browser mit deiner Position.
