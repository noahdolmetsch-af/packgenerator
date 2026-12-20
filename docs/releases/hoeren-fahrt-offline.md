# Hören: «Für die Fahrt» und «Offline hören»

20.12.2026 · Auftrag: Noah «1a danach b 2a 3a 4a 5a» (Thread «Hören mit mehr kostenlosen Inhalten ausbauen»), hier 1a und 2a

## Was ist neu
- **Für die Fahrt:** In der Karte «Bereit für heute?» (Unterwegs und Packen, hinter «Mehr») steht unter dem Hör-Tipp eine Liste, die die Fahrzeit der Tour füllt: zuerst deine gemerkten Folgen, dann die nächsten Kapitel des Hörbuchs, in dem du bist, dann passende Folgen zum Thema der Tourart. Ein Balken zeigt, wie viel der Fahrzeit gefüllt ist. «Alle abspielen» spielt die Liste nacheinander im Player von Hören.
- **Aufs Handy laden:** für die ganze Liste «Für die Fahrt» oder im ⋯ einer Folge. Die Datei liegt danach im Speicher des Browsers und spielt ohne Internet, auch beim Springen. Ein Server, der das Speichern nicht erlaubt, wird genannt; die Folge spielt dann mit Internet.
- **Auf dem Handy:** zuoberst im Reiter Podcasts, nur wenn etwas da ist: abspielen, ⋯ › Löschen mit Rückgängig, wie viel Platz es braucht, «Gehörtes bleibt» 1, 7, 30 Tage oder bis ich es entferne, «Gehörtes entfernen».
- Gehörtes verschwindet nach 7 Tagen von selbst vom Handy (beim Öffnen von Hören).

## Was fällt weg oder rutscht tiefer
- nichts. In der Karte «Bereit für heute?» steht unter dem Hör-Tipp neu der Teil «Für die Fahrt»; im Reiter Podcasts der Block «Auf dem Handy» nur, solange etwas geladen ist.

## Selbst entschieden
- Fahrzeit aus der Tour (dieselbe Rechnung wie Wetter und Verpflegung, `situation.js hoursOf`), sonst 2 Stunden. Eine Folge darf die Fahrzeit um höchstens 20 Minuten überschreiten; eine zu lange wird übersprungen, ein Kapitel nie (die Geschichte bliebe sonst lückenhaft).
- Gespeichert wird nur auf diesem Gerät (nicht im Backup, nicht im Abgleich): Klangdateien sind gross und sofort neu ladbar.
- Abspielen vom Handy über einen kleinen Teil des Service Workers mit derselben Adresse wie online. So bleibt der Player gleich, die Stelle und «Als Nächstes» funktionieren wie immer.
- Keine Speicher-Grenze in Zahlen, aber der Platz steht unter dem Block, und Gehörtes geht nach 7 Tagen.
- Selbsterklärend, nichts überladen, nichts schlechter: «Für die Fahrt» steht nur in der aufgeklappten Karte; «Auf dem Handy» erscheint nur, wenn etwas geladen ist; «Aufs Handy laden» steht im ⋯, nicht als neuer Knopf in jeder Zeile.

## Entscheide (eigene Datei `docs/decisions/hoeren-fahrt-offline.md`)
- 20.12.2026: «1a danach b 2a 3a 4a 5a». Hier: 1a (Für die Fahrt + Offline hören zuerst) und 2a (Gehörtes nach 7 Tagen weg, änderbar).

## Stand im Plan (roadmap.md / vorhaben.md)
- Hören: danach Video-Vorschläge von YouTube (b, 3a), eine Liste «Als Nächstes» (4a), Ruhe-Klänge und eigene Atemübung (5a).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Hören, bei einer Folge ⋯ › «Für später merken», dann ⋯ › «Aufs Handy laden»: die Zeile sagt «auf dem Handy», oben steht «Auf dem Handy».
2. Flugmodus einschalten, Hören neu öffnen und in «Auf dem Handy» «Abspielen»: die Folge spielt, auch nach einem Sprung.
3. Eine geplante Tour öffnen, Karte «Bereit für heute?» › «Mehr»: «Für die Fahrt» zeigt die Liste; «Alle abspielen» startet die erste.
