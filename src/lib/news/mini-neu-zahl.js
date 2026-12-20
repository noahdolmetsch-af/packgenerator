// «Neue Antworten» (Noah 1.11.2026 «5b», ohne Server): in der Liste der Mini-Tools steht «1 neu» bei Fragen mit neuen Antworten
export default {
  title: 'New answers at a glance',
  lead: 'In your Mini tools list a question shows «1 new» when someone answered since you last looked.',
  points: [{ text: 'Open Me › Mini tools: «{n} new» shows next to the answers', go: { href: '#/me/mini' } }],
  small: [],
  test: [
    'Make a question and let someone answer it with the link.',
    'Open Me › Mini tools: the question shows «1 new». Open it, go back: the «new» is gone.',
  ],
  since: [],
  de: {
    'New answers at a glance': 'Neue Antworten auf einen Blick',
    'In your Mini tools list a question shows «1 new» when someone answered since you last looked.': 'In deiner Mini-Tools-Liste steht bei einer Frage «1 neu», wenn jemand geantwortet hat, seit du zuletzt geschaut hast.',
    'Open Me › Mini tools: «{n} new» shows next to the answers': 'Öffne Ich › Mini-Tools: «{n} neu» steht neben den Antworten',
    'Make a question and let someone answer it with the link.': 'Mach eine Frage und lass jemanden über den Link antworten.',
    'Open Me › Mini tools: the question shows «1 new». Open it, go back: the «new» is gone.': 'Öffne Ich › Mini-Tools: die Frage zeigt «1 neu». Öffne sie und geh zurück: das «neu» ist weg.',
  },
};
