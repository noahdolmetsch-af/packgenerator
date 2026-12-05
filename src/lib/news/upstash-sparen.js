// «Server schlank» (Noah «1a 2b 3b» 04.12.2026): the server needs far fewer storage commands; the reminders' wake-up call comes every 2 minutes
export default {
  title: 'The server needs less: reminders every 2 minutes',
  lead: 'The free storage of the server was 90 % full. It now needs about half as many commands, so reminders and the sync keep working all month.',
  points: [
    { text: 'The wake-up call for the server now runs every 2 minutes instead of every minute: a reminder comes at most 2 minutes after its time. Change it once in cron-job.org', go: { href: '#/me/push', steps: [{ sel: '[data-push-cron]' }] } },
  ],
  small: [{ box: 'new', text: 'The sync asks the server less when nothing is new' }],
  test: [
    'Open Ich › Reminders on the phone and look at the box «Wake-up call for the server»: it says every 2 minutes.',
    'Open «Step by step»: the last step says to run it every 2 minutes.',
  ],
  ohneBild: 'only the number in two help texts changes (every 2 minutes instead of every minute); the box looks exactly as before, so a before and after picture would show the same box',
  since: [],
  de: {
    'The server needs less: reminders every 2 minutes': 'Der Server braucht weniger: Erinnerungen alle 2 Minuten',
    'The free storage of the server was 90 % full. It now needs about half as many commands, so reminders and the sync keep working all month.': 'Der kostenlose Speicher des Servers war zu 90 % voll. Er braucht jetzt etwa halb so viele Befehle, damit Erinnerungen und Abgleich den ganzen Monat laufen.',
    'The wake-up call for the server now runs every 2 minutes instead of every minute: a reminder comes at most 2 minutes after its time. Change it once in cron-job.org': 'Der Weckruf für den Server läuft jetzt alle 2 Minuten statt jede Minute: eine Erinnerung kommt höchstens 2 Minuten nach ihrer Zeit. Stelle es einmal bei cron-job.org um',
    'The sync asks the server less when nothing is new': 'Der Abgleich fragt den Server weniger, wenn nichts Neues da ist',
    'Open Ich › Reminders on the phone and look at the box «Wake-up call for the server»: it says every 2 minutes.': 'Öffne Ich › Erinnerungen aufs Handy und lies den Kasten «Weckruf für den Server»: Er sagt alle 2 Minuten.',
    'Open «Step by step»: the last step says to run it every 2 minutes.': 'Öffne «Schritt für Schritt»: Der letzte Schritt sagt, es soll alle 2 Minuten laufen.',
  },
};
