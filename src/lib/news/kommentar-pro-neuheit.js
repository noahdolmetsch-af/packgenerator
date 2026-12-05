// «Kommentar pro Neuheit» (Noah «1-5a» 05.12.2026, Punkt 4a Kleinkram; Plan vom 27.11.2026): a free comment on an update, next to «Works» and «Does not work»
export default {
  title: 'A comment on every update',
  lead: 'Under each update you can now write a comment, without saying that it works or not.',
  points: [
    { text: 'Next to «Works» and «Does not work» there is «Comment»: it opens the window of «Improve» with the update in it', go: { href: '#/me/news', where: 'Me › What is new, open an update with test steps (also in the window after an update): the third button next to «Works».' } },
  ],
  small: [{ box: 'new', text: 'The comment is an entry of the log with the update and its PR number; it does not count as an answer' }],
  test: [
    'Switch on the button «Improve» (Me › Appearance › Handling), then open Me › What is new and tap «Comment» under an update.',
    'Write a sentence and save: it appears in Me › Log with «Release …» and the PR number, and the update stays without «Works» or «Does not work».',
  ],
  since: [],
  de: {
    'A comment on every update': 'Ein Kommentar zu jeder Neuheit',
    'Under each update you can now write a comment, without saying that it works or not.': 'Unter jeder Neuheit kannst du jetzt einen Kommentar schreiben, ohne zu sagen, ob es klappt.',
    'Next to «Works» and «Does not work» there is «Comment»: it opens the window of «Improve» with the update in it': 'Neben «Klappt» und «Klappt nicht» gibt es «Kommentar»: er öffnet das Fenster von «Verbessern» mit der Neuheit darin',
    'Me › What is new, open an update with test steps (also in the window after an update): the third button next to «Works».': 'Ich › Was ist neu, eine Neuheit mit Testschritten öffnen (auch im Fenster nach einem Update): der dritte Knopf neben «Klappt».',
    'The comment is an entry of the log with the update and its PR number; it does not count as an answer': 'Der Kommentar ist ein Eintrag im Logbuch mit der Neuheit und ihrer PR-Nummer; er zählt nicht als Antwort',
    'Switch on the button «Improve» (Me › Appearance › Handling), then open Me › What is new and tap «Comment» under an update.': 'Schalte den Knopf «Verbessern» ein (Ich › Darstellung › Bedienung), öffne dann Ich › Was ist neu und tippe unter einer Neuheit auf «Kommentar».',
    'Write a sentence and save: it appears in Me › Log with «Release …» and the PR number, and the update stays without «Works» or «Does not work».': 'Schreibe einen Satz und speichere: er steht in Ich › Logbuch mit «Release …» und der PR-Nummer, und die Neuheit bleibt ohne «Klappt» oder «Klappt nicht».',
  },
};
