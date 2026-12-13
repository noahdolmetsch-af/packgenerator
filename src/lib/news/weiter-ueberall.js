// «Weiter zu» am Ende jeder Seite (Noah «1a 2b 3a 4a 5a» 13.12.2026, kompletter Navigationstest, Vorschlag 1): Seitenfamilien ohne Weg weiter bekommen ihre Zeile
export default {
  title: 'Every page ends with a way on',
  lead: 'Pages that used to end without a next step now show «Continue to» at the bottom, with the two or three places that usually come next.',
  points: [
    { text: 'Tools, the pages under Calm and personal, the training plans and the bike shop visits now end with «Continue to»', go: { href: '#/me/tools/calc', where: 'Me › Toolbox › a tool: «Continue to» at the end of the page.' } },
    { text: 'A new guard makes sure no new page ends without a next step', go: null },
  ],
  small: [],
  test: [
    'Open Me › Toolbox and tap a tool. Scroll to the end: «Continue to» names the Toolbox and Tours.',
    'Open Training › Weekly plan and tap a plan. At the end «Continue to» leads to the weekly plan and to Training.',
  ],
  since: [],
  de: {
    'Every page ends with a way on': 'Jede Seite endet mit einem Weg weiter',
    'Pages that used to end without a next step now show «Continue to» at the bottom, with the two or three places that usually come next.': 'Seiten, die bisher ohne nächsten Schritt endeten, zeigen unten jetzt «Weiter zu» mit den zwei, drei Orten, die meistens als Nächstes kommen.',
    'Tools, the pages under Calm and personal, the training plans and the bike shop visits now end with «Continue to»': 'Werkzeuge, die Seiten unter «Ruhig und persönlich», die Trainingspläne und die Werkstattbesuche enden jetzt mit «Weiter zu»',
    'Me › Toolbox › a tool: «Continue to» at the end of the page.': 'Ich › Werkzeugkasten › ein Werkzeug: «Weiter zu» am Ende der Seite.',
    'A new guard makes sure no new page ends without a next step': 'Ein neuer Wächter sorgt dafür, dass keine neue Seite ohne nächsten Schritt endet',
    'Open Me › Toolbox and tap a tool. Scroll to the end: «Continue to» names the Toolbox and Tours.': 'Öffne Ich › Werkzeugkasten und tippe ein Werkzeug an. Scrolle ans Ende: «Weiter zu» nennt den Werkzeugkasten und Touren.',
    'Open Training › Weekly plan and tap a plan. At the end «Continue to» leads to the weekly plan and to Training.': 'Öffne Training › Wochenplan und tippe einen Plan an. Am Ende führt «Weiter zu» zum Wochenplan und zu Training.',
  },
};
