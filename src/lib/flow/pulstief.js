/**
 * The low point of a meditation's pulse as the pages show and count it (Noah «1b» 21.12.2026, «tiefster Puls intelligenter»): the QUIET low point
 * (`low2`: the lowest average over 2 minutes, flow/medpuls.js lowCalmOf), else the single lowest stretch of the watch (`low`, rows without a curve).
 * Kept apart from medpuls.js so that small libraries can read it without loading the whole pulse code.
 */
export const tiefOf = (r) => r?.low2 ?? r?.low ?? null;
/** The minute (counted from the start of the session) of tiefOf. */
export const tiefAtOf = (r) => (r?.low2 != null ? r.low2At : r?.lowAt) ?? null;
