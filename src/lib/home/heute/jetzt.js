// Heute in Bausteine (Noah 29.11.2026 «a»): a new row of «Up now» docks itself: a file in ./jetzt/ that exports
// «rows(h)», the same row shape as the rows made in Home.svelte (allImportant): { key, tone, text, act?, … }.
// `h` is the shared state of Heute (kontext.js). A row that is hidden through «Choose rows» or put off for a week
// is handled like every other row; its `key` must be unique.
const found = import.meta.glob('./jetzt/*.js', { eager: true });

/** The rows the docked files make for this state of Heute. */
export const dockedRows = (h) => Object.values(found).flatMap((m) => (typeof m.rows === 'function' ? m.rows(h) ?? [] : []));
