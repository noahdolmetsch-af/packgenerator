# Tourvorschlag: Original, Passt zu mir, Einkehr

PR · 06.12.2026 · Auftrag: Noah (Thread «Mehr schwere MTB-Touren», Seite eines Tourvorschlags)

## Was ist neu
- «Original ansehen»: Knopf bei den Aktionen und Link in der Quellenzeile unter der Karte. Er öffnet in einem neuen Tab die Route bei der Quelle (SchweizMobil, mit Routen- und Etappennummer im Text; bei Touren aus OpenStreetMap die Relation).
- «Passt die Tour zu mir?»: ein Satz in einem Wort («deutlich weniger», «etwa so viel», «etwas mehr», «grosser Schritt») gegen deine längste Fahrt der letzten 90 Tage, dazu die gewöhnliche Fahrt, die Zeit in deinem Tempo gegen das Standardtempo und die Form von heute. Ohne Fahrten sagt die Karte, was fehlt.
- «Eine Einkehr unterwegs»: Hütten und Gaststätten entlang der Tour (SAC-Hütten aus der App, dazu Restaurants, Cafés, Bergrestaurants und Hütten von OpenStreetMap), je mit km, Abstand zur Route, Zeit bis dorthin in deinem Tempo, Öffnungszeiten (wie dort eingetragen), Telefon und Karte. Die längste Strecke ohne Einkehr steht oben; im Winter der Hinweis zum Anrufen; die Orte stehen als Quadrate auf der Karte.
- **Offen oder zu, wenn du kommst** (Noah 06.12. «richtige Restaurants mit Öffnungszeiten»): Du wählst Starttag und Uhrzeit (vorgeschlagen: der beste Wetterstart, sonst morgen 09:00). Die App liest die Öffnungszeiten von OpenStreetMap (`oeffnung.js`: Wochentage, mehrere Zeitspannen, Monate, «off», «24/7») und sagt pro Ort «Offen, wenn du kommst (gegen 11:35)» oder «Zu …, an dem Tag: 08:00-12:00». Was die App nicht lesen kann, bleibt «unbekannt» und wird nie geraten. Die längste Strecke ohne Einkehr und die kurze Variante zählen nur Orte, die offen oder unbekannt sind. Zu jedem Ort steht ein Link «Zeiten bei Google Maps» (nur ein Link, nichts wird vorher gesendet).
- «Zwei Arten, sie zu fahren»: die ganze Tour («lang») und eine kurze Variante, die bei der am weitesten entfernten Einkehr umkehrt, mit der sie noch höchstens 85 % der Tour lang ist, und auf demselben Weg zurückführt (wieder am Start, ohne Zug); ohne solche Einkehr gibt es nur die ganze Tour; beide als GPX mit den Einkehr-Orten als Wegpunkten.

## Was fällt weg oder rutscht tiefer
- nichts; «Warum dieser Vorschlag?» und «Wetter» rutschen eine Karte tiefer.

## Selbst entschieden
- Feiertage kennt die App nicht (`PH off` wird nicht gerechnet), darum steht bei «offen» immer «wie in OpenStreetMap eingetragen».
- Die Orte laden von selbst, wenn eine Tour offen ist (eine Anfrage, 30 Tage gemerkt), statt auf einen Tipp zu warten: die Linie ist öffentlich, es gehen keine eigenen Daten raus. Ohne Netz gibt es nur die SAC-Hütten der App und «Nochmals suchen».
- Die kurze Variante nimmt die am weitesten entfernte Einkehr, bei der Hin und Zurück höchstens 85 % der Tour sind (Einkehr ab 15 % der Tour, Tour ab 12 km); ein neues Routing gibt es nicht (es wäre nicht gratis).
- «Als Tour planen» bleibt bei der ganzen Tour; die kurze Variante gibt es als GPX.
- Startzeit «Heute 16:00» kurz vor Sonnenuntergang, «Anreise» mit Heimbahnhof ohne Heimort und die leere Technik-Zeile bleiben in diesem Paket unverändert (Fragen an Noah).

## Entscheide (eigene Datei `docs/decisions/vorschlag-einkehr.md`)
- 06.12.2026: Noahs Wahl aller drei Ideen plus Originalroute.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Träume › Tourenvorschläge, eine Tour öffnen: «Original ansehen» öffnet die Route der Quelle.
2. «Passt die Tour zu mir?» zeigt deine längste Fahrt und die Zeit in deinem Tempo.
3. «Eine Einkehr unterwegs» listet Orte; die kurze Variante als GPX speichern.
