// Hilfe für Tests der Touren-Leiste («Ein Filter auf Touren»): am Handy ist sie ein Knopf «Suchen und filtern»
// (Design-Potenzial, Noah «1-5a» 05.12.2026), am Computer steht sie offen. Diese Hilfe klappt sie bei Bedarf auf.
export async function unfoldTourBar(page) {
  const bar = page.locator('[data-tour-bar]');
  await bar.first().waitFor({ state: 'attached' });
  const fold = bar.locator('[data-tour-bar-fold]');
  if ((await fold.count()) && (await fold.getAttribute('aria-expanded')) === 'false') await fold.click();
  return bar;
}
