# TrainingPeaks jede Woche auswählen

Noah 13.12.2026 08:39: «trainings peaks wird aktuell in der app angezeigt. ich möchte dies aber besser woche für woche machen, also jede woche werde ich aktiv gefragt, welche trainings … berücksichtigt werden sollen». Antwort 08:48 «1-5a» auf fünf Fragen:

1. **a** TrainingPeaks ist ein Angebot; die App kreuzt vor, was passt (hart/lang/Velo-Anteil), mit Begründung.
2. **a** «Mein Mix» begrenzt den Velo-Anteil (Winter etwa 40 %, Kraft mindestens 15 %); die App warnt, sie entscheidet nie.
3. **a** Sonntag 18:00 Mitteilung (aus, bis eingeschaltet) und Karte auf Heute, bis die Woche geplant ist.
4. **a** «+/−» an Zielen gilt nur für diese Woche; «Immer so» macht es zum Standard.
5. **a** In zwei Teilen jetzt: Teil 1 TrainingPeaks als Angebot, Auswahl in «Woche planen», Fenster pro Einheit; Teil 2 «Mein Mix», Ziele diese Woche, Sonntags-Erinnerung.

Technik: Die Einheiten liegen als `offers` im Geräte-Eintrag `trainingpeaks` (`src/lib/trainingpeaks.js`), nicht im Plan; `takeOffers` schreibt die gewählten in den Plan, `declineOffers` merkt abgelehnte (`declined`). Die Vorauswahl ist reine Regelrechnung (`src/lib/training/tpauswahl.js`), keine KI, und gibt jeder Änderung einen Grund. Der alte Weg («alles gleich übernehmen») bleibt als Schalter `pick: false`.
