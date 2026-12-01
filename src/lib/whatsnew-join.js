// The whole list of «What is new» put together from its pieces (pure, no t(), no runes): used by whatsnew-full.js (Node tests and specs,
// everything at once) and whatsnew-all.js (the app, the older parts loaded one by one so no file passes the size limit, scripts/size-guard.mjs).
import { PR_ALT } from './whatsnew-alt-pr.js';

/**
 * parts: the older news entries as modules { NEWS_ARCHIV, NEWS_ARCHIV_DE }, newest part first.
 * Returns { WHATS_NEW, DE_OLDER }: all versions newest first (the newest in full from the start, the older news files, then the hand-numbered
 * ones) and the German of the older versions.
 */
export function joinAll({ neu, parts, alt, altDe }) {
  return {
    WHATS_NEW: [...neu, ...parts.flatMap((p) => p.NEWS_ARCHIV), ...alt],
    DE_OLDER: { ...altDe, ...Object.assign({}, ...parts.map((p) => p.NEWS_ARCHIV_DE)) },
  };
}

/** The GitHub PR number of an entry of WHATS_NEW (or of RELEASES_OHNE): from its merge commit, for the hand-numbered ones from PR_ALT; null if unknown (a shallow clone has no history). */
export const prOf = (e) => e?.pr ?? PR_ALT[e?.version] ?? null;
