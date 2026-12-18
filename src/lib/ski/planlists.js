/**
 * A list of ids in trip.ski.plan (problems, pre, aspects) toggled inside the database transaction, on the stored list: two quick taps never lose one
 * (setSki takes a function of the stored trip.ski).
 */
import { setSki } from './skidb.js';
import { toggleId } from '../skivorschlaege/lawinen.js';

export const togglePlanList = (tripId, field, id, all) =>
  setSki(tripId, (ski) => ({ plan: { ...(ski.plan ?? {}), [field]: toggleId(ski.plan?.[field], id, all) } }));
