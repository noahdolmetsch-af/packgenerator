// Wächter «Dateigrösse» (Tempo «Seiten später laden», 19.10.2026): the build stops when one JavaScript
// file passes 3 MB. The offline store keeps files up to 6 MiB each (vite.config.js); above that the app
// no longer starts without internet. 3 MB leaves room, and a page that grows that big should be split.
// Used as a Vite plugin in vite.config.js; tests/size-guard.test.js checks the rule and the source.

export const MAX_JS_BYTES = 3_000_000;

// Big tools load on first use only (dynamic import), never with the start or a page's own file.
export const HEAVY = ['pdf-lib', 'tesseract.js', '@imgly/background-removal', 'onnxruntime-web', '@ffmpeg/ffmpeg', '@mediapipe/tasks-vision', 'pdfjs-dist', 'heic2any'];

/** The JS files over the limit: [{ name, bytes }]. files: [{ name, bytes }]. */
export const oversize = (files, limit = MAX_JS_BYTES) => files.filter((f) => /\.m?js$/.test(f.name) && f.bytes > limit);

/** Static imports of a heavy tool in one source text: the names found (dynamic import() is fine). */
export function heavyStatic(text) {
  const found = [];
  for (const lib of HEAVY) {
    const esc = lib.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    if (new RegExp(`(^|\\n)\\s*import\\s[^;]*?from\\s*['"]${esc}(/[^'"]*)?['"]`).test(text) || new RegExp(`(^|\\n)\\s*import\\s*['"]${esc}['"]`).test(text)) found.push(lib);
  }
  return found;
}

// Tempo-Budget (Noah 02.11.2026 «3a», thread «App wird langsam»): what a German app reads and compiles before the first
// screen. Measured 02.11.2026: 3.8 MB JS (German texts 2.75 MB, start 0.61 MB, runtime 0.21 MB) = start 1.1–2.2 s at 4× slower CPU.
// The budget leaves about 13 % room; going over it needs a reason (and a new number here), not a quiet creep.
// 04.11.2026 (Noah «a»): 4.5 → 4.6 MB, because the app start measured 4.50 MB after the new Analyse and Form texts.
// 04.11.2026 (Noah «b», thread «Erklären und beheben: Start-Grenze bei 98 %»): 4.6 → 5.0 MB, because the start measured 4.52 MB (98 %).
// 06.12.2026 («Grösse», Noah «a»): the German texts are split (scripts/de-split.mjs): only the first screen's («de-core») counts for the start, the
// rest («de-rest») comes after it. The modules of the start that pages also use now sit in the «start» chunk (vite.config.js), so they count too
// (before they were 330 small files that this sum did not see: the start was really about 4.4 MB, not 3.5). The budget stays.
// 19.12.2026 (Noah «Ja, auf 5,1 MB anheben», thread «Meditation merkt, wann Ruhe guttut»): 5.0 → 5.1 MB, because main alone measured about 5.00 MB on CI
// and the Ruhe card (PR 2508) adds about 7 KB after its rule and choice moved behind import(); making room goes on in «App kleiner und schlanker machen».
// 02.01.2027 (Noah «b», Frage «Grösse der App», dann «grenze gleich auf 6MB anheben», über den Koordinator): 5.1 → 6.0 MB, because main measured 5.09 MB on CI (100 %)
// and every bigger PR was stopped; 6 MB so the same problem does not come back soon. Making room goes on in «App kleiner und schlanker machen»
// (texts behind import() is still the way to get below).
export const MAX_START_JS_BYTES = 6_000_000;
const START_NAME = /^assets\/(main|start|icons|i18n|de-core|gear|index\.gen|neu\.gen|preload-helper|modulepreload-polyfill|stravanames)[-.]/;

// Warning before the limit (Noah 04.11.2026 «Test-Plan 1»): at 90 % of the start budget every build says so, as a
// yellow note on the check and in the summary, without failing the PR. Then Noah decides (move texts behind
// import(), or raise the budget with a reason) BEFORE the limit stops the next PR.
export const WARN_START_RATIO = 0.9;

/** The warning text when the start is at 90 % of the budget or more (and still within it), else null. */
export function startWarning(start, limit = MAX_START_JS_BYTES) {
  if (start <= limit * WARN_START_RATIO || start > limit) return null;
  const pct = Math.round((start / limit) * 100);
  return `The start loads ${(start / 1e6).toFixed(2)} MB of JavaScript: ${pct} % of the ${(limit / 1e6).toFixed(1)} MB budget (scripts/size-guard.mjs). Noah decides now what moves behind import() or whether the budget grows, before the next PR is stopped.`;
}

/** The bytes of the files that load before the first screen. files: [{ name, bytes }]. */
export const startBytes = (files) => files.filter((f) => /\.m?js$/.test(f.name) && START_NAME.test(f.name)).reduce((n, f) => n + f.bytes, 0);

/** The Vite plugin: fails the build with a clear message. */
export function sizeGuard(limit = MAX_JS_BYTES) {
  return {
    name: 'size-guard',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.values(bundle)
        .filter((c) => c.type === 'chunk')
        .map((c) => ({ name: c.fileName, bytes: Buffer.byteLength(c.code) }));
      const start = startBytes(files);
      const warn = startWarning(start);
      if (warn) {
        this.warn(`size-guard: ${warn}`);
        // GitHub shows this line as a yellow note on the check and in the summary; the build stays green
        if (process.env.GITHUB_ACTIONS) console.log(`::warning title=Start-Grenze fast erreicht::${warn}`);
      }
      if (start > MAX_START_JS_BYTES)
        this.error(`size-guard: the start loads ${(start / 1e6).toFixed(2)} MB of JavaScript, over the budget of ${(MAX_START_JS_BYTES / 1e6).toFixed(1)} MB (scripts/size-guard.mjs). Move texts and tools that are not needed at the start behind import().`);
      const big = oversize(files, limit);
      if (big.length)
        this.error(`size-guard: ${big.map((b) => `${b.name} ${(b.bytes / 1e6).toFixed(2)} MB`).join(', ')} over ${(limit / 1e6).toFixed(1)} MB. Load pages and big tools with import() (src/lib/nav/lazy.js).`);
    },
  };
}
