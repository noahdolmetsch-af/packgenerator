# Tempo nach Steigung (07.12.2026)

Quelle: Noah 07.12.2026 20:52 «ich würde gerne etwas komplizierteres in der App bauen … ziel: ich lerne dabei etwas neues»; «alle 4 je in einem neuen thread»; im Thread «1a 2 nein, ohne mitbauen» und «du erklärst was du machst».

- **Was gebaut wird:** Die Lücke im Höhenprofil aus GPX war nicht das Profil (das gibt es: Steigungsfarben, Anstiege, steilste Stücke, Fahrzeit), sondern dass das Tempo nur zwei Zahlen kennt. Neu: Tempo je Steigungsklasse aus den eigenen Fahrten, mit fairer Probe gegen die Regel.
- **Noah baut nicht mit** (Frage 2 «nein»): Claude baut allein und erklärt jeden Schritt in einfachem Deutsch im Thread.
- **Kein Austausch der Fahrzeit:** Die Fahrzeit der Touren bleibt bei der Regel (`paceOf`/`tourPace`); die Zeit nach Steigung steht nur in der Karte, bis Noah sie überall will.
- **Daten:** Neues, freiwilliges Feld `grades` an den Fahrten in der Einstellung `pace` (Kilometer und Sekunden je Klasse, etwa 100 Byte). Alte Fahrten ohne das Feld bleiben gültig, nichts wird gelöscht oder umgeschrieben; eine Fahrt bekommt es nur beim Hochladen oder mit «Steigungen zu deinen Fahrten ergänzen».
