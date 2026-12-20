# Taschen-Setup und Vorlage sind eine Sache (Packvorlagen auffindbar, Schritt 7)

- 19.12.2026, Noah, Karte «Ja, so umsetzen»: «Taschen-Setup und Vorlage sind später eine Sache. Der Rahmen der Vorlage ist dann dein Taschen-Setup pro Velo. Das berührt Daten und kommt nur mit deinem Ja und einer Backup-Kopie.»
- 20.12.2026 19:30, Noah «ja» (über den Koordinator) zu diesem Schritt.
- Umsetzung ohne Umschreiben auf einen Schlag: Eine Vorlage zeigt mit `setupId` auf ein Setup des Velos. Ohne `setupId` gilt das Setup mit denselben Taschen (keine eigenen Taschen = «Standard»), sonst bleiben ihre Taschen «Eigene Taschen dieser Vorlage», bis man ein Setup wählt. `tpl.setup` bleibt als Kopie (falls das Setup gelöscht wird). Mit Backup-Kopie geprüft: alle Kombinationen aus Vorlage und Velo starten eine Tour genau wie vorher.
- Die Plätze einzelner Teile (`tpl.slots`) bleiben Sache der Vorlage; das Setup gibt Taschen und seine eigenen Plätze, wie bisher bei einer Tour.
