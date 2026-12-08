// «Der Plan kennt deine Form» (Noah 07.12.2026 «danach 1 und 2»): the weeks of a race plan start where you are and squeeze into the weeks that are left
const WHERE = { href: '#/flow/plans/multi', where: 'Training › Woche › Trainingspläne, a bike race plan «Back from the race day» with a race: the choice «The weeks follow» under the hours. It shows when you have trained in the last weeks or when fewer weeks are left than the plan has.' };
export default {
  ohneBild: 'The choice shows only with rides of the last weeks and a race, which the picture tool cannot set up on its own.',
  title: 'The plan knows your form',
  lead: 'A race plan now starts at what you train today and fits into the weeks that are left.',
  points: [
    { text: 'The weeks no longer start from a fixed rise: no week asks for more than the week before plus 8 %, and a sentence says whether it works out', go: WHERE },
    { text: 'With little time left the first weeks no longer fall away: the plan is squeezed into the weeks that remain and says what peak it reaches', go: WHERE },
  ],
  test: [
    'Open Training › Woche › Trainingspläne › «Multi-day race», choose «Back from the race day» and a race about 6 weeks away.',
    'Under the hours «The weeks follow: Your form» shows what you train now and a sentence. «The template» gives the old plan back.',
  ],
  since: [],
  de: {
    'Training › Woche › Trainingspläne, a bike race plan «Back from the race day» with a race: the choice «The weeks follow» under the hours. It shows when you have trained in the last weeks or when fewer weeks are left than the plan has.': 'Training › Woche › Trainingspläne, ein Velo-Rennplan «Rückwärts ab Renntag» mit einem Rennen: die Wahl «Die Wochen richten sich nach» unter den Stunden. Sie steht, wenn du in den letzten Wochen trainiert hast oder weniger Wochen bleiben, als der Plan hat.',
    'The choice shows only with rides of the last weeks and a race, which the picture tool cannot set up on its own.': 'Die Wahl erscheint nur mit Fahrten der letzten Wochen und einem Rennen; das Bilder-Werkzeug kann das nicht allein einrichten.',
    'The plan knows your form': 'Der Plan kennt deine Form',
    'A race plan now starts at what you train today and fits into the weeks that are left.': 'Ein Rennplan beginnt jetzt bei dem, was du heute trainierst, und passt in die Wochen, die noch bleiben.',
    'The weeks no longer start from a fixed rise: no week asks for more than the week before plus 8 %, and a sentence says whether it works out': 'Die Wochen folgen nicht mehr einem festen Anstieg: keine Woche verlangt mehr als die Woche davor plus 8 %, und ein Satz sagt, ob es aufgeht',
    'With little time left the first weeks no longer fall away: the plan is squeezed into the weeks that remain and says what peak it reaches': 'Bei wenig Zeit fallen die ersten Wochen nicht mehr weg: der Plan wird in die verbleibenden Wochen geschoben und sagt, welche Spitze er erreicht',
    'Open Training › Woche › Trainingspläne › «Multi-day race», choose «Back from the race day» and a race about 6 weeks away.': 'Öffne Training › Woche › Trainingspläne › «Mehrtagesrennen», wähle «Rückwärts ab Renntag» und ein Rennen in etwa 6 Wochen.',
    'Under the hours «The weeks follow: Your form» shows what you train now and a sentence. «The template» gives the old plan back.': 'Unter den Stunden zeigt «Die Wochen richten sich nach: Deiner Form», was du jetzt trainierst, und einen Satz. «Der Vorlage» gibt den alten Plan zurück.',
  },
};
