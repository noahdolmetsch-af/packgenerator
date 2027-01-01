/**
 * Which year the year blocks of the bike care show around New Year (Impeccable Velopflege 01.01.2027, Noah «2a»):
 * as long as it is January and the new year has nothing yet (no km, no ride, no job, no cost), they show the year
 * before, so «Costs» and the year review do not open on «CHF 0». The first entry of the new year brings it back.
 * Pure function, tested in tests/velopflege-impeccable.test.js.
 */
export function yearToShow(today, currentIsEmpty) {
  const y = Number(String(today).slice(0, 4));
  return String(today).slice(5, 7) === '01' && currentIsEmpty ? String(y - 1) : String(y);
}

/** The year summary of all bikes (veloyear.js allYear) has nothing in it. */
export const yearEmpty = (sum) => !sum || (!sum.km && !sum.rides && !sum.changed && !sum.visits && !sum.chf);
