/**
 * «Wegweiser statt Katalog» PR 2 (Noah 01.11.2026 «1a 2a 3a 4a 5a»): «Fits here», a quiet row of small buttons at the end of
 * a section, with the functions that fit exactly this section and that you would not find here otherwise (a tool of the
 * Toolbox where you need it). A tap jumps to the function and lets it glow (goFeature, as in the catalogue).
 *
 * PASST_HIER: place → feature ids, in the order shown. A place is used as `<PasstHier place="…" />`
 * (src/lib/ui/PasstHier.svelte). tests/absprung.test.js counts these ids as jumps and checks every place is used.
 * Pure; tested in tests/passthier.test.js.
 */
import { FEATURE } from './features.js';

export const PASST_HIER = {
  // Unterwegs › Helfer unterwegs: the small tools of the Toolbox for a day on the bike
  ride: ['f.phrases', 'f.zones', 'f.light', 'f.arrival'],
  // Touren › Träume › Your dreams: what you long for, what you are up for, what matters (PR 6)
  dreams: ['f.freireise', 'f.freilust', 'f.freiwesentlich', 'f.wuensche'],
  // Neuland: a first night outside, a bingo of your own fields (PR 6)
  neuland: ['f.freinacht', 'f.ownbingo'],
  // Packen › «Before and the evening before» of a trip with a night outdoors: a first night outside as a guided trip (Noah 22.11.2026 «3b»)
  night: ['f.freinacht', 'f.goodnight'],
  // Packen › Gewicht (bike trips): how sure the total is, lighter things from your own gear, the weight per bag
  weight: ['f.weightsure', 'f.lighter', 'f.bagplan'],
  // Packen › Route without a GPX yet: draw the line on the map and save it as GPX, or take a komoot tour
  route: ['f.mapmeasure', 'f.komoot'],
  // Packen of a ski tour: the same list as a backpack check in the five ski groups, the plan, the car park check
  ski: ['f.skicheck', 'f.skiplan', 'f.skistart'],
  // Rennen › Places to sleep from lists: which places you know yourself and which are only imported; rate your own
  sleeplists: ['f.sleeporigin', 'f.sleepspots'],
  // Velos › Setup › Setup log: the tools you need when you change something on the bike
  rig: ['f.gears', 'f.level', 'f.sitpos'],
  // «Werkzeuge hier» (Noah «2b» 13.12.2026, Navigationstest Vorschlag 8): the tools of the Toolbox on the page where the need arises
  // Touren › Packen (the trip page): costs always, time zone, phrases and currency only for a trip abroad (toolsOfTrip)
  tourtools: ['f.tripcosts', 'f.zones', 'f.phrases', 'f.money'],
  // Velos › Material (end of the page): box labels, bar code and the packing list by photo
  materialtools: ['f.labels', 'f.barcode', 'f.packphoto'],
  // Rückblick einer Tour (saved): looking back further than the packing list
  debrief: ['f.knowhow', 'f.gooddecisions', 'f.meaning', 'f.skillmap'],
  // Eingang: the picture and file tools where photos and files land
  inbox: ['f.markup', 'f.convert', 'f.video', 'f.chains'],
  // Dokumente: links, small files and QR codes next to the documents
  docs: ['f.ablage', 'f.qr', 'f.trash'],
  // Training › Aktivitäten: older rides from Zwift or a Garmin as files, the plan you keep in TrainingPeaks (Noah 19.11.2026)
  training: ['f.kmimport', 'f.trainingpeaks'],
  // Velos › Diebstahl-Blatt: the list of values of all velos and gear for the insurance (Noah 22.11.2026 «1-5 a»)
  theft: ['f.wertliste', 'f.docs'],
  // Kleider: give every piece its temperature, layer and zone (Noah 21.11.2026 «5a»: at the end, not above the content)
  wardrobe: ['f.wardrobesetup', 'f.wardrobetryon', 'f.laundry'],
  // Woche planen: fewer things at once, and the evening
  woche: ['f.workspace', 'f.calmview', 'f.freiabend', 'f.spielerplus'],
  // Erinnerungen aufs Handy: how many a day, and what the app no longer suggests
  push: ['f.pushbudget', 'f.notforme'],
  // Ich › Erkenntnisse: what belongs to an insight, the days that do not fit, a test with an end (PR 7)
  insights: ['f.counterdays', 'f.specialdays', 'f.experiment', 'f.weiss'],
  // Auswerten › Gut tut › Meine ideale Woche (Noah «1-5a» 19.12.2026): the week plan it goes into, and where the patterns are
  idealwoche: ['f.weekplan', 'f.insights', 'f.wohl'],
  // Ich › Was die App weiss: where the lines come from, and what feels good to you
  weiss: ['f.wohl', 'f.counterdays', 'f.decides'],
  // Ich › Wi gaht's?: what an answer meant, a talk prepared from your own values (PR 7)
  abfragen: ['f.scalemeaning', 'f.bodytalk'],
  // «Menü-Lücken» (Noah «1a 2b 3a 4b 5b» 01.01.2027): the tools of a tour had no tab of their own; they stand at the end of Touren › Übersicht
  tripstools: ['f.tripcompare', 'f.weg', 'f.quiz', 'f.stopsnear'],
  // Velos › Pflege (end of the page): the mechanic or guide you ask, and the list of values for the insurance
  care: ['f.pros', 'f.wertliste'],
  // Velos › Material (in the fold «Tools»): the list of values, the import of a gear list, the power budget
  material: ['f.wertliste', 'f.gearimport', 'f.power'],
  // Touren › Fahrten (end of the page): what your rides taught you about technique and what made them good
  fahrten: ['f.technik', 'f.joy'],
  // Aktiv › Meine Sportarten: the tennis page, a ride with two roles, rewards without buying (PR 7)
  sports: ['f.tennistop', 'f.tworoles', 'f.freerewards', 'f.ziele'],
};

/**
 * «Werkzeuge hier»: the places whose row holds only tools of the Toolbox. The row is headed «Tools here» instead of «Fits here»
 * (docs/decisions/werkzeuge-im-zusammenhang.md). The Toolbox stays the one home (Touren › Werkzeugkasten); this is a second way in.
 */
export const TOOL_PLACES = new Set(['rig', 'tourtools', 'materialtools', 'inbox', 'tripstools']);

/** The tools of a trip page: costs for every trip, time zones, phrases and currency for a trip outside Switzerland (country other than CH). */
export function toolsOfTrip(trip) {
  const abroad = String(trip?.country || 'CH').toUpperCase() !== 'CH';
  return abroad ? PASST_HIER.tourtools : ['f.tripcosts'];
}

/** The functions of a place that exist and are not marked «Not for me». */
export function passtHier(place, notForMe = {}) {
  return (PASST_HIER[place] ?? []).map((id) => FEATURE[id]).filter((f) => f && !notForMe[f.id]);
}
