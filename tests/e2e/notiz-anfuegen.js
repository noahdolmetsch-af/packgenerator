// Bereich: Notizen, Dokumente und Eingang
// Am Handy stehen die Werkzeuge zum Anfügen im Notizfenster hinter dem Knopf «Zur Notiz hinzufügen» (Noah «alle» 01.01.2027):
// diese Hilfe öffnet sie, wenn sie zu sind (am Computer gibt es den Knopf nicht).
export async function openAdds(sheet) {
  const b = sheet.locator('[data-note-addfold]');
  if ((await b.count()) && (await b.getAttribute('aria-expanded')) === 'false') await b.click();
}
