# Darf das zu Hause bleiben? Drei Antworten nach 3 Touren ohne Gebrauch

19.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Unbenutztes Material nach Touren erkennen»); Teil 2 nach `docs/decisions/alles-gebraucht-frage.md`

- **3a:** Nach 3 beantworteten Touren in Folge ohne Gebrauch (diese Tour mitgezählt, die eine Zahl `NEVER_USED_MIN`) fragt der Rückblick bei **allen** Teilen, nicht mehr nur bei Teilen im «Standard». Nie gefragt: Werkzeug, Erste Hilfe (Baustein), was du am Körper trägst, Taschen, Velo-Teile, Essen. Eine Tour ohne Antwort wird übersprungen (Teil 1), eine Tour ohne das Wetter eines Wetter-Teils auch (wie bisher).
- **4a:** Drei Antworten, jede gilt sofort und hat «Rückgängig»:
  - «Bleibt zu Hause»: aus «Standard», Marke «Bleibt zu Hause» (wie das bisherige «Zu Hause lassen»).
  - zweite Antwort: Kleidung ohne Temperatur-Regel «Unter n °C» (n = eigener Wert «Kälte», Standard 10 °C; aus «Standard», die Schichten nehmen sie mit, wenn es kälter ist), ein anderes Teil im «Standard» «Nur über Nacht» (aus «Standard», in die Bausteine Biwak und Hotel/Hütte, eine davon kommt mit jeder Nacht). Ein Teil, das schon nur über einen Baustein mitkommt, hat keine zweite Antwort.
  - «Bleibt dabei»: nichts ändert sich; das Teil merkt sich den Tag (`keepAlong`, neues freiwilliges Feld am Teil). Erst die Touren danach zählen wieder, für die Frage und für «3× nicht gebraucht» auf der Packliste. So fragt die App nach 3 weiteren Touren ohne Gebrauch wieder.
- **5a:** Sind alle Teile beantwortet, heisst die Karte «Leichter geworden»; die letzte Zeile zählt, wie viele Teile mit welchem Gewicht jetzt zu Hause bleiben, und führt zur neuen Ansicht «Bleibt zu Hause» in Material (`#/gear?view=home`).
- **Selbst entschieden:** Das Wort ist «Bleibt zu Hause» wie überall in der App (`docs/namen.md`: ein Wort pro Ding), nicht «Bleibt daheim» wie auf den Skizzen; die Frage heisst darum «Darf das zu Hause bleiben?». Die Zeile zählt alle Teile mit der Marke, nicht «seit Oktober»: Die Marke hat kein Datum, ein erfundenes wäre falsch. Die alten Vorschläge «… zu Hause lassen» und «… nur unter n °C» unter «Was hat gefehlt?» erscheinen für gefragte Teile nicht ein zweites Mal.
