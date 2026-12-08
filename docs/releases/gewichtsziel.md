# Ein Gewichtsziel für jede Tour

PR · 07.12.2026 · Auftrag: Noah «1.1» (Ausbau der Packliste; Thread «Mehr schwere MTB-Touren»)

## Was ist neu
- In der Gewichts-Karte (Packen, unter «Gesamtgewicht») gibt es ein «Gewichtsziel» pro Tour: «Ziel setzen», Zahl in kg (z. B. 12 oder 12,5), später «Ändern» oder «Ziel entfernen».
- Die Karte sagt «1,3 kg über deinem Ziel von 12,0 kg» oder «0,4 kg unter deinem Ziel». Verglichen wird die eine Zahl der Tour (alles zusammen mit Essen und Wasser, wie im Tourkopf, auf Heute und in der grossen Zahl der Karte); ein «~» heisst, dass Teile noch kein Gewicht haben.
- Bist du drüber, stehen die drei schwersten Teile da. Zu jedem nennt die App das leichtere Stück derselben Art aus deinem Material («Leichter: Mini-Pumpe, 210 g weniger»); «Tauschen» wechselt es in der Liste (eine Änderung, ein «Rückgängig»).

## Was fällt weg oder rutscht tiefer
- nichts. Die Karte «Gesamtgewicht» bekommt unten einen Abschnitt dazu; ohne Ziel steht dort nur der Knopf «Ziel setzen».

## Selbst entschieden
- Verglichen wird `stats.packG`, die schon überall gezeigte Tourzahl, nicht eine neue Rechnung (Regel «Neue Zahl nur an der gemeinsamen Stelle»).
- Ein leichteres Stück ist: dein eigenes Material (gehört dir), gleiche Kategorie und gleiche Rolle, nicht schon auf der Tour, mindestens 30 g und 15 % leichter. Davon nimmt die App das schwerste, also das ähnlichste, das noch spart. Kleidung und Essen/Wasser bleiben draussen (Kleidung tauscht man nach Wetter über «Tauschen» im Kleiderschrank). Dasselbe Ersatzstück wird nur einmal angeboten.
- Das Ziel liegt als Feld `weightGoalG` (Gramm) an der Tour selbst; keine neue Tabelle, nur ein Zusatzfeld an der Tour (wie «Essen für unterwegs» ausgeblendet).
- Auf einer beendeten Tour und am Packtag steht das Ziel nur zum Lesen (kein Knopf).
- Das Ziel ist eine Einstellung, keine Sache der Person: kein ⋯-Menü, aber «Ändern» und «Ziel entfernen» (mit «Rückgängig» in der Liste).

## Entscheide (eigene Datei `docs/decisions/gewichtsziel.md`)
- 07.12.2026: Noah wählte «1.1» aus dem Ausbau der fünf stärksten Funktionen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Packen mit einer Tour, deren Teile Gewichte haben: unter «Gesamtgewicht» auf «Ziel setzen» tippen, «1» schreiben, «Speichern»: «… kg über deinem Ziel von 1,0 kg» und die schwersten Teile.
2. Bei einem Teil mit «Leichter: …» auf «Tauschen» tippen: das Stück wechselt, oben in der Liste kann man es rückgängig machen.
3. Ziel auf «90» setzen: «… unter deinem Ziel», keine Liste mehr. «Ziel entfernen» nimmt es weg.
