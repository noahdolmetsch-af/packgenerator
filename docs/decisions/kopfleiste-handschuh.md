# Kopfleiste im Handschuh-Modus

20.12.2026 · Auftrag: Koordinator nach dem Sonntags-Abgleich (Thread «Gesamtklicktest mit meinen Daten»), Reparatur mit Vorrang.

- **Entscheid:** Im Handschuh-Modus wachsen die runden Knöpfe der Kopfleiste auf 48 px (`--tap-m`), nur so weit die Zeile reicht (unter 340 px Zeilenbreite 44 px). Stern («Favorit merken») und Info-Punkt behalten ihre feste Tippfläche von 44 px. Die allgemeine Regel des Handschuh-Modus (Knöpfe mindestens 56 px breit, mit Rand) gilt für sie nicht.
- **Regel dazu:** Ein neuer runder Knopf in der Kopfleiste oder ein Knopf, der neben einem Titel an den Rand gesetzt wird, hat eine feste Breite und wird im Wächter `tests/e2e/kopfleiste-breite.spec.js` mitgeprüft (der liest alle Adressen aus der App; nichts weiter zu tun, ausser die Seite wackelt: dann den Knopf in `src/lib/unterwegs/handschuh.css` ausnehmen).
- **Verworfen:** den Handschuh-Modus in der Kopfleiste ganz abschalten (er soll gerade dort grösser bleiben); die Knöpfe in zwei Reihen teilen (mehr Höhe, Content first).
