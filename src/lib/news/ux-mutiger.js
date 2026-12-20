// «Mutiger bedienen» (Noah «1-5a» 19.12.2026, Thread «User Experience mutiger und unkonventioneller machen», docs/decisions/ux-mutiger.md)
export default {
  title: 'Pack as a card stack, weights on the bike',
  lead: 'Two new ways to pack, as a trial: the open items come one card at a time, and the drawn bike shows what each bag weighs. Both can be switched off under Me › Appearance › To try out.',
  since: ['f.packstack', 'f.bikeweights'],
  points: [
    { text: 'On the packing day «Pack as a card stack»: swipe right into the bag, left it stays at home, up into another bag; Undo takes a card back', go: { href: '#/pack/day' } },
    { text: 'The drawn bike on the packing day shows the weight under each bag and the share on the front and the rear wheel', go: { href: '#/pack/day' } },
    { text: 'Both are trials: after two weeks you decide whether they stay; the switches are under Me › Appearance › To try out', go: { href: '#/me/look' } },
  ],
  test: [
    'Open a trip on the packing day (Vorbereiten) and tap «Pack as a card stack»: swipe one card right, one left, then tap the Undo arrow at the top: the second card comes back.',
    'Close the stack: under each bag of the bike stands its weight, the same as in its line below, and under the bike front and rear add up to 100 %.',
    'Under Me › Appearance › To try out switch off «Pack as a card stack»: the button on the packing day is gone.',
  ],
  de: {
    'Pack as a card stack, weights on the bike': 'Als Stapel packen, Gewicht am Velo',
    'Two new ways to pack, as a trial: the open items come one card at a time, and the drawn bike shows what each bag weighs. Both can be switched off under Me › Appearance › To try out.': 'Zwei neue Arten zu packen, zum Ausprobieren: Die offenen Teile kommen als Karten, eine nach der anderen, und das gezeichnete Velo zeigt, was jede Tasche wiegt. Beides lässt sich unter Ich › Darstellung › Zum Ausprobieren ausschalten.',
    'On the packing day «Pack as a card stack»: swipe right into the bag, left it stays at home, up into another bag; Undo takes a card back': 'Am Packtag «Als Stapel packen»: nach rechts wischen in die Tasche, nach links bleibt es zu Hause, nach oben in eine andere Tasche; Rückgängig holt eine Karte zurück',
    'The drawn bike on the packing day shows the weight under each bag and the share on the front and the rear wheel': 'Das gezeichnete Velo am Packtag zeigt unter jeder Tasche ihr Gewicht und den Anteil auf Vorder- und Hinterrad',
    'Both are trials: after two weeks you decide whether they stay; the switches are under Me › Appearance › To try out': 'Beides ist zum Ausprobieren: Nach zwei Wochen entscheidest du, ob es bleibt; die Schalter stehen unter Ich › Darstellung › Zum Ausprobieren',
    'Open a trip on the packing day (Vorbereiten) and tap «Pack as a card stack»: swipe one card right, one left, then tap the Undo arrow at the top: the second card comes back.': 'Öffne eine Tour am Packtag (Vorbereiten) und tippe auf «Als Stapel packen»: Wisch eine Karte nach rechts, eine nach links und tippe dann oben auf den Rückgängig-Pfeil: Die zweite Karte kommt zurück.',
    'Close the stack: under each bag of the bike stands its weight, the same as in its line below, and under the bike front and rear add up to 100 %.': 'Schliess den Stapel: Unter jeder Tasche am Velo steht ihr Gewicht, gleich wie in ihrer Zeile weiter unten, und unter dem Velo ergeben vorne und hinten zusammen 100 %.',
    'Under Me › Appearance › To try out switch off «Pack as a card stack»: the button on the packing day is gone.': 'Schalte unter Ich › Darstellung › Zum Ausprobieren «Als Stapel packen» aus: Der Knopf am Packtag ist weg.',
  },
};
