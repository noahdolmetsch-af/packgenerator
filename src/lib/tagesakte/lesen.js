/**
 * The tables behind the «Tagesakte» (akte.js): read once when the sheet opens (all days, so «Tag davor» and «Nächster Tag» need no new reading). Only reading.
 */
import { db } from '../db.js';
import { readAbgeschlossen } from '../flow/abgeschlossen-lesen.js';
import { alleZeilen } from '../flow/alle-aktivitaeten.js';
import { historyRows } from '../abdb.js';
import { loadDayData } from '../daydata.js';
import { RUHE_KEY } from '../ruhe/anlass.js';
import { allQuestions } from '../abfragen.js';

/** → the input of `akteOf` without the day: { rows, health, log, answers, questions, acts, weather, outdoor, events, ruhe } */
export async function readAkte() {
  const [base, hist, days, ruhe] = await Promise.all([
    readAbgeschlossen(''),
    historyRows().catch(() => ({ rows: [], cfg: null })),
    loadDayData(db).catch(() => ({ weather: {}, events: {}, outdoor: {} })),
    db.settings.get(RUHE_KEY),
  ]);
  return {
    rows: alleZeilen(base),
    health: base.health,
    log: base.log,
    acts: base.acts,
    answers: hist.rows,
    questions: allQuestions(hist.cfg),
    weather: days.weather ?? {},
    outdoor: days.outdoor ?? {},
    events: days.events ?? {},
    ruhe: ruhe?.value ?? null,
  };
}
