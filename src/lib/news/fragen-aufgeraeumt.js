// «Morgenfragen aufräumen» (Noah «1a 2a 3a 4a 5a» 13.12.2026, Thread «Wi gaht's + Datenanalyse»): 20 Fragen zusammengelegt, Skala mit Enden, «Weitere Fragen» nur für den Morgen
export default {
  title: 'Fewer questions that ask the same',
  lead: '20 questions that asked the same as another are merged: 80 are left. «More questions» on the morning page now shows only what fits the morning, folded by area, and «A or B» questions show their two ends under the steps.',
  points: [
    { text: 'On the morning page «More questions» offers only morning questions, folded by area, without the evening ones and without the merged ones', go: { href: '#/check/morning', where: 'Wi gaht\'s, morning page, at the end under «More questions».' } },
    { text: 'A question like «snail mail or express train» shows 1–5 with its two ends under the steps instead of «Bad … Very good»', go: { href: '#/check/morning', where: 'Wi gaht\'s, morning page, in a question with two ends.' } },
    { text: 'The merged questions stay in your list, switched off with the note where they went; a switch brings one back', go: { href: '#/me/abfragen', where: 'Ich, Deine Fragen, in the area of the question.' } },
  ],
  test: [
    'Open the morning page (Wi gaht\'s) and tap «More questions»: the areas are folded; open «Sport»: «How keen on training are you today» stands there, no evening question and no «Sofa or saddle».',
    'Answer «How keen on training are you today» with a step: the two ends «Couch potato» and «Chain eater» stand under the numbers 1 to 5; after a reload the answer is still marked.',
    'Open Ich, Deine Fragen, Bereich Erholung: «Sofa or saddle» is still there, switched off, with «zusammengelegt mit …»; the switch turns it on again.',
  ],
  de: {
    'Fewer questions that ask the same': 'Weniger Fragen, die dasselbe fragen',
    '20 questions that asked the same as another are merged: 80 are left. «More questions» on the morning page now shows only what fits the morning, folded by area, and «A or B» questions show their two ends under the steps.': '20 Fragen, die dasselbe fragten wie eine andere, sind zusammengelegt: 80 bleiben. «Weitere Fragen» auf der Morgenseite zeigt jetzt nur, was zum Morgen passt, nach Bereich eingeklappt, und «A oder B»-Fragen zeigen ihre zwei Enden unter den Stufen.',
    'On the morning page «More questions» offers only morning questions, folded by area, without the evening ones and without the merged ones': 'Auf der Morgenseite zeigt «Weitere Fragen» nur Morgenfragen, nach Bereich eingeklappt, ohne die Abendfragen und ohne die zusammengelegten',
    'Wi gaht\'s, morning page, at the end under «More questions».': 'Wi gaht\'s, Morgenseite, am Ende unter «Weitere Fragen».',
    'A question like «snail mail or express train» shows 1–5 with its two ends under the steps instead of «Bad … Very good»': 'Eine Frage wie «Schneckenpost oder Expresszug» zeigt 1–5 mit ihren zwei Enden unter den Stufen statt «Schlecht … Sehr gut»',
    'Wi gaht\'s, morning page, in a question with two ends.': 'Wi gaht\'s, Morgenseite, in einer Frage mit zwei Enden.',
    'The merged questions stay in your list, switched off with the note where they went; a switch brings one back': 'Die zusammengelegten Fragen bleiben in deiner Liste, ausgeschaltet mit dem Hinweis, wohin sie gingen; ein Schalter holt eine zurück',
    'Ich, Deine Fragen, in the area of the question.': 'Ich, Deine Fragen, im Bereich der Frage.',
    'Open the morning page (Wi gaht\'s) and tap «More questions»: the areas are folded; open «Sport»: «How keen on training are you today» stands there, no evening question and no «Sofa or saddle».': 'Öffne die Morgenseite (Wi gaht\'s) und tippe «Weitere Fragen»: die Bereiche sind eingeklappt; öffne «Sport»: dort steht «Wie viel Lust auf Training hast du heute», keine Abendfrage und kein «Sofa oder Sattel».',
    'Answer «How keen on training are you today» with a step: the two ends «Couch potato» and «Chain eater» stand under the numbers 1 to 5; after a reload the answer is still marked.': 'Beantworte «Wie viel Lust auf Training hast du heute» mit einer Stufe: die zwei Enden «Sofakartoffel» und «Kettenfresser» stehen unter den Zahlen 1 bis 5; nach dem Neuladen ist die Antwort noch markiert.',
    'Open Ich, Deine Fragen, Bereich Erholung: «Sofa or saddle» is still there, switched off, with «zusammengelegt mit …»; the switch turns it on again.': 'Öffne Ich, Deine Fragen, Bereich Erholung: «Sofa oder Sattel» steht noch da, ausgeschaltet, mit «zusammengelegt mit …»; der Schalter schaltet es wieder ein.',
  },
};
