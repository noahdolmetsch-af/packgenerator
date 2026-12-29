// «Meilensteine ruhiger» (Impeccable-Test 29.12.2026, Noah «1-5a»): kürzer am Handy, ein Knopf weniger, Zahlen pro Sportart ändern
export default {
  title: 'Reached is calmer',
  lead: 'On a phone «Reached» is shorter, and the numbers are changed one sport at a time.',
  points: [
    { text: 'On a phone «Per activity» shows the five sports closest to a star; «Show all» opens the rest', go: { href: '#/flow/milestones', steps: [{ text: 'Per activity · your path' }] } },
    { text: 'In «Change numbers and stages» you first choose the sport', go: { href: '#/flow/milestones?tune=1', steps: [{ sel: '[data-tune-sport]' }] } },
    { text: 'The card «Your next star» says what it counts', go: { href: '#/flow/milestones', steps: [{ sel: '[data-hero]' }] } },
  ],
  small: [
    { box: 'nicer', text: 'On a wide screen «Over all sports» and the series stand under both columns', go: { href: '#/flow/milestones', steps: [{ text: 'Over all sports' }] } },
    { box: 'fixed', text: 'The button «Challenges ›» on the page is gone; the tab and the side bar lead there', go: { href: '#/flow/milestones', where: 'The tab «Challenges» sits in the row above the title.' } },
    { box: 'fixed', text: 'The percent number in «Per activity» is gone; the stars show the way', go: { href: '#/flow/milestones', steps: [{ text: 'Per activity · your path' }] } },
    { box: 'fixed', text: '«Soon within reach» no longer says «nothing at 80 %» under a card that stands at 80 %', go: { href: '#/flow/milestones?act=meditation', where: 'Shows on a sport whose card stands at 80 % or more and has nothing else close.' } },
  ],
  test: ['Open Auswerten › Reached on a phone: «Per activity» shows five sports and «Show all».', 'Open «Change numbers and stages» at the end: choose a sport, only its milestones stand in the list.'],
  since: [],
  de: {
    'Reached is calmer': 'Erreicht ist ruhiger',
    'On a phone «Reached» is shorter, and the numbers are changed one sport at a time.': 'Am Handy ist «Erreicht» kürzer, und die Zahlen änderst du Sportart für Sportart.',
    'On a phone «Per activity» shows the five sports closest to a star; «Show all» opens the rest': 'Am Handy zeigt «Pro Aktivität» die fünf Sportarten, die einem Stern am nächsten sind; «Alle zeigen» öffnet den Rest',
    'In «Change numbers and stages» you first choose the sport': 'In «Zahlen und Stufen ändern» wählst du zuerst die Sportart',
    'The card «Your next star» says what it counts': 'Die Karte «Dein nächster Stern» sagt, was gezählt wird',
    'On a wide screen «Over all sports» and the series stand under both columns': 'Am breiten Bildschirm stehen «Über alle Sportarten» und die Serien unter beiden Spalten',
    'The button «Challenges ›» on the page is gone; the tab and the side bar lead there': 'Der Knopf «Challenges ›» auf der Seite ist weg; der Reiter und die Seitenleiste führen dorthin',
    'The tab «Challenges» sits in the row above the title.': 'Der Reiter «Challenges» steht in der Reihe über dem Titel.',
    'The percent number in «Per activity» is gone; the stars show the way': 'Die Prozentzahl in «Pro Aktivität» ist weg; die Sterne zeigen den Weg',
    '«Soon within reach» no longer says «nothing at 80 %» under a card that stands at 80 %': '«Bald erreichbar» sagt nicht mehr «nichts bei 80 %» unter einer Karte, die bei 80 % steht',
    'Shows on a sport whose card stands at 80 % or more and has nothing else close.': 'Erscheint bei einer Sportart, deren Karte bei 80 % oder mehr steht und sonst nichts nah ist.',
    'Open Auswerten › Reached on a phone: «Per activity» shows five sports and «Show all».': 'Öffne Auswerten › Erreicht am Handy: «Pro Aktivität» zeigt fünf Sportarten und «Alle zeigen».',
    'Open «Change numbers and stages» at the end: choose a sport, only its milestones stand in the list.': 'Öffne am Ende «Zahlen und Stufen ändern»: wähle eine Sportart, nur ihre Meilensteine stehen in der Liste.',
  },
};
