# Knopf «Abschnitte» auf langen Seiten

PR folgt · 07.12.2026 · Auftrag: Noah «1-5a» (Thread «Navigation der App verbessern»), Idee 5

## Was ist neu
- Auf Heute, Velos und der Tour-Seite erscheint nach anderthalb Bildschirmen Scrollen ein kleiner Knopf «Abschnitte» unter der Kopfzeile rechts. Er öffnet ein Fenster mit den Teilen der Seite (Heute: Letzte Aktivität bis Deine Balance; Velos: Stand in Zahlen, Deine Velos, Pflege und Teile, Taschen, Mehr; Tour: Packliste, Strecke, Wetter und die weiteren Sprungmarken). Ein Tipp springt hin; «Nach oben» steht fest unten im Fenster.

## Was fällt weg oder rutscht tiefer
- Nichts. Beim Ankommen sieht man den Knopf nicht; er verdeckt beim Scrollen am rechten Rand etwas Text, wie «Nach oben» auch.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: Der Knopf heisst, was er tut, steht nur auf langen Seiten und erst nach dem Scrollen; die Chipzeile der Tour-Seite bleibt. Heute listet nur Teile, die heute auf der Seite stehen.
- Platz rechts unter der Kopfzeile statt unten, damit er weder die Leiste unten noch «Verbessern» trifft. Das Fenster folgt der Nie-abgeschnitten-Regel (Kopf und Fuss fest, nur die Mitte scrollt).
- Fertig-Regel: Seite und Absprung entfallen (kein neuer Ort; die Funktion steht auf den Seiten selbst), Inhalt: nur Zeile in `docs/app-stand.md`, leerer Zustand: der Knopf fehlt, wenn die Seite kurz ist oder weniger als zwei Teile hat.
- Der Befund «Tour-Seite hat keinen Sprung» aus der Ideenrunde stimmte nur zum Teil (die Chipzeile gibt es); der Knopf ergänzt sie nach dem Scrollen.

## Entscheide (eigene Datei `docs/decisions/abschnitte-knopf.md`)
- 07.12.2026: Noah «1-5a», Idee 5 gewählt.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und Auffindbarkeit (Block 1); keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Heute und scrolle: Nach anderthalb Bildschirmen erscheint «Abschnitte» rechts unter der Kopfzeile; ganz oben nicht.
2. Tippe darauf, wähle «Heute abhaken» oder «Meine Tour»: Die Seite springt dorthin.
3. Tippe nochmals und «Nach oben»: Die Seite steht wieder ganz oben, der Knopf ist weg.
4. Dasselbe auf Velos und in einer Tour.
