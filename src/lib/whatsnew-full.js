// The whole list of «What is new» as plain data (no t(), no runes, so Node tests and the Playwright specs can import it):
// every version, newest first, and the German of the older versions. The app imports whatsnew-all.js, which adds the German.
import { WHATS_NEW as NEU } from './whatsnew.js';
import * as ARCHIV from './news/archiv.gen.js';
import { WHATS_NEW_ALT } from './whatsnew-alt.js';
import ALT_DE from './whatsnew-alt-de.js';
import { NEWS_OHNE } from './news/ohne.gen.js';
import { joinAll, prOf } from './whatsnew-join.js';

const ALL = joinAll({ neu: NEU, parts: [ARCHIV], alt: WHATS_NEW_ALT, altDe: ALT_DE });

/** The German of the older versions. */
export const DE_OLDER = ALL.DE_OLDER;

/** All versions, newest first: the news files (newest in whatsnew.js, older in archiv.gen.js), then the hand-numbered ones. */
export const WHATS_NEW = ALL.WHATS_NEW;

/**
 * The releases nobody sees (a merge with no news file: a test, a rule, a repair), newest first: { version, date, time?, pr?, title }.
 * They are no entries of WHATS_NEW (nothing to try), so every count of «What is new» stays as it was. Where they show: the page of all
 * releases («Nothing to test»).
 */
export const RELEASES_OHNE = NEWS_OHNE;

export { prOf };
