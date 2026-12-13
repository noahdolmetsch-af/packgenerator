/**
 * «Symbole in Alle Auswertungen» (Noah «1-5a» 13.12.2026, Idee 2): one small symbol in front of every way in of the card «Alle Auswertungen».
 * Keyed by the id of the way (alle.js wayOf: the id of the function, or `nav:<key>`), never by its displayed text.
 * A way without an entry gets no symbol. Sizes stay 16 (guard test icons.test.js).
 */
import { HeartPulse, Gauge, Activity, CalendarRange, MessageCircleQuestionMark, GitCompare, Scale, Ruler, Route, Lightbulb, Flag, Images, Wrench, CalendarDays, Receipt, Coins, Flower2, Trophy } from '@lucide/svelte';

export const WAY_ICON = {
  'f.training': HeartPulse,
  'f.analyses': Gauge,
  'f.form': Activity,
  'f.weekreview': CalendarRange,
  'f.abfragen': MessageCircleQuestionMark,
  'f.insights': GitCompare,
  'f.weight': Scale,
  'f.ownbody': Ruler,
  'nav:lookback': Route,
  'f.gelernt': Lightbulb,
  'f.race': Flag,
  'f.jahr': Images,
  'f.partwear': Wrench,
  'f.bikeyear': CalendarDays,
  'f.workshop': Receipt,
  'f.wearcosts': Coins,
  'nav:bodytoday': HeartPulse,
  'f.medlog': Flower2,
  'f.tennistop': Trophy,
};
