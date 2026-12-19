# Mutiger bedienen: sechs Ideen, Packen zuerst, alles zuerst zum Ausprobieren

19.12.2026 · Auftrag: Noah 20:42 Zürich «wie kann generell die user experience in der app verbessert werden. aktuell sind wir noch recht konventionell unterwegs» (Thread «User Experience mutiger und unkonventioneller machen»). Antwort auf die fünf Fragen: Noah «1-5a» (20:54).

Vorschlag (Skizzen in der echten App, erfundene Daten): sechs Ideen zur **Bedienung**, nicht zum Aussehen. 1 «Sag's einfach» (ein Satz legt Tour, Packliste und Erinnerung an), 2 Packen am Velo-Bild, 3 Wisch-Stapel, 4 das Heutebild trägt Bedeutung (Licht = Erholung, Himmel = Wetter, Punkt = Pflege), 5 die Woche als Geschichte am Sonntag, 6 «Immer so?» nach dreimal gleichem Tun. Beim Bau zeigte sich: Das Velo-Bild mit Taschen gibt es am Packtag schon (`PackBike.svelte`), und für die Tasche eines Teils fragt die App schon «Künftig in die …?» (`taschelernen.js`); Noah wurde das im Thread gesagt.

Entscheide (alle ★):
1. **a** Zuerst das Packen: Wisch-Stapel und Velo-Bild (Gewicht pro Tasche, vorne/hinten). Danach «Sag's einfach», Heutebild, Wochen-Geschichte und «Immer so?».
2. **a** Jede Idee kommt zuerst zum Ausprobieren, mit einem Schalter unter Ich › Darstellung › Zum Ausprobieren (an); nach zwei Wochen entscheidet Noah, ob sie bleibt.
3. **a** «Sag's einfach» kommt ins Suchfeld (nach dem Umbau der Suche), es findet und erledigt.
4. **a** Das Heutebild ersetzt die Zahlenzeile oben auf Heute (Zahlen beim Tippen).
5. **a** Wochen-Geschichte und «Immer so?» melden sich selbst: eine Zeile am Sonntag, höchstens eine Frage pro Tag.

Erster Schritt (dieser PR): «Als Stapel packen» und «Gewicht am Velo-Bild», beide an, beide ausschaltbar.
