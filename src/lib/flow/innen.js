/**
 * «Drinnen oder draussen» einer Aufzeichnung (Noah «Jetzt» 14.12.2026, Frage «Wie lange bin ich in den letzten 30 Tagen indoor gerannt?»):
 * die Uhr nennt ein Laufband «Treadmill», Strava hat bei Rolle und Laufband das Merkmal `trainer` oder die Art VirtualRide. Hier steht
 * die eine Regel dafür; nichts wird gespeichert, die Einheiten (einheiten.js) tragen nur ein `innen: true`.
 */
const INDOOR = /TREADMILL|SPINN|INDOOR|STATIONARY|VIRTUAL|ZWIFT|TRAINER|ELLIPT/;

/** Whether the type or name a watch gives («Treadmill», «Spinning», «Laufband») means indoors. */
export const isIndoorText = (s) => INDOOR.test(String(s ?? '').toUpperCase());

/** Whether a Strava activity is indoors: the trainer flag or a virtual ride. */
export const isIndoorStrava = (a) => !!a && (!!a.trainer || /VIRTUAL/i.test(String(a.type ?? '')));
