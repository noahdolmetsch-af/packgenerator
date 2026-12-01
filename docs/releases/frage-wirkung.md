# Sofort sehen, was die Antwort bringt

PR #<Nummer> · Auftrag: Noah «1-5a» vom 30.11.2026 (Thread «Wie geht's-Fragen täglich sichtbar machen»), Teil C der Datenanalyse («Sofort sehen, was die Antwort bringt»)

## Was ist neu
- Heute › «Frage des Moments»: Nach einem Tipp steht unter den Antworten eine ruhige Zeile, zum Beispiel «Noch 5 Tage bis Schlafgefühl gegen Stimmung ›». Sie nennt den Zusammenhang, den deine beantworteten Fragen füttern und der am nächsten daran ist, sichtbar zu werden. Ein Tipp öffnet die Seite «Was hängt zusammen?».
- Neue Regel `waitFor` in `src/lib/abfragen/kern.js`; die Zahlen kommen aus denselben Rechnungen wie die Seite Zusammenhänge (`soonOf`, `MIN_DAYS`), auf dem Gerät und erst geladen, wenn etwas beantwortet ist.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur **eine** Zeile (der nächste Zusammenhang), nicht eine je Frage: ruhig, ohne Zähler und ohne Serie.
- Zusammenhänge, deren andere Seite sich nicht in einem Wort benennen lässt (Wetter, Termine), werden ausgelassen.
- «Dein Übliches» (Teil von Teil C im Entwurf) stand schon in der «Frage des Moments» (ab fünf Tagen mit Antwort) und ändert sich hier nicht.

## Entscheide (eigene Datei `docs/decisions/frage-wirkung.md`)
- 30.11.2026: eine ruhige Zeile mit dem nächsten wartenden Zusammenhang, nach der Antwort.

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenanalyse: Thema A und B (erster Schritt) gemergt; Teil C hier; Teil D (freiwillige Erinnerung), Tagestabelle und «Was die App über dich weiss» folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen und die Frage am Morgen (Schlaf) mit einem Tipp beantworten.
2. Unter der Antwort steht, wenn ein Zusammenhang noch Tage sammelt, «Noch … Tage bis … gegen …»; ein Tipp öffnet «Was hängt zusammen?».
