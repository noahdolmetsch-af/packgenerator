// «Skitouren: zwei Reparaturen» (Klicktest 18.12.2026, Noah «Alle vier Pakete nacheinander»): the usual climb counts only tours that happened; the day of a planned tour can be changed.
export default {
  title: 'Ski tours: two repairs',
  lead: 'A tour you have only planned no longer counts as one you have done, and its day is easy to change.',
  points: [
    { text: 'The group «Like your usual climb» and «New for you» use only ski tours that are over, not the ones you have only planned', go: { href: '#/trips/vorschlaege/ski', where: 'Trips › Tour suggestions › Ski touring: after a first tour is planned the group no longer appears until you have been out.' } },
    { text: 'On «Plan the tour» the day of the tour is a field you tap to change (with Undo); «Plan as a ski tour» says for which day it made the tour', go: { href: '#/ski/plan', where: 'Ski tours › Plan the tour: the date under the title.' } },
  ],
  small: [],
  test: [
    'Plan a ski tour for tomorrow. Open Trips › Tour suggestions › Ski touring: no group «Like your usual climb» and no «330 m more than your usual tour» yet.',
    'On a route page tap «Plan as a ski tour»: a message names the day. On «Plan the tour» tap the date under the title, pick another day: «Day of the tour changed.» with Undo.',
  ],
  since: [],
  de: {
    'Ski tours: two repairs': 'Skitouren: zwei Reparaturen',
    'A tour you have only planned no longer counts as one you have done, and its day is easy to change.': 'Eine Tour, die du nur geplant hast, zählt nicht mehr als gemachte Tour, und ihren Tag änderst du leicht.',
    'The group «Like your usual climb» and «New for you» use only ski tours that are over, not the ones you have only planned': 'Die Gruppe «Wie dein üblicher Aufstieg» und «Neu für dich» rechnen nur mit Skitouren, die vorbei sind, nicht mit denen, die du nur geplant hast',
    'Trips › Tour suggestions › Ski touring: after a first tour is planned the group no longer appears until you have been out.': 'Touren › Tourenvorschläge › Skitouren: nach der ersten geplanten Tour erscheint die Gruppe erst, wenn du unterwegs warst.',
    'On «Plan the tour» the day of the tour is a field you tap to change (with Undo); «Plan as a ski tour» says for which day it made the tour': 'Auf «Tour planen» ist der Tag der Tour ein Feld, das du antippst (mit Rückgängig); «Als Skitour planen» sagt, für welchen Tag es die Tour angelegt hat',
    'Ski tours › Plan the tour: the date under the title.': 'Skitouren › Tour planen: das Datum unter dem Titel.',
    'Plan a ski tour for tomorrow. Open Trips › Tour suggestions › Ski touring: no group «Like your usual climb» and no «330 m more than your usual tour» yet.': 'Plane eine Skitour für morgen. Öffne Touren › Tourenvorschläge › Skitouren: noch keine Gruppe «Wie dein üblicher Aufstieg» und kein «330 m mehr Aufstieg als auf deiner üblichen Tour».',
    'On a route page tap «Plan as a ski tour»: a message names the day. On «Plan the tour» tap the date under the title, pick another day: «Day of the tour changed.» with Undo.': 'Tippe auf einer Routenseite «Als Skitour planen»: eine Meldung nennt den Tag. Tippe auf «Tour planen» das Datum unter dem Titel und wähle einen anderen Tag: «Tag der Tour geändert.» mit Rückgängig.',
  },
};
