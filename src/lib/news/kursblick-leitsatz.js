// «Kursblick» Leitsatz (Noah «1a» 19.12.2026, thread «Kursblick mit vielen neuen Ideen ausbauen», Paket 4): Warum ich das beobachte, Wunsch-Kasse, Entscheidungs-Tagebuch
export default {
  title: 'Kursblick: your reasons and your wishes',
  lead: 'Kursblick keeps why you watch a title and why you buy, shows what came after, and puts money aside for a wish.',
  points: [
    {
      text: 'On the page of a title: «Why I watch this», your own reason; after a year Kursblick asks quietly whether it still holds',
      go: { href: '#/kurse/titel/gold', steps: [{ sel: '[data-notiz]' }], where: 'In Kursblick, tap a row of the list' },
    },
    {
      text: 'A buy or a sale can have one sentence «why»; under the portfolio you see what the price did 3 and 12 months later',
      go: { href: '#/kurse/anlagen/depot', steps: [{ sel: '[data-tagebuch]' }], where: 'In Kursblick › My investments › Portfolio' },
    },
    {
      text: 'Wish fund: money set aside for a wish of «Dreams and wishes», with a goal and how far you are',
      go: { href: '#/kurse/anlagen/zahlen', steps: [{ sel: '[data-wunschkasse]' }], where: 'In Kursblick › My investments › My numbers' },
    },
  ],
  test: [
    'Open Kursblick and tap Gold: under the changes tap «Why I watch this», write a sentence and save; the ⋯ offers Change and Delete.',
    'Open My investments › Portfolio and write down a buy with a sentence in «Why do you buy?»: it stands in the journal and under «Your reasons and what came after».',
    'Open My investments › My numbers: «Save for a wish», choose a wish from the list, write an amount and save.',
  ],
  since: [],
  ohneBild: 'Kursblick needs prices from the price service, which the picture run cannot reach, so no place lights up. Noah gets the pictures with invented prices in the thread.',
  de: {
    'Kursblick: your reasons and your wishes': 'Kursblick: deine Gründe und deine Wünsche',
    'Kursblick keeps why you watch a title and why you buy, shows what came after, and puts money aside for a wish.': 'Kursblick merkt sich, warum du einen Titel beobachtest und warum du kaufst, zeigt, was danach kam, und legt Geld für einen Wunsch beiseite.',
    'On the page of a title: «Why I watch this», your own reason; after a year Kursblick asks quietly whether it still holds': 'Auf der Seite eines Titels: «Warum ich das beobachte», dein eigener Grund; nach einem Jahr fragt Kursblick ruhig, ob er noch stimmt',
    'In Kursblick, tap a row of the list': 'Im Kursblick eine Zeile der Liste antippen',
    'A buy or a sale can have one sentence «why»; under the portfolio you see what the price did 3 and 12 months later': 'Ein Kauf oder Verkauf kann einen Satz «warum» haben; unter dem Depot siehst du, was der Kurs 3 und 12 Monate später tat',
    'In Kursblick › My investments › Portfolio': 'Im Kursblick › Meine Anlagen › Depot',
    'Wish fund: money set aside for a wish of «Dreams and wishes», with a goal and how far you are': 'Wunsch-Kasse: Geld für einen Wunsch aus «Träume und Wünsche», mit Ziel und wie weit du bist',
    'In Kursblick › My investments › My numbers': 'Im Kursblick › Meine Anlagen › Meine Zahlen',
    'Open Kursblick and tap Gold: under the changes tap «Why I watch this», write a sentence and save; the ⋯ offers Change and Delete.': 'Öffne Kursblick und tippe auf Gold: Unter den Veränderungen «Warum ich das beobachte» antippen, einen Satz schreiben und speichern; das ⋯ bietet Ändern und Löschen.',
    'Open My investments › Portfolio and write down a buy with a sentence in «Why do you buy?»: it stands in the journal and under «Your reasons and what came after».': 'Öffne Meine Anlagen › Depot und trag einen Kauf mit einem Satz bei «Warum kaufst du?» ein: Er steht im Journal und unter «Deine Gründe und was danach kam».',
    'Open My investments › My numbers: «Save for a wish», choose a wish from the list, write an amount and save.': 'Öffne Meine Anlagen › Meine Zahlen: «Für einen Wunsch sparen», einen Wunsch aus der Liste wählen, einen Betrag schreiben und speichern.',
  },
};
