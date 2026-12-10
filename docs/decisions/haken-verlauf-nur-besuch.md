# Haken-Verlauf öffnet sich nur für diesen Besuch

- 10.12.2026, Fund F-16 des impeccable-Tests (Koordinator): Der Link aus der Meldung nach dem Abhaken (`#/auswerten/woche?teil=verlauf`) öffnete «Mehr dazu» und «Haken-Verlauf» dauerhaft und machte Wochenblick am Handy viermal so lang.
- Entscheid: Ein Link, der Karten öffnet, merkt sich das nicht. Beim Verlassen der Seite kommen die Karten in den alten Zustand zurück (`openCardsForVisit` in `CardFold.svelte`).
