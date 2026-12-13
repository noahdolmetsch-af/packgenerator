# Einkehr je Tag bei Touren über mehrere Tage

PR · 12.12.2026 · Auftrag: Noah «1-5a» (Ausbau der Tourenvorschläge, Idee 3; vorher Noah «a» 07.12.2026); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Bei einer Tour über zwei oder drei Tage stehen die Orte für einen Halt unter «Tag 1 · km 0–37», «Tag 2 · km 37–85» … statt in einer langen Liste.
- Die Ankunft zählt ab dem Start des jeweiligen Tages (jeder Tag beginnt zur gleichen Uhrzeit wie der erste). Vorher zählte ein Ort am zweiten Tag die Fahrzeit der ganzen Strecke und stand am Abend des ersten Tages; die Öffnungszeit stimmte dann nicht.
- Das längste Stück ohne Halt wird je Tag gerechnet, nicht über die Nacht. Der Block «Zwei Arten, sie zu fahren» (kurz mit Umkehr) fehlt bei Mehrtagestouren, weil «hin und zurück zum Start» dort nichts bedeutet; das GPX mit den Orten bleibt.
- «Wo schlafen» zeigte schon die Schlafplätze am Ende jeder Etappe; das ist unverändert.

- Neu (Noah 13.12.2026 «A und B zusammen in 2311»): Hat ein Tag mehr als sechs Orte, hat er einen eigenen Knopf «Noch n von Tag d zeigen» (vorher gab es nur einen Knopf für alle Tage). Unter jedem Tag, und auch bei Tagestouren, gibt es «Weitere Orte neben der Tour (bis 1 km)». Der Knopf fragt erst auf Tipp die Kartendaten (eine Anfrage für die ganze Tour, 30 Tage gemerkt); die Orte stehen getrennt «Weiter weg von der Tour» mit dem Umweg in Minuten («Umweg etwa 7 Min. hin und zurück») und zählen nicht für die Lücken und das GPX.

## Was fällt weg oder rutscht tiefer
- Bei Mehrtagestouren fällt der Block mit der kurzen Variante weg (er galt nur für Tagestouren sinnvoll).

## Selbst entschieden
- Siehe `docs/decisions/einkehr-tage.md`. Keine neue Anfrage und keine neuen Daten: dieselben Orte, nur nach Tag geordnet.
- Selbsterklärend: dieselbe Liste, mit Tages-Überschriften und einer Zeile, dass jeder Tag zur gleichen Zeit beginnt.

## Entscheide (eigene Datei `docs/decisions/einkehr-tage.md`)
- 07.12.2026 Noah «a» (Einkehr je Tag bei Mehrtages-Touren), 12.12.2026 «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen, eine Tour über zwei oder drei Tage öffnen und zu «Eine Einkehr unterwegs» scrollen: Überschriften «Tag 1 · km …», «Tag 2 · km …».
2. Ein Ort am zweiten Tag nennt eine Zeit ab dem Start dieses Tages (nicht viele Stunden).
3. Eine Tagestour sieht aus wie vorher.
