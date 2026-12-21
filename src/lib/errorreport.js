/**
 * The report of the error page («Error on the page «…» (version …): …», «Fehler auf der Seite «…» …»).
 * It is a message to the developer, no note about a tour: it stays in the Inbox, but never goes onto a trip
 * (not as «Notes on the way», not as a lesson, not into the logbook, not as a task). Klicktest Tour-Reise 6.1 (Noah 21.12.2026).
 */
export const isErrorReport = (text) => /^(Error on the page|Fehler auf der Seite) «/.test(String(text ?? '').trim());
