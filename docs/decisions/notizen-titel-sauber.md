# Saubere Titel auch bei alten Notizen

Noah, 02.01.2027 («ja» auf die Frage im Thread «Notizen-Seite mit impeccable testen»): Der Rest «#velo» im Titel alter Notizen wird aufgeräumt. Der Titel zeigt dann nur den Text ohne «#…».

- **Anzeige, nicht Daten:** `noteTitle` (`src/lib/notebook.js`) schickt auch einen gespeicherten Titel durch `cleanTitle` (Listenzeichen und #Stichworte weg; besteht der Titel nur aus einem #Wort, bleibt das Wort). Gespeichert wird nichts neu; das Titelfeld im Notizfenster zeigt weiter den getippten Text.
- **Selbst entschieden:** Ein selbst getippter Titel mit einem #Wort zeigt in der Liste ohne dieses Wort. Das ist selten und wurde für die ruhigere Liste in Kauf genommen; wer das Wort im Namen will, schreibt es ohne «#».
