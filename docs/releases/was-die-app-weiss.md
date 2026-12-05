# Was die App über dich weiss

05.12.2026 · Auftrag: Noah «1-5a» auf die Datenanalyse (Datenfluss, 03.12.2026), Schritt 3; Thread «Wie geht's + Datenanalyse»; Ziele «der App vertrauen» und «was mir gut tut».

## Was ist neu
- Neue Seite Ich › Was die App weiss (`#/me/weiss`, auch Auswerten › Verlauf): kurze Zeilen in drei Gruppen. «Dein üblicher Bereich» (HRV, Ruhepuls, Schlaf der letzten 12 Monate, dieselbe Rechnung wie «Normal» in Auswerten), «Was zu deinen besseren Tagen passt» (die stärksten Hebel aus Zusammenhänge, mit den Minuten draussen) und «Was «Für heute» gelernt hat» (Einstellung vorsichtig/mutig und die Notizen «Passt nicht» der letzten Woche).
- Jede Zeile sagt, woher sie kommt (Anzahl Tage, welche Quelle), und hat «Stimmt» und «Stimmt nicht» (zentrale Rückmeldung). «Stimmt nicht» nimmt die Zeile heraus: sie steht unten in «Du hast gesagt, das stimmt nicht» mit «Zurücknehmen»; ausserdem 8 Sekunden Rückgängig.
- Die Antworten liegen nur auf dem Gerät (`meta`-Tabelle, `src/lib/weiss/rueckmeldung.js`), nicht im Backup und nicht im Sync.
- Absprung: «Passt hier» auf Zusammenhänge und auf der Seite selbst.

## Was fällt weg oder rutscht tiefer
- nichts. Es ist eine neue Seite; die Zeilen werden berechnet, nirgends sonst entfernt.

## Selbst entschieden
- Die Zeilen werden nur berechnet, nie gespeichert (Tageszeile-Prinzip, Datenanalyse 30.11.); gespeichert wird nur die Antwort «Stimmt» / «Stimmt nicht».
- «Stimmt nicht» ändert in diesem Schritt noch keine Rechnung der anderen Seiten; es blendet die Zeile nur hier aus. Dass «Für heute» und Zusammenhänge darauf hören, kann später folgen.
- Gerätelokal, weil Rückmeldungen nur dieses Gerät betreffen und kein Datenformat geändert wird (kein Backup nötig).
- Leerer Zustand sagt, was es braucht (ca. ein Monat Fitbit-Tage und Antworten), mit Absprung zu «Wi gaht's?».

## Entscheide
- `docs/decisions/was-die-app-weiss.md`

## Stand im Plan
- Datenfluss «1-5a»: Schritt 1 (Was mir gut tut, Balance), Schritt 2 (Zusammenhänge) und Schritt 3 (Was die App über dich weiss, zentrale Rückmeldung) gebaut. Offen: Wetter und Wochentag nur als Hinweis.
