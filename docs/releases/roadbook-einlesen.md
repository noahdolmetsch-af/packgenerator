# Roadbook eines Rennens einlesen

PR folgt · 29.12.2026 · Auftrag: Noah «a) Alles einlesen» (Thread «Rennen-Bereich mit impeccable testen», Beispiel La Gloria)

## Was ist neu
- Vorbereiten › Route und Stopps › «Roadbook»: PDF wählen oder Text einfügen. Die App findet Kontrollpunkte mit Zeitlimit, Läden, Lokale, Unterkünfte und Brunnen mit Öffnungszeiten und Warnstellen (Tragen, felsig, steil) mit ihrem Kilometer.
- Man sieht die Liste, setzt Häkchen und tippt «Übernehmen» (mit Rückgängig). «Roadbook-Einträge entfernen» nimmt alles wieder heraus.
- Die Zeitlimits gelten im Rennplan und im Rennmodus, die Öffnungszeiten sagt der nächste Laden bei der Ankunft.

## Was fällt weg oder rutscht tiefer
- nichts (das Ende eines Abschnitts wird durch einen Kontrollpunkt des Buchs ersetzt, wenn beide höchstens 3 km auseinanderliegen; Rückgängig stellt es wieder her).

## Selbst entschieden
- Teil der bestehenden Funktion «Route und Stopps» (Vorbereiten), kein eigener Funktionseintrag; ohne geladene Strecke erklärt ein Satz, warum der Knopf ruht.
- Kilometer des Buchs auf die Strecke umrechnen (nur unter 10 % Unterschied), mit Häkchen zum Ausschalten.
- Selbstprüfung: die Seite bleibt gleich aufgebaut, das Roadbook ist ein ruhiger Abschnitt unter «Stopps»; nichts wird oben eingefügt.

## Entscheide (eigene Datei `docs/decisions/roadbook-einlesen.md`)
- 29.12.2026: Roadbook ganz einlesen (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. La Gloria: Rennen › Vorbereiten, die drei GPX-Dateien laden, dann «Roadbook lesen» mit dem PDF: 4 Kontrollpunkte, Orte mit Zeiten, 3 Warnstellen, «Tirma» ohne km in der Liste.
