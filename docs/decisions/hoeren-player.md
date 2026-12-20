# Hören spielt in der App, Sendungen als Favoriten

19.12.2026 · Auftrag: Noah «Podcasts direkt in der app abspielen. Podcast Vorschläge als Favoriten markieren können» und «Der podcast player soll dabei super cool sein, viele funktionen haben und podcasts im hintergrund abspielen können» (Thread «Podcasts in der App abspielen und merken»)

- **Abspielen in der App** (löst «Abspielen in der App später» aus `docs/decisions/hoeren.md` ein): «Abspielen» bei jeder Folge; der Ton kommt direkt von der Sendung (die Adresse, die Apples Verzeichnis nennt), es läuft kein eigener Vermittler in `api/`. Die Folge öffnet sich weiter in der Podcast-App (⋯ «Podcast-App»); hat eine Folge keine Klangadresse, bleibt «Anhören» wie bisher.
- **Im Hintergrund**: ein Klang-Element für die ganze App, nicht an die Seite gebunden; es läuft beim Seitenwechsel, bei gesperrtem Bildschirm und mit der Medien-Steuerung des Handys weiter. Auf anderen Seiten zeigt eine kleine Leiste, was läuft (Pause, Weiter, Tipp öffnet Hören).
- **Funktionen**: Leiste zum Springen, 15 s zurück, 30 s vor, Tempo (0,8 bis 2×, gemerkt), Schlaf-Timer (5 bis 60 Minuten oder Ende der Folge, mit leisem Ausblenden), die Stelle pro Folge merken (nur auf dem Gerät, nicht im Backup), «Als Nächstes»: die nächste gemerkte Folge startet von selbst.
- **Zu Ende gehört = gehört**: Das Ende einer Folge setzt die Marke «Gehört» (wie von Hand, die Folge verschwindet aus den Vorschlägen und die App lernt daraus).
- **Favorit = die Sendung**, nicht die einzelne Folge (Folgen kann man schon «für später merken»): der Stern an jeder Folge macht die Sendung zum Favoriten (mit Rückgängig), der Block «Favoriten-Sendungen» zeigt deren neueste Folgen (höchstens zwei je Sendung). Die Favoriten stehen in der Einstellung `hoeren` (`favs`, im Backup), nicht in den globalen Favoriten der Sterne.
- **Meditations-Audio und Podcast spielen nie zusammen**: startet eines, tritt das andere zurück.
- **Privat**: Vor dem Abspielen geht nichts Neues ins Netz; beim Abspielen lädt das Gerät die Datei von der Sendung (deren Server sieht die Anfrage wie bei jeder Podcast-App). Der Hinweis dazu steht unten auf der Seite.
