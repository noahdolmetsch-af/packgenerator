// TR5–TR7 «Leistung und Analysen» (Noah 14.10.2026 «TR5–TR7 freigegeben»): leistung-woche.
export default {
  // TR7d Fitness, Müdigkeit und Form (UI-Test T3: one word, «Müdigkeit», like the page «Form»)
  '{n} weeks · from the load of every activity': '{n} Wochen · aus der Belastung jeder Aktivität',
  'Fitness {n} (42-day mean)': 'Fitness {n} (Mittel 42 Tage)',
  'Fatigue {n} (7-day mean)': 'Müdigkeit {n} (Mittel 7 Tage)',
  'Form {n} (fitness – fatigue)': 'Form {n} (Fitness – Müdigkeit)',
  'Fitness {f}, fatigue {a}, form {s} today; {n} weeks': 'Heute Fitness {f}, Müdigkeit {a}, Form {s}; {n} Wochen',
  'Form above zero = rather rested, below zero = rather tired. Just to look at. Rides without a power meter count with Relative Effort from the heart rate.':
    'Form über null = eher ausgeruht, unter null = eher müde. Nur zum Anschauen. Fahrten ohne Leistungsmesser zählen mit der Anstrengung aus dem Puls (bei Strava: Relative Effort).',
  // TR7d Belastung pro Woche
  'Wk|unit': 'KW',
  'Load per week (power, else Relative Effort). Light = this week until today.': 'Belastung pro Woche (Leistung, sonst Relative Effort). Hell = diese Woche bis heute.',
  'Wk {list} without activity.': 'KW {list} ohne Aktivität.',
  'Wk {list}: activities, but no load value.': 'KW {list}: Aktivitäten, aber ohne Belastungswert.',
  'Without load value': 'Ohne Belastungswert',
  'Activities without power and without Relative Effort (for example a workout only your watch recorded) count in the number of activities, but add no load. Plain walks of the watch are no training and do not count.': 'Aktivitäten ohne Leistung und ohne Relative Effort (zum Beispiel ein Training, das nur deine Uhr aufgezeichnet hat) zählen in der Zahl der Aktivitäten, geben aber keine Belastung. Einfache Spaziergänge der Uhr sind kein Training und zählen nicht.',
  // TR7e Leistungskurve
  'best mean power per duration': 'beste Ø Leistung pro Dauer',
  '{n} s|span': '{n} s',
  'best of the last 90 days': 'beste der letzten 90 Tage',
  'best {year}': 'beste {year}',
  '{span}: {a} W in 90 days, {b} W in the year ({month}).': '{span}: {a} W in 90 Tagen, {b} W im Jahr ({month}).',
  '{span} nearly the same: {a} / {b} W.': '{span} fast gleich: {a} / {b} W.',
  '{span} the same: {w} W.': '{span} gleich: {w} W.',
  // TR7e Effizienz
  'NP ÷ mean heart rate, only calm rides (mostly Z2)': 'NP ÷ Ø Puls, nur ruhige Fahrten (meist Z2)',
  Trend: 'Trend',
  'More watts at the same heart rate means: the base is growing. Today {now} W per beat, in {month} {then}. Only rides with a power meter and heart rate.':
    'Mehr Watt beim gleichen Puls heisst: die Grundlage wächst. Heute {now} W pro Schlag, im {month} {then}. Nur Fahrten mit Leistungsmesser und Puls.',
  'Watts per heartbeat on calm rides: today {now}, in {month} {then}. Only rides with a power meter and heart rate.':
    'Watt pro Herzschlag auf ruhigen Fahrten: heute {now}, im {month} {then}. Nur Fahrten mit Leistungsmesser und Puls.',
  '{n} calm rides; trend from {then} to {now} W per beat': '{n} ruhige Fahrten; Trend von {then} auf {now} W pro Schlag',
  // TR7f Monat gegen Monat, Jahr gegen Jahr
  'choosable, first: this month against the one before': 'wählbar, Standard: dieser Monat gegen den Monat davor',
  'Both months only up to day {n}, so the comparison is fair.': 'Beide Monate nur bis zum {n}., damit der Vergleich fair ist.',
  'First month': 'Erster Monat',
  'Second month': 'Zweiter Monat',
  'against|compare': 'gegen',
  'Hours|sum': 'Stunden',
  'Load|sum': 'Belastung',
  'up to the same day': 'bis zum gleichen Tag',
  '{year} to {day}': '{year} bis {day}',
  'Same period: 1 January to today.': 'Gleicher Zeitraum: 1. Januar bis heute.',
};
