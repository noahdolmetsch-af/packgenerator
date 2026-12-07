# Navigation verbessern: fünf Ideen, Ich-Chips nach oben

07.12.2026 · Auftrag: Noah «1-5a» (Thread «Navigation der App verbessern»), Antwort auf fünf a/b-Fragen mit Bildern vom 06.12.2026

- **Alle fünf Ideen gewählt (a):** (1) in einer Tour zeigt die Seitenleiste die Tour und ihre fünf Schritte und «‹ Alle Touren», die Fusszeile sagt «Schritt n von 5»; (2) die Touren-Seitenleiste zeigt fünf Seiten und «Mehr (4)»; (3) die erste Seite von Auswerten heisst «Stand» statt «Heute»; (4) auf Ich stehen die Sprungchips «Daten · Einstellungen · Die App» direkt unter Titel und Suche; (5) ein kleiner Knopf «Abschnitte» erscheint erst beim Scrollen auf langen Seiten (Heute, Velos, Tour-Seite). Verteilt: 1 bis 3 an den Auswerten-Thread (er besitzt `nav.js` und die Seitenleiste), 4 und 5 an den Navigations-Thread.
- **Zu 4, gebaut in diesem PR:** Die Zeile «Auf dieser Seite» (`HintCard page="me"`) steht vor «Wartet auf dich» und der Strava-Karte statt dahinter. Am Laptop (1440×800) lag sie vorher unter der Bildkante. Es kommt nichts dazu und nichts fällt weg; alle Adressen und Sprünge bleiben.
- **Gründe der Wahl:** Klarheit (man findet die Einstellungen ohne Suchen) und Auffindbarkeit (Häufiges vorne). Verworfen (b): die Chips unten lassen.
