# Neue Bestwerte bei Ruhepuls und HFV

13.12.2026 · Noah (Thread «Neue Bestwerte bei Ruhepuls und HFV melden»)

- **Auftrag:** Der tiefste Ruhepuls seit Langem (und die höchste HFV) soll die App von selbst erkennen und aufs Handy melden. Noah «A-E alle»: Satz mit «Davor», Wochenschnitt, Liste «Meine Bestwerte», Bestwerte von Fahrten, Sonntags-Zusammenfassung.
- **«server freigabe» (schriftlich):** Der Server darf bei Fitbit auch den Ruhepuls abfragen (`api/`), ohne Werte zu speichern; getestet mit der Kopie eines Backups.
- **Entschieden von mir (★ der fünf Fragen, nicht ausdrücklich beantwortet):** Bestwert = seit mindestens 60 Tagen nicht übertroffen (Stufen 60, 90, 180, 365, Rekord); Ruhepuls und HFV; höchstens eine Mitteilung pro Tag ab 07:30; Schalter von Anfang an an; Satz in «Was auffällt» und als Hinweis auf Heute.
- **Regel:** Der Bestwert wird an einer Stelle gerechnet (`src/lib/auswerten/bestwert.js`) und an einer Stelle formuliert (`bestwert-text.js`); Heute, Form und Erholung und der Server lesen sie, rechnen nie neu. Es gibt höchstens eine Morgen-Mitteilung (HFV-Hinweis und Bestwert sind eine).
