// The whole list of «What is new»: every version with all its texts, English and German. It is not part of the start (Tempo,
// 05.11.2026, Noah «a»; scripts/size-guard.mjs): the start reads whatsnew.js (the newest few in full, a short line for every
// version). The page «What is new», «Way and releases» and the list in «What the app can do» import this file, so it loads with
// them. Importing it also adds the German of the older versions to t(). Tests that want the whole list import whatsnew-full.js.
// Dateigrösse (01.12.2026): the older news files sit in parts (src/lib/news/archiv-teil-NN.gen.js, scripts/news.mjs ARCHIV_PART). Each part is
// its own file and loads here one by one, so no single file passes the size limit however long the list grows.
import { WHATS_NEW as NEU } from './whatsnew.js';
import { WHATS_NEW_ALT } from './whatsnew-alt.js';
import ALT_DE from './whatsnew-alt-de.js';
import { NEWS_OHNE } from './news/ohne.gen.js';
import { ARCHIV_TEILE } from './news/archiv-teile.gen.js';
import { joinAll, prOf } from './whatsnew-join.js';
import { addDe } from './i18n.svelte.js';

const parts = await Promise.all(ARCHIV_TEILE.map((load) => load()));
const ALL = joinAll({ neu: NEU, parts, alt: WHATS_NEW_ALT, altDe: ALT_DE });

export const WHATS_NEW = ALL.WHATS_NEW;
export const DE_OLDER = ALL.DE_OLDER;
export const RELEASES_OHNE = NEWS_OHNE;
addDe(DE_OLDER);
export { prOf };
