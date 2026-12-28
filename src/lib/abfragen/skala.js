/**
 * Noah 13.12.2026 «1a» (Morgenfragen besser machen): a question like «Wie viel willst du heute schaffen: Schneckenpost oder
 * Expresszug?» is not answered with «Schlecht … Sehr gut». Its two ends stand under the five steps instead, taken from the words
 * of the question itself, so a changed or own wording keeps working. Only the questions whose text names the LOW end first
 * (`ENDS_FIRST_LOW`): «Murmeltier oder Zombie» is the other way round and keeps the words of quality.
 */
export const ENDS_FIRST_LOW = new Set([
  'ziele.tempo', 'ziele.plan', 'sport.hart', 'sport.trainingslust', 'freunde.gesellschaft', 'visionen.fernweh', 'visionen.neues',
  'spass.verspielt', 'freunde.verbunden', 'erreicht.rueckenwind', 'erholung.lider',
  'erholung.streng', // Noah «1-5a» 19.12.2026 (Frage 3a): «gemütlich oder Vollgas»
]);

/**
 * The two ends of a scale question: {low, high} from «…: A oder B?» of the shown text, or null (then the steps keep their words).
 * label: the question as it is shown (German); id: the question's id.
 */
export function scaleEnds(id, label = '') {
  if (!ENDS_FIRST_LOW.has(id)) return null;
  const m = String(label).match(/:\s*([^:?]+?)\s+(?:oder|or)\s+([^:?]+?)\s*\?\s*$/);
  if (!m) return null;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  return { low: cap(m[1].trim()), high: cap(m[2].trim()) };
}

/**
 * Faces in the round of the day card (Noah «b» 28.12.2026, `docs/decisions/tageskarte-frage-sichtbar.md`): only the questions about how you feel
 * get a face above each of the five steps (the same five faces as the greeting, `HelloSheet.svelte`); every other question keeps its words or numbers.
 */
export const FACE_QIDS = new Set(['spass.stimmung', 'erreicht.zufrieden']);
