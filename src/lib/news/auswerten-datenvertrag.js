// «Datenvertrag» (P0 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026)
export default {
  title: 'Every value says what it is and how many days are behind it',
  lead: 'On the page of a value, the source line names the days of the last 12 months with a value, and «How is it calculated?» says what the value is, what a missing day does and whether anything could count twice. Datenquellen lists the days per value.',
  points: [
    { text: 'Analyse: «How is it calculated?» on every value, with what it is, a missing day, counting twice and the longest gap', go: { href: '#/auswerten/analyse/rhr', steps: [{ sel: '[data-calc] summary' }], where: 'Analyse › Resting pulse › the fold «How is it calculated?».' } },
    { text: 'Datenquellen: «Per value · last 12 months» lists every value with its days', go: { href: '#/auswerten/quellen', steps: [{ sel: '[data-quellen-prowert] summary' }], where: 'Auswerten › Stand › Datenquellen › «Per value».' } },
  ],
  test: [
    'Open Analyse › Ruhepuls: next to «Quelle Fitbit» stands «an n von 365 Tagen gemessen».',
    'Open «Wie wird gerechnet?» below: Was, Quelle, Gezählt, Tag ohne Wert, Doppelt? and Tage with the longest gap.',
    'Open Auswerten › Stand › Datenquellen and «Pro Wert · letzte 12 Monate»: every value with its days; a tap opens its page.',
  ],
  since: [],
  de: {
    'Every value says what it is and how many days are behind it': 'Jeder Wert sagt, was er ist und wie viele Tage dahinter stehen',
    'On the page of a value, the source line names the days of the last 12 months with a value, and «How is it calculated?» says what the value is, what a missing day does and whether anything could count twice. Datenquellen lists the days per value.':
      'Auf der Seite eines Werts nennt die Quellenzeile die Tage der letzten 12 Monate mit einem Wert, und «Wie wird gerechnet?» sagt, was der Wert ist, was ein fehlender Tag macht und ob etwas doppelt zählen könnte. Datenquellen zeigt die Tage pro Wert.',
    'Analyse: «How is it calculated?» on every value, with what it is, a missing day, counting twice and the longest gap':
      'Analyse: «Wie wird gerechnet?» bei jedem Wert, mit was er ist, einem fehlenden Tag, doppelt zählen und der längsten Lücke',
    'Analyse › Resting pulse › the fold «How is it calculated?».': 'Analyse › Ruhepuls › die Klappzeile «Wie wird gerechnet?».',
    'Datenquellen: «Per value · last 12 months» lists every value with its days': 'Datenquellen: «Pro Wert · letzte 12 Monate» zeigt jeden Wert mit seinen Tagen',
    'Auswerten › Stand › Datenquellen › «Per value».': 'Auswerten › Stand › Datenquellen › «Pro Wert».',
    'Open Analyse › Ruhepuls: next to «Quelle Fitbit» stands «an n von 365 Tagen gemessen».': 'Öffne Analyse › Ruhepuls: Neben «Quelle Fitbit» steht «an n von 365 Tagen gemessen».',
    'Open «Wie wird gerechnet?» below: Was, Quelle, Gezählt, Tag ohne Wert, Doppelt? and Tage with the longest gap.':
      'Öffne weiter unten «Wie wird gerechnet?»: Was, Quelle, Gezählt, Tag ohne Wert, Doppelt? und Tage mit der längsten Lücke.',
    'Open Auswerten › Stand › Datenquellen and «Pro Wert · letzte 12 Monate»: every value with its days; a tap opens its page.':
      'Öffne Auswerten › Stand › Datenquellen und «Pro Wert · letzte 12 Monate»: jeder Wert mit seinen Tagen; ein Tipp öffnet seine Seite.',
  },
};
