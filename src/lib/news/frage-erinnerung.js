// «Eine freiwillige Erinnerung aufs Handy» (Noah 30.11.2026 «1-5a», Datenanalyse Teil D): after three evenings the strip on Heute offers one message a day, once
export default {
  title: 'A voluntary reminder on your phone',
  lead: 'After three evenings with an answer, the question on Heute offers one message a day at your usual time. Off until you say yes.',
  points: [
    { text: 'In the evening, once the questions are answered: «Remind you every evening at 20:30?», with «Yes, remind me» and «No, thanks»', go: { href: '#/', where: 'Heute, the line «Evening question» under the greeting.' } },
    { text: 'The time can be changed and the message switched off under «Evening question»; a day you already answered gets no message', go: { href: '#/me/push', where: 'Ich › Phone reminders, group «Everyday life».' } },
  ],
  small: [{ box: 'new', text: '«No, thanks» asks again after 30 days; the offer never comes before the third evening' }],
  test: [
    'Answer the evening question (mood and satisfaction) on three evenings.',
    'On the third evening, after the last tap, Heute offers «Remind you every evening at …?»; «No, thanks» puts it away.',
    'Under Ich › Phone reminders › Everyday life, «Evening question» can be switched on by hand and its time changed.',
  ],
  since: [],
  de: {
    'A voluntary reminder on your phone': 'Eine freiwillige Erinnerung aufs Handy',
    'After three evenings with an answer, the question on Heute offers one message a day at your usual time. Off until you say yes.': 'Nach drei Abenden mit Antwort bietet die Frage auf Heute eine Mitteilung pro Tag zu deiner üblichen Zeit an. Aus, bis du Ja sagst.',
    'In the evening, once the questions are answered: «Remind you every evening at 20:30?», with «Yes, remind me» and «No, thanks»': 'Am Abend, wenn die Fragen beantwortet sind: «Dich jeden Abend um 20:30 erinnern?», mit «Ja, erinnern» und «Nein, danke»',
    'Heute, the line «Evening question» under the greeting.': 'Heute, die Zeile «Frage am Abend» unter dem Gruss.',
    'The time can be changed and the message switched off under «Evening question»; a day you already answered gets no message': 'Die Zeit lässt sich ändern und die Mitteilung unter «Frage am Abend» ausschalten; ein Tag, an dem du schon geantwortet hast, bekommt keine',
    'Ich › Phone reminders, group «Everyday life».': 'Ich › Erinnerungen aufs Handy, Gruppe «Alltag».',
    '«No, thanks» asks again after 30 days; the offer never comes before the third evening': '«Nein, danke» fragt nach 30 Tagen wieder; das Angebot kommt nie vor dem dritten Abend',
    'Answer the evening question (mood and satisfaction) on three evenings.': 'Beantworte die Frage am Abend (Stimmung und Zufriedenheit) an drei Abenden.',
    'On the third evening, after the last tap, Heute offers «Remind you every evening at …?»; «No, thanks» puts it away.': 'Am dritten Abend bietet Heute nach dem letzten Tipp «Dich jeden Abend um … erinnern?» an; «Nein, danke» legt es weg.',
    'Under Ich › Phone reminders › Everyday life, «Evening question» can be switched on by hand and its time changed.': 'Unter Ich › Erinnerungen aufs Handy › Alltag lässt sich «Frage am Abend» von Hand einschalten und seine Zeit ändern.',
  },
};
