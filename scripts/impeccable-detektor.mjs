// Helpers for tests/e2e/impeccable/detektor.spec.js and scripts/impeccable-bericht.mjs (Noah «ja einbauen» 01.01.2027).
export const DEBUG_PORT = 9333; // the browser of the night run opens this port only with IMPECCABLE=1 (playwright.config.js)

/** The detector's JSON output (a list of findings, or nothing) as a short list: rule, text, element. */
export function detektorFunde(stdout) {
  let list;
  try {
    list = JSON.parse(String(stdout).trim() || '[]');
  } catch {
    return [];
  }
  return (Array.isArray(list) ? list : []).map((f) => ({
    regel: f.antipattern ?? f.id ?? '?',
    name: f.name ?? f.antipattern ?? '?',
    kategorie: f.category ?? '',
    schwere: f.severity ?? '',
    stelle: String(f.selector ?? f.snippet ?? f.file ?? '').slice(0, 160),
  }));
}
