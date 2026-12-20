// Bereich: Material
// Teil-Fenster «das Wichtige zuerst» (Noah «1-5a» 20.12.2026, V3, docs/decisions/teil-fenster-wichtiges-zuerst.md): the rows
// from before (Status, brand and note, building blocks, within reach, needed with it, weather, lighter alternatives, at home,
// power, templates, More) sit under «Mehr Angaben». A test that uses one of them opens «Mehr Angaben» first.

/** Opens «Mehr Angaben» in the item window `dlg`, if it is closed. */
export async function openExtra(dlg) {
  const extra = dlg.locator('details[data-fold="extra"]');
  if (!(await extra.evaluate((el) => el.open))) await extra.locator(':scope > summary').click();
}

/** Opens «Mehr Angaben» and then its row `key` (data-fold), if it is closed. Returns the row. */
export async function openRow(dlg, key) {
  await openExtra(dlg);
  const row = dlg.locator(`details[data-fold="${key}"]`);
  if (!(await row.evaluate((el) => el.open))) await row.locator(':scope > summary').click();
  return row;
}
