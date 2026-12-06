# Neue Tour: Welcher Berg? (Skitouren)

PR · 06.12.2026 · Auftrag: Noah «1-5a» auf den Entwurf (Thread «Skitouren-Vorschläge inspirierend ausbauen»)

## Was ist neu
- In «Neue Tour» steht bei der Sportart Skitour unter «Sportart» der Block «Welcher Berg?» (derselbe Block wie bei den Velo-Sportarten, `RouteBlock.svelte`). Zuerst kommen deine Wunschtouren mit dem Etikett «Wunschtour», dann die Vorschläge, die zu dir passen (Route des Tages, die Gruppen der Skiseite, dann der Rest nach deinem Filter).
- Jede Zeile nennt den Aufstieg, den SAC-Grad, die Zeit «bei deinem Tempo» (ab zwei erfassten Skitouren, sonst «nach SAC-Führer») und den Gipfel, dazu kurze Gründe als Tatsachen: Anfahrt, neu für dich, wie deine übliche Tour, Hütte, Start am Pass oder an der Bahn.
- «Diese Route nehmen» füllt Gipfel als Name, Tage (eine Hütte = 2) und die Route ins Fenster; das Datum bleibt. «Tour erstellen» legt die Tour mit der Route und den Ski-Feldern an (Gipfel, Aufstieg, Höhen), genau wie «Als Skitour planen» auf der Vorschlagsseite. Danach ist der Block eine Zeile mit «Anderen Berg wählen».
- Unter der gewählten Zeile stehen die Zahlen des Wettermodells für den Tag der Tour (Neuschnee, Nullgradgrenze, Schneehöhe im Modell, Wind), nie als Wertung, dazu die Links «Lawinenbulletin selbst lesen» und «Route beim SAC». Das Modell reicht nur für heute und die nächsten zwei Tage; für spätere Tage steht das in einer Zeile.
- «Vorschlag in einer Minute» nimmt bei Skitour ohne Wahl die erste Route des Blocks.
- «weitere zeigen» öffnet bis zu 20 Zeilen; «Alle Vorschläge mit Karte und Filtern ›» führt auf die Skiseite.
- Neu: `src/lib/skivorschlaege/SkiRouten.svelte` (Anzeige), `neuetour.js` (reine Regeln), Einbindung in `TripDialog.svelte`.

## Was fällt weg oder rutscht tiefer
- nichts. «Ohne Berg» geht wie bisher einfach unten weiter.

## Selbst entschieden
- Nach der Wahl bleibt das Startdatum, wie es im Fenster steht (anders als bei den Velo-Routen, die den besten Wetter-Tag nehmen): das Modell reicht nur drei Tage und Skitouren hängen am Lawinenbulletin, das du selbst liest.
- Wechselst du die Sportart zwischen Skitour und Velo, wird die gewählte Route verworfen, damit nie ein Berg in einer Velotour landet.
- Wunschtouren, die du über «Nicht für mich» ausgeblendet hast, erscheinen nicht.
- Es gibt keinen Reiter «Meine Routen» und kein «Neue Route» (komoot usw.): Skitouren haben ihre Quelle in den SAC-Routen; eigene GPX bleiben im Fenster «Route finden» der Velo-Touren.
- Selbst-erklärend geprüft: eine Hauptsache (der Berg), nichts Neues über dem Inhalt der Seite, die Hilfe bleibt die geschlossene Zeile; nichts ist schlechter, wer keinen Berg wählen will, macht unten weiter.

## Entscheide (eigene Datei `docs/decisions/neue-tour-skitour.md`)
- 05.12.2026: Noahs «1-5a» auf den Entwurf.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neu › Tour planen › Skitour: unter «Sportart» steht «Welcher Berg?» mit drei Zeilen, Wunschtouren zuerst.
2. «Diese Route nehmen»: Name = Gipfel, der Block ist eine Zeile mit «Anderen Berg wählen», darunter stehen die Zahlen des Tages (oder der Hinweis, dass das Modell den Tag nicht kennt).
3. «Tour erstellen»: die Tour hat die Route und öffnet sich mit dem Gipfel in «Skitour planen».
