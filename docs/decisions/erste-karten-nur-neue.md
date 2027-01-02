# Ruhige Karten nur für Menschen mit bekanntem ersten Start

01.01.2027 · Reparatur, Auftrag: Koordinator (main rot bei `tests/e2e/frage-des-moments.spec.js`, «evening: mood first, saved with one tap», Handy)

- Die Karten «Soll ich dich am Vorabend erinnern?» und «Hol deine Fahrten herein» standen auch bei Menschen ohne Eintrag `firstStart` (eine App von vorher, ein Backup, ein Test mit Daten). Am Handy schob die Karte «Heute abhaken» auf 650 px, der Test verlangt höchstens 506 px.
- Jetzt stehen alle ruhigen Karten nur, wenn die App den ersten Start kennt (wie das Backup schon bisher). Der Test bleibt unverändert.
