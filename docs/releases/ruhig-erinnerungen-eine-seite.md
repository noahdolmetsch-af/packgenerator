# «Ruhig und persönlich» eine Seite, «Erinnerungen» an einem Ort

13.12.2026 · Auftrag: Noah «1a 2b 3a 4a 5a» (kompletter Navigationstest, Vorschläge 5 und 6) und «4-6 in einem thread» (17:52)

## Was ist neu
- **Ich › Ruhig und persönlich** ist eine Seite: die zehn Teile (Weniger App für den Moment, Kleine Experimente, Woher ein Wert kommt, Dein späteres Ich, Bedeutung neben Zahlen, Was du kannst, Teilen mit Vorschau, Zahlen, die klar bleiben, Assistent mit Belegen, Ausgeblendet und abgeschaltet) sind Zeilen, die sich an Ort und Stelle öffnen. «Weniger App für den Moment» steht offen.
- **Erinnerungen:** «Erinnerungen», «Erinnerungen aufs Handy», «Hinweise und News» und «Termine» tragen unter dem Titel denselben Reiter **In der App · Aufs Handy · Hinweise · Termine**; jede ist einen Tipp von den anderen entfernt.

## Was fällt weg oder rutscht tiefer
- Die zehn Unterseiten von Ruhig und persönlich haben keine eigene Seite mehr: ihr Inhalt steht in der Zeile, ihre Adresse öffnet die Seite mit der Zeile offen (alle alten Links gelten).
- Die Kopfzeile jedes Teils («Ich › Ruhig und persönlich › Teil») entfällt, weil der Teil jetzt in der Seite steht. Sonst nichts.

## Selbst entschieden
- Die Zeilen von Ruhig und die Reiter der Erinnerungen sind **echte Links** (nicht Knöpfe): jede Zeile führt auf ihre alte Adresse `#/me/ruhig/<teil>`, die Adresse sagt, welche Zeile offen ist (immer eine; ein Tipp auf die offene Zeile schliesst sie über `#/me/ruhig?zu=1`). So zählen die Tipp-Zählung der App, die Zurück-Taste und «Adresse kopieren» wie vorher; der Test «jede Funktion höchstens 3 Tipps von Heute» blieb sonst rot. Neu dafür: `src/lib/ui/ReiterLinks.svelte` (Reiterzeile aus Links, gleiches Aussehen wie die kleine Umschaltzeile).
- Die Seite öffnet mit **einer** offenen Zeile («Weniger App …», wie in der Skizze des Navigationstests), alle anderen geschlossen; die Teile selbst bleiben unverändert (ihre Karten mit `?open=` öffnen wie bisher).
- Erinnerungen: keine neue Seite und keine Zusammenführung von Code, nur eine Reiterzeile über vier bestehende Seiten (Adressen und Daten bleiben, Vorschlag 6 berührt deshalb keine Daten). «Termine» liegt weiter unter Woche (Google Kalender und Aufgaben) und ist von hier einen Tipp entfernt.
- «Weiter zu» (`src/lib/nav/weiter.js`, nach dem Merge von Vorschlag 1 angepasst): die zehn Ruhig-Adressen teilen sich eine Zeile (→ Erinnerungen aufs Handy), und die vier Erinnerungs-Seiten verweisen nicht mehr aufeinander, weil der neue Reiter das übernimmt. Der Sackgassen-Wächter bleibt grün.
- Prüfregel «selbsterklärend, nie überladen, nie schlechter»: Ruhig und persönlich zeigt zehn Zeilen mit Name und Satz, nichts Neues steht darüber; vier Seiten gewinnen eine Zeile, die sagt, wo man ist und was nebenan liegt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 13.12.2026: Noah «2b» (`docs/decisions/ruhig-erinnerungen-eine-seite.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Navigationstest 13.12.2026, Vorschläge 5 und 6: umgesetzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Ruhig und persönlich: «Weniger App für den Moment» ist offen, die anderen neun Teile sind Zeilen; «Kleine Experimente» antippen öffnet sie an Ort und Stelle.
2. Alte Adresse: `#/me/ruhig/spaeter?open=letters` öffnet die Seite mit «Dein späteres Ich» und dem Abschnitt «Briefe» offen.
3. Ich › Erinnerungen: unter dem Titel steht der Reiter «In der App · Aufs Handy · Hinweise · Termine»; «Aufs Handy», «Hinweise» und «Termine» nacheinander antippen.
