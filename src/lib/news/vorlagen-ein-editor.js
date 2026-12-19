// «Ein Editor» (Noah «Ja, so umsetzen» 19.12.2026): «Neue Vorlage» fragt Name und Sportart, dann die eine Seite; Bausteine dort ändern
export default {
  title: 'One page for a template',
  lead: 'A new template only asks for a name and a sport (Cycling, Gravel, Hiking …). Then you put it together on one page, and you can rename, fill, make and delete building blocks right there.',
  points: [
    { text: 'New template: name and sport, then one page for building blocks, single items, bike and days', go: { href: '#/pack/templates/new', steps: [{ text: 'Create template' }] } },
    { text: 'A building block is a group of items that come along together: rename it, change its items or delete it where you build the template', go: null },
    { text: 'The sport is in the frame of the template and can be changed there', go: null },
  ],
  test: [
    'Open Bikes and gear › Templates and tap «New template». Type a name, pick a sport and tap «Create template».',
    'On the template page tap «Single items of the blocks»: every building block has «Rename», «Change items» and «Delete».',
    'Tap «Building block» to make a new one; its items window opens so you can fill it. Open «Frame» and tap the sport to change it.',
  ],
  since: [],
  de: {
    'One page for a template': 'Eine Seite für die Vorlage',
    'A new template only asks for a name and a sport (Cycling, Gravel, Hiking …). Then you put it together on one page, and you can rename, fill, make and delete building blocks right there.': 'Eine neue Vorlage fragt nur nach Name und Sportart (Fahrrad, Gravel, Wandern …). Dann stellst du sie auf einer Seite zusammen und kannst Bausteine gleich dort umbenennen, füllen, neu machen und löschen.',
    'New template: name and sport, then one page for building blocks, single items, bike and days': 'Neue Vorlage: Name und Sportart, dann eine Seite für Bausteine, einzelne Teile, Velo und Tage',
    'A building block is a group of items that come along together: rename it, change its items or delete it where you build the template': 'Ein Baustein ist eine Gruppe von Teilen, die zusammen mitkommen: Du benennst ihn um, änderst seine Teile oder löschst ihn dort, wo du die Vorlage baust',
    'The sport is in the frame of the template and can be changed there': 'Die Sportart steht im Rahmen der Vorlage und lässt sich dort ändern',
    'Open Bikes and gear › Templates and tap «New template». Type a name, pick a sport and tap «Create template».': 'Öffne Velos und Material › Vorlagen und tippe auf «Neue Vorlage». Schreibe einen Namen, wähle eine Sportart und tippe auf «Vorlage anlegen».',
    'On the template page tap «Single items of the blocks»: every building block has «Rename», «Change items» and «Delete».': 'Tippe auf der Vorlagen-Seite auf «Einzelne Teile der Bausteine»: Jeder Baustein hat «Umbenennen», «Teile ändern» und «Löschen».',
    'Tap «Building block» to make a new one; its items window opens so you can fill it. Open «Frame» and tap the sport to change it.': 'Tippe auf «Baustein», um einen neuen zu machen; sein Teile-Fenster öffnet sich zum Füllen. Öffne «Rahmen» und tippe auf die Sportart, um sie zu ändern.',
  },
};
