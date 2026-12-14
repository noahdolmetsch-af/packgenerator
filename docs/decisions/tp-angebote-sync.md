# TrainingPeaks-Angebote auf jedem Gerät

Zu `docs/decisions/trainingpeaks-auswahl.md` (Noah «ja» 14.12.2026 auf die Frage, ob die Angebote auch auf dem Samsung erscheinen sollen). Die Auswahl (`offers`, `declined`, `taken`) liegt synchronisiert in `trainingpeaks.auswahl`; der Kalenderlink bleibt im Geräte-Eintrag `trainingpeaks` (`DEVICE_SETTINGS`) und wird nie kopiert. Code: `readChoice`, `putChoice`, `clearChoice` in `src/lib/trainingpeaks.js`.
