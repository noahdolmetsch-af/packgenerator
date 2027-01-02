// «Rennsetups» und «Bestes Material» (Noah «1a 2a 3a 4a 5a» 01.01.2027, `docs/decisions/rennsetups-bestes-material.md`)
export default {
  features: [
    { id: 'f.racesetups', group: 'before', title: 'Race setups', text: 'Save the setups you like from videos and articles and write down their parts bag by bag. Look at them by bag or by area, see how many of the parts you already have, and turn them into a template in one tap. Compare two setups, or tie one to your race.', href: '#/rennsetups', words: 'rennsetup setup rig video youtube rennen bikepacking taschen teile packliste vorbild muster vorlage übernehmen liste einfügen vergleichen mein rennen', moment: 'packen' },
    { id: 'f.bestgear', group: 'before', title: 'Best gear', text: 'The best piece in each of eight areas (sleeping, cooking, clothes, bags, electronics, hygiene, repair, riding gear), each with the link to a page you trust. One tap says «I have it» or «I want it» and puts the piece into Material or onto the wishlist.', href: '#/bestes-material', words: 'bestes material beste ausrüstung gear empfehlung link shop schlafen kochen kleider taschen elektronik hygiene reparatur riding gear hab ich will ich wunschliste', moment: 'packen' },
  ],
  howto: {
    'f.racesetups': ['Open Templates › Race setups and tap «Add setup»; paste the link to the video.', 'Open the card and tap «Add part» for each thing you see, with its bag.', 'Tap «Make a template» to start from the parts you already have.'],
    'f.bestgear': ['Open Templates › Best gear and tap «Add piece».', 'Choose the area, paste the link, add weight and price.', 'Tap «I have it» or «I want it»: the piece goes into Material or onto the wishlist.'],
  },
  handbook: {
    'f.racesetups': {
      on: 'Needs a link to a video or an article with a setup.',
      steps: ['Open Templates › Race setups and tap «Add setup»; paste the link.', 'Open the card: «Add part», or «Paste a list» with one part per line; bag and weight may stand in the line.', 'Switch «By bag» or «By area». «Make a template» takes what you have; «Missing to wishlist» takes the rest.'],
      example: 'Example: 24 parts in four bags, you have 15: the template gets 15, 9 go to the wishlist.',
    },
    'f.bestgear': {
      on: 'Needs nothing: you fill it as you find good pieces.',
      steps: ['Open Templates › Best gear and tap «Add piece».', 'Choose an area, paste the link to the shop or test, add weight, price and why it is best.', 'Tap «I have it» or «I want it»; «In Material» opens the piece there.'],
      example: 'Example: «Sleeping»: a light tent, 850 g, link, marked «I want it»: it is on your wishlist.',
    },
  },
  home: { 'f.racesetups': '#/rennsetups', 'f.bestgear': '#/bestes-material' },
};
