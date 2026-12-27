// «Kursblick» Gebühren aus dem Nettobetrag der Bank (Noah «a» 27.12.2026, nach «Kannst du die Gebühren nicht aus den Screenshots ableiten?»)
export default {
  title: 'Kursblick: the fees of your buys from the net amount of your bank',
  lead: 'Your bank shows no fee for each buy. Kursblick works it out from the net amount and enters it with each buy.',
  points: [
    {
      text: 'When you paste the transactions of your bank app, Kursblick takes the net amount shown above them (or you write it), works out all fees from it and shares them over your buys by what each would cost, so «Real profit» uses real fees instead of an estimate',
      go: { href: '#/kurse/anlagen/depot' },
    },
  ],
  small: [{ box: 'new', text: 'If the net amount does not fit the lines, the buys are read in without fees and the window says so' }],
  test: [
    'Open Kursblick › My investments › Portfolio, tap «Read in a list», paste the transactions of your bank app including the net amount above them: a line says how high the fees are in all.',
    'Read the buys in and look at «Real profit»: the fees of the buys are there as entered, not as an estimate.',
  ],
  since: [],
  de: {
    'Kursblick: the fees of your buys from the net amount of your bank': 'Kursblick: die Gebühren deiner Käufe aus dem Nettobetrag deiner Bank',
    'Your bank shows no fee for each buy. Kursblick works it out from the net amount and enters it with each buy.': 'Deine Bank zeigt keine Gebühr je Kauf. Kursblick rechnet sie aus dem Nettobetrag aus und trägt sie bei jedem Kauf ein.',
    'When you paste the transactions of your bank app, Kursblick takes the net amount shown above them (or you write it), works out all fees from it and shares them over your buys by what each would cost, so «Real profit» uses real fees instead of an estimate': 'Wenn du die Transaktionen deiner Bank-App einfügst, nimmt Kursblick den Nettobetrag, der darüber steht (oder du schreibst ihn), rechnet daraus alle Gebühren aus und verteilt sie auf deine Käufe nach dem, was jeder kosten würde. So nutzt «Echter Gewinn» echte Gebühren statt einer Schätzung',
    'If the net amount does not fit the lines, the buys are read in without fees and the window says so': 'Passt der Nettobetrag nicht zu den Zeilen, werden die Käufe ohne Gebühren eingelesen und das Fenster sagt es',
    'Open Kursblick › My investments › Portfolio, tap «Read in a list», paste the transactions of your bank app including the net amount above them: a line says how high the fees are in all.': 'Öffne Kursblick › Meine Anlagen › Depot, tippe auf «Liste einlesen» und füge die Transaktionen deiner Bank-App samt dem Nettobetrag darüber ein: Eine Zeile sagt, wie hoch die Gebühren zusammen sind.',
    'Read the buys in and look at «Real profit»: the fees of the buys are there as entered, not as an estimate.': 'Lies die Käufe ein und schau «Echter Gewinn» an: Die Gebühren der Käufe stehen dort, wie sie eingetragen sind, nicht als Schätzung.',
  },
};
