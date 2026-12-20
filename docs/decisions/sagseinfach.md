# Sag’s einfach: ein Satz in der Suche wird zur Tour (Probe 2 von «Mutiger bedienen»)

19.12.2026 · Auftrag: Noah «1-5a» (Thread «User Experience mutiger und unkonventioneller machen», Entscheide in `docs/decisions/ux-mutiger.md`), angestossen 20.12.2026 («ja» auf die Frage des Koordinators, die nächste Probe zu bauen).

- **3a** «Sag’s einfach» steht im Suchfeld (nicht als eigener Knopf). Es baut auf den Satz-Regeln der Suche auf (`suche/say.js`, `suche/satztour.js`).
- **2a** Zuerst zum Ausprobieren: Schalter `sagseinfach` unter Ich › Darstellung › Zum Ausprobieren (an). Nach zwei Wochen entscheidet Noah, ob es bleibt.

Selbst entschieden:
- Die alten Regeln brauchten Länge UND Art («3 Tage Bikepacking …»). Neu reicht die Art und ein weiteres Zeichen (ein Tag, km, Nächte, ein eigenes Velo). «gravel» allein bleibt ein Suchwort, und das blosse Wort «Velo» («Velo morgen in den Service») gilt nicht als Tour.
- «Tour erstellen» speichert nichts sofort: Es öffnet «Neue Tour» ausgefüllt (wie «Hilf mir planen», `PLAN_KEY`), und gespeichert wird erst dort. So ist ein falsch verstandener Satz nie eine Tour in den Daten, und es braucht kein Rückgängig.
- Die km landen im Namen der Tour («Albis, 80 km»), weil «Neue Tour» kein Feld für km hat.
- Die Erinnerung am Vorabend legt «Sag’s einfach» nicht selbst an: Die Mitteilung «Der Abend davor» erinnert schon um 20 Uhr vor jeder geplanten Tour.
