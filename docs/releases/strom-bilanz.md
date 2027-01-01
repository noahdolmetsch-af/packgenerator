# Reicht der Strom? Eine zugeklappte Zeile in Packen

Auftrag: Noah «1-5a» 01.01.2027 (Idee B «Strom-Bilanz», Thread «Neue Ideen für die App gemeinsam entwickeln»; Bau im Thread «Strom-Bilanz beim Packen bauen»)

## Was ist neu
- Unter «Reicht es für die Tour?» in Packen steht eine zugeklappte Zeile «Strom für 3 Tage: reicht, Reserve etwa 2 Handy-Ladungen». Aufgeklappt zeigt sie eine kleine Tabelle in mAh (Gerät, braucht, eigener Akku, aus der Powerbank), einen Satz zur Powerbank und wie die App rechnet, mit dem Weg zu «Strom».
- Gezählt werden nur die Powerbanks, die auf der Packliste stehen. Nur wenn der Strom dann nicht reicht, ist die Zeile orange, steht von selbst offen und sagt, wie viel fehlt («noch keine Powerbank auf der Liste», wenn keine dabei ist). Dazu die Auswege: deine eigene Powerbank, die reichen würde («Auf die Packliste», mit Rückgängig), «Steckdose einplanen» (eine Nacht mit Steckdose, mit Rückgängig; nur angeboten, wenn es dann reicht) oder, wenn du keine genügend grosse besitzt, eine kleine Powerbank mit Grösse.
- «Reicht es für die Tour?» sagt zu Strom jetzt dasselbe wie die Zeile darunter (auch dort zählen nur die Powerbanks der Packliste).
- Das Handy wird nach deinen eigenen Fahrten gerechnet: Der Ankunfts-Bericht merkt sich, wie viel Handy-Akku eine Fahrt je Fahrstunde gebraucht hat (ab 1 Fahrstunde und 3 % Akku; die Mitte der letzten acht Fahrten zählt).
- Die dunklen Stunden der Tour (aus Ort und Datum) zählen in der Rechnung; bisher war es eine Stunde am Tag. Material › Strom rechnet genauso wie Packen.
- Keine Erinnerung und keine Mitteilung.

## Was fällt weg oder rutscht tiefer
- Die einzeilige Zeile «Strom: Nimm … mit.» ist ersetzt: Ihre Aussage steht im aufgeklappten Satz zur Powerbank.

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Es gibt keine zweite Stelle. Die bestehende Stromzeile (`PowerLine.svelte`) wird zur zugeklappten Zeile, die Rechnung bleibt die eine von `power.js`; sie kommt im Unterbau nur um die dunklen Stunden und den gemessenen Handy-Verbrauch dazu, damit Packen und Material › Strom dieselbe Zahl sagen.
- Bisher suchte die Rechnung die Powerbank im ganzen Besitz und schrieb «Nimm … mit», auch wenn sie nicht auf der Liste stand; das wäre genau eine vergessene Powerbank. Darum zählt die Zeile die Packliste und bietet die eigene Powerbank an. Material › Strom bleibt beim Rechnen über den ganzen Besitz (dort wählst du die Powerbank erst aus).
- Die Zeile steht an den vier Orten, an denen die alte Stromzeile stand (Karte «Reicht es für die Tour?», Tagesansicht, Vorabend-Laden, Fenster «Laden»), und heisst überall gleich.
- Der Handy-Verbrauch wird pro Fahrstunde gemessen (ohne Pausen), weil die Rechnung des Geräts mit Fahrstunden rechnet; eine Fahrt unter 1 Fahrstunde oder unter 3 % Akku zählt nicht (zu ungenau, Laden unterwegs).
- Die Zahlen stehen in mAh gerundet auf 100 (so steht die Grösse auf den Geräten), gerechnet wird in Wh wie bisher.
- Namensliste: Die Zeile für die Strom-Zeile in `docs/namen.md` («Strom für 3 Tage» / «Strom») ist bewusst noch nicht drin, weil jeder Merge auf `main` dort eine Zeile am Ende anhängt und dieser PR deshalb immer wieder in Konflikt geriet; sie kommt nach dem «go» des Bündlers, zusammen mit dem Bringen auf `main`.
- Fertig-Regel: Seite und Stelle gibt es schon (Packen, Material › Strom); Absprung, «Gut zu wissen» und Leerzustand bestehen; «Als Nächstes» ist der Weg zu «Strom».

## Entscheide (eigene Datei `docs/decisions/strom-bilanz.md`)
- 01.01.2027: Strom-Bilanz als geschlossene Zeile, orange nur bei zu wenig, ohne Erinnerung (Noah «3a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit Handy, Licht, Velocomputer und Powerbank auf der Packliste öffnen: unter «Reicht es für die Tour?» steht die zugeklappte Zeile «Strom für … Tage», aufgeklappt die Tabelle.
2. Die Tour länger machen oder die Powerbank herausnehmen: die Zeile wird orange, steht offen und bietet «Steckdose einplanen» (mit Rückgängig).
3. Material › Strom für dieselbe Tour öffnen: derselbe Satz zur Powerbank.
