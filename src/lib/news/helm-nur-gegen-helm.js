// «Kleider packen» Impeccable-Test, Noah 29.12.2026 («impeccable für kleider … und das dazugehörige packen von kleidern auf einer tour»): «Helm tauschen» bot eine Mütze an.
export default {
  title: 'A helmet only swaps for a helmet',
  lead: 'When you tap your helmet on the packing list, the swap window now offers only other helmets. Before, it also offered a thick cap, because both sit on the head.',
  points: [
    { text: 'Tap «Swap» on a helmet: only helmets are offered, never a cap or a buff', go: { href: '#/pack', where: 'Tours › a tour › Plan › Packing list › On me › Head › Helmet.' } },
    { text: 'A cap or a buff never offers a helmet either', go: { href: '#/pack', where: 'Tours › a tour › Plan › Packing list › On me › Head › Cap.' } },
  ],
  test: ['Open a tour with a helmet on the packing list, Plan › Packing list › On me.', 'Tap the helmet: the list «From your wardrobe» shows only helmets.'],
  since: [],
  de: {
    'A helmet only swaps for a helmet': 'Ein Helm wird nur gegen einen Helm getauscht',
    'When you tap your helmet on the packing list, the swap window now offers only other helmets. Before, it also offered a thick cap, because both sit on the head.': 'Tippst du auf deinen Helm in der Packliste, zeigt das Tausch-Fenster jetzt nur andere Helme. Vorher bot es auch eine dicke Kappe an, weil beide auf dem Kopf sitzen.',
    'Tap «Swap» on a helmet: only helmets are offered, never a cap or a buff': 'Tippe bei einem Helm auf «Tauschen»: Es werden nur Helme angeboten, nie eine Kappe oder ein Buff.',
    'A cap or a buff never offers a helmet either': 'Auch eine Kappe oder ein Buff bietet nie einen Helm an.',
    'Tours › a tour › Plan › Packing list › On me › Head › Helmet.': 'Touren › eine Tour › Planen › Packliste › Am Körper › Kopf › Helm.',
    'Tours › a tour › Plan › Packing list › On me › Head › Cap.': 'Touren › eine Tour › Planen › Packliste › Am Körper › Kopf › Kappe.',
    'Open a tour with a helmet on the packing list, Plan › Packing list › On me.': 'Öffne eine Tour mit einem Helm auf der Packliste, Planen › Packliste › Am Körper.',
    'Tap the helmet: the list «From your wardrobe» shows only helmets.': 'Tippe auf den Helm: Die Liste «Aus deinem Kleiderschrank» zeigt nur Helme.',
  },
};
