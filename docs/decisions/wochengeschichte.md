# Deine Woche als Geschichte (Probe 4 von «Mutiger bedienen»)

20.12.2026 · Auftrag: Noah «1-5a» am 19.12.2026 (Thread «User Experience mutiger und unkonventioneller machen», Idee 5), weitergebaut nach Probe 3 (Projekt-Anweisung 20.12.2026: Threads machen nach jedem Schritt selbst weiter).

- **5a** Die Wochen-Geschichte meldet sich selbst: eine Zeile am Sonntag (in der Wochenkarte auf Heute, Sonntag 17 Uhr bis Montag 12 Uhr), sie öffnet nur auf Tipp.
- **2a** Zuerst zum Ausprobieren: Schalter `wochengeschichte` unter Ich › Darstellung › Zum Ausprobieren (an). Nach zwei Wochen entscheidet Noah.

Selbst entschieden:
- Keine neue Seite: Die Geschichte liegt über dem Wochenblick (`#/auswerten/woche`, Adresse `?w=<Montag>&geschichte=1`); schliessen lässt dich auf dem Wochenblick derselben Woche. Der Knopf «Deine Woche als Geschichte» steht unter dem Titel der Woche, damit sie auch unter der Woche erreichbar ist.
- Die Zeile auf Heute steht in der vorhandenen Wochenkarte und nicht als eigene Karte: Heute sagt jede Sache nur einmal, und die Karte ist schon das Ding des Sonntags.
- Bilder: (1) Stunden, km, Einheiten (`weekFive`), (2) draussen an n von m Tagen mit sieben Punkten (`weekStand` und `dayOf` der Challenge), ohne Challenge die Tage in Bewegung (`dayDots`), (3) die Tour der Woche mit Strecke (`tripFacts`), sonst die längste Aktivität (`weekHighs`), (4) «Was dir guttut»: der stärkste Hebel von Zusammenhänge (derselbe wie auf Heute) mit Sicher / Tendenz / Zu wenig Daten und «aus deinen letzten 90 Tagen», (5) «Was nimmst du mit?»: der Blick nach vorn des Wochenblicks (`weekAhead`), ein Ziel für die nächste Woche und «Nächste Woche planen». Ein Bild ohne Daten fällt weg; das erste und das letzte bleiben immer.
- Das Ziel wird dort gespeichert, wo der Wochenblick es schon hat («Meine Notiz und mein Ziel», Einstellung `weeknotes`, `putNote`): keine neue Datenart, ändern und löschen dort mit Rückgängig.
- Am Sonntag erzählt die Geschichte die laufende Woche (sie ist fast vorbei), sonst die Woche des Wochenblicks; der Blick nach vorn rechnet ab Sonntag wie nach einer fertigen Woche.
