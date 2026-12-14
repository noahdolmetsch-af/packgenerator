# Runde für mich: Entscheide

Noah, 14.12.2026, Thread «Drei 100-km-Gravelrunden ab Zollikon planen». Auf den Plan (Claude Doc «Runden selbst bauen») antwortete er: **«einverstanden. 1 alles jetzt 2a 3a 4b 5a»**.

- **1 alles jetzt:** Alle Pakete werden jetzt gebaut, nicht erst nach dem 21.12. Das geht vor «keine neuen Funktionen bis 17.12.» (Noahs neuste Nachricht schlägt die ältere).
- **2a Ort:** zweiter Weg im Fenster «Überraschungsrunde» (Neu-Menü) plus Chip «Rund ab Zuhause» unter Tourenvorschläge.
- **3a Start:** immer der Wohnort aus den Einstellungen, dazu «Von hier» (einmal den Standort fragen).
- **4b Waldanteil:** wird von selbst gezählt (nicht erst auf Tipp), als «ungefähr» beschriftet, 60 Tage auf dem Gerät gemerkt.
- **5a Vorschläge:** drei deutlich verschiedene Runden (höchstens die Hälfte der 200-m-Felder gemeinsam).

## Technische Entscheide (selbst, mit Grund)
- **Router:** brouter.de, Profil `gravel`, kurze Etappen (höchstens vier Punkte pro Frage), 2,5 s und 6 s Pause bei «beschäftigt», nie im Hintergrund. Der Antworttext «killed by thread-priority-watchdog» heisst jetzt überall «beschäftigt» (`askBRouter`), auch im Live-Umweg. Andere BRouter-Server sperren fremde Seiten (CORS); ein Umweg über `api/` wurde verworfen (Last auf fremden Servern, Vercel-Grenzen).
- **Reserve:** Valhalla mit «Mountain» statt «Cross» (21 % statt 16 % Feldweg beim Test vom 14.12.). Antwortet auch das nicht, kommen Runden aus eigenen Touren, die zu Hause starten.
- **Waldanteil:** Overpass in Stücken von etwa 15 km (ein grosser Auftrag lief in die Zeitgrenze); «Wald und Waldrand», weil rund um Zürich echte 35 bis 40 % herauskommen, «fast nur Wald» geht nur auf Teilstücken.
- **Länge am Anfang 60 km** (Noah fragte nach 100; die Auswahl geht bis 120). Keine Gipfel als Ziele: die Schleifen sind geometrisch (Blatt und Dreieck) und die Länge wird aus den Antworten gelernt.
- **Datenschutz:** Zuhause und die Punkte der Runde gehen an brouter.de (Hinweis steht im Fenster), die Strecke an Overpass, der Start an Open-Meteo. Nichts davon wird gespeichert ausser den Zahlen auf dem Gerät (`runde.wald.*`, `einkehr.runde-*`, die letzten 9 Runden).
