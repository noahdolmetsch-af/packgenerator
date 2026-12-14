// «Kursblick» Ideen (Noah 13.12.2026 «kursblick mit einem neuen bereich ausbauen», «1-4a 5b»): Reiter «Ideen» mit Branchen, Merken, Beispielkonto und Beobachtungen aus den Kursen
export default {
  title: 'Kursblick: ideas for interesting firms and branches',
  lead: 'A new tab «Ideas» shows branches like AI and chips or Asian tech with the average of their firms. Follow a firm, try it in the example portfolio, and see what stands out in the prices.',
  points: [
    {
      text: 'The tab «Ideas» lists branches (AI and chips, Asian tech, health, energy and more) with the average development of their firms and one row per firm; «Follow» puts a firm into your markets, in a group named like the branch',
      go: { href: '#/kurse/ideen', steps: [{ sel: '[data-ideen-branchen]' }], where: 'In Kursblick, tab «Ideas»' },
    },
    {
      text: '«Into the example portfolio» writes a practice purchase at the last close into the example portfolio, in francs, also for firms in yen, won or Hong Kong dollars; nothing is bought',
      go: { href: '#/kurse/ideen', steps: [{ sel: '[data-ideen-branchen] [data-beispiel]' }], where: 'In Kursblick, tab «Ideas», on a firm' },
    },
    {
      text: '«Ideas from the prices» says in plain sentences what stands out in a branch, for example a firm at its 12-month high or far below it; it is an observation, no advice',
      go: { href: '#/kurse/ideen', steps: [{ sel: '[data-ideen-ideen]' }], where: 'In Kursblick, tab «Ideas», below the branch' },
    },
  ],
  small: [
    { box: 'nicer', text: 'Small exchange rates like won or yen to francs are no longer rounded to four decimals, so firms from Korea and Japan are worked out correctly' },
    { box: 'new', text: 'The prices still cost nothing; the suggestions are fixed lists and rules, no AI' },
  ],
  test: [
    'Open Kursblick and tap the tab «Ideas»: the branch «AI and chips» shows its firms and the average of 12 months and 1 month.',
    'Tap «Asian tech», then «Follow» on one firm: it says «Followed». Open «Markets» from the line below: the firm is in a group «Asian tech».',
    'Tap «Into the example portfolio» on a firm, keep the amount, tap «Take over»: the firm is in the example portfolio (Kursblick › My investments › Wish list).',
  ],
  since: [],
  de: {
    'Kursblick: ideas for interesting firms and branches': 'Kursblick: Ideen für interessante Firmen und Branchen',
    'A new tab «Ideas» shows branches like AI and chips or Asian tech with the average of their firms. Follow a firm, try it in the example portfolio, and see what stands out in the prices.': 'Ein neuer Reiter «Ideen» zeigt Branchen wie KI und Chips oder Asien Tech mit dem Schnitt ihrer Firmen. Merk dir eine Firma, probier sie im Beispielkonto aus und sieh, was in den Kursen auffällt.',
    'The tab «Ideas» lists branches (AI and chips, Asian tech, health, energy and more) with the average development of their firms and one row per firm; «Follow» puts a firm into your markets, in a group named like the branch': 'Der Reiter «Ideen» zeigt Branchen (KI und Chips, Asien Tech, Gesundheit, Energie und mehr) mit dem Schnitt ihrer Firmen und eine Zeile je Firma; «Merken» nimmt eine Firma in deine Märkte auf, in eine Gruppe mit dem Namen der Branche',
    'In Kursblick, tab «Ideas»': 'In Kursblick im Reiter «Ideen»',
    '«Into the example portfolio» writes a practice purchase at the last close into the example portfolio, in francs, also for firms in yen, won or Hong Kong dollars; nothing is bought': '«Ins Beispielkonto» schreibt einen Übungskauf zum letzten Schlusskurs ins Beispielkonto, in Franken, auch für Firmen in Yen, Won oder Hongkong-Dollar; es wird nichts gekauft',
    'In Kursblick, tab «Ideas», on a firm': 'In Kursblick im Reiter «Ideen», bei einer Firma',
    '«Ideas from the prices» says in plain sentences what stands out in a branch, for example a firm at its 12-month high or far below it; it is an observation, no advice': '«Ideen aus den Kursen» sagt in einfachen Sätzen, was in einer Branche auffällt, zum Beispiel eine Firma auf ihrem 12-Monats-Hoch oder weit darunter; das ist eine Beobachtung, kein Rat',
    'In Kursblick, tab «Ideas», below the branch': 'In Kursblick im Reiter «Ideen», unter der Branche',
    'Small exchange rates like won or yen to francs are no longer rounded to four decimals, so firms from Korea and Japan are worked out correctly': 'Kleine Wechselkurse wie Won oder Yen in Franken werden nicht mehr auf vier Stellen gerundet, darum stimmen die Rechnungen für Firmen aus Korea und Japan',
    'The prices still cost nothing; the suggestions are fixed lists and rules, no AI': 'Die Kurse kosten weiter nichts; die Vorschläge sind feste Listen und Regeln, keine KI',
    'Open Kursblick and tap the tab «Ideas»: the branch «AI and chips» shows its firms and the average of 12 months and 1 month.': 'Öffne Kursblick und tippe auf den Reiter «Ideen»: Die Branche «KI und Chips» zeigt ihre Firmen und den Schnitt über 12 Monate und 1 Monat.',
    'Tap «Asian tech», then «Follow» on one firm: it says «Followed». Open «Markets» from the line below: the firm is in a group «Asian tech».': 'Tippe auf «Asien Tech», dann bei einer Firma auf «Merken»: Es steht «Gemerkt». Öffne «Märkte» über die Zeile darunter: Die Firma steht in einer Gruppe «Asien Tech».',
    'Tap «Into the example portfolio» on a firm, keep the amount, tap «Take over»: the firm is in the example portfolio (Kursblick › My investments › Wish list).': 'Tippe bei einer Firma auf «Ins Beispielkonto», lass den Betrag stehen und tippe auf «Übernehmen»: Die Firma steht im Beispielkonto (Kursblick › Meine Anlagen › Wunschliste).',
  },
};
