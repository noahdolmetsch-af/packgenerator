// «Wi gaht's?» window of Heute (Noah 24.11.2026): it opens only when asked («Los» on Heute), one question per screen
// with «Weiter». These helpers open it and walk to a question. Fictional data only.
import { expect } from '@playwright/test';

const WINDOW = 'dialog[data-section="abfragen"]';

/**
 * On a phone the open question of the moment is one thin line first (Design-Potenzial, Noah «1-5a» 05.12.2026): a tap opens the card with the
 * answers and «More questions». Opens it when it is folded; nothing happens on a computer or when the card is open already.
 */
export async function unfoldMoment(page) {
  // the evening window «Bereit für morgen?» (HomeWindow) opens a moment after Heute and stands in front of the page: put it away with «Später» first
  const eve = page.locator('dialog[data-window="eve"] [data-window-later]');
  if (await eve.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false)) {
    await eve.click();
    await expect(page.locator('dialog[data-window="eve"]')).toBeHidden();
  }
  const fold = page.locator('[data-moment-fold]');
  await fold.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  if (await fold.isVisible().catch(() => false)) await fold.click();
}

/**
 * Open the round on Heute by its one door: «More questions» of the strip (Noah 01.12.2026, Punkt 7: «Fragen an dich selbst: ein Weg»).
 * The door stands under the open question, after the last answer and, when the strip is put away, as a quiet line. Returns the window.
 */
export async function openRound(page) {
  await unfoldMoment(page);
  const more = page.locator('[data-moment-more]');
  // «Runden-Zeile» (Noah «3a» 20.12.2026): while a round is open the line on top stands in place of the strip; its tap opens the window (morning round)
  const line = page.locator('[data-runden-zeile]');
  await expect(more.or(line).first()).toBeVisible();
  if (!(await more.first().isVisible().catch(() => false))) await line.click();
  else await more.first().click();
  await expect(page.locator(WINDOW)).toBeVisible();
  return page.locator(WINDOW);
}

/** Like openRound, but without a failure when the door is not there (night, questions off): returns null then. */
export async function openRoundIfDue(page) {
  await unfoldMoment(page);
  const more = page.locator('[data-moment-more], [data-runden-zeile]').first();
  await more.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
  if (!(await more.isVisible().catch(() => false))) return null;
  return openRound(page);
}

/**
 * One tap on «Weiter» or «Zurück», then wait until the screen has moved on. A second tap within about 100 ms of the first is
 * swallowed by the browser in the test (no click event), so each tap waits for its own result and settles a moment.
 */
async function tap(card, key) {
  const step = card.locator('[data-ab-step]');
  const before = await step.innerText();
  for (let t = 0; t < 3; t++) {
    await card.locator(`[data-ab-${key}]`).click();
    const moved = await expect(step).not.toHaveText(before, { timeout: 1500 }).then(() => true, () => false);
    if (moved) {
      await card.page().waitForTimeout(250);
      return;
    }
  }
  throw new Error(`«${key}» did not move the window on`);
}

/** Step with «Weiter» (then «Zurück») until the question is on the screen; returns its locator. */
export const toQuestion = (card, qid, max = 8) => toSelector(card, `[data-q="${qid}"]`, max);

/** The same for any selector of a question (for example a rule of your own: `[data-q^="own-"]`). */
export async function toSelector(card, selector, max = 8) {
  const q = card.locator(selector);
  for (const key of ['next', 'back']) {
    for (let i = 0; i < max && !(await q.isVisible().catch(() => false)); i++) {
      const btn = card.locator(`[data-ab-${key}]`);
      if (!(await btn.isVisible().catch(() => false))) break;
      await tap(card, key);
    }
  }
  await expect(q).toBeVisible();
  return q;
}

/** Walk with «Weiter» to the last question and press «Speichern». */
export async function saveRound(card) {
  for (let i = 0; i < 8 && !(await card.locator('[data-ab-save]').isVisible().catch(() => false)); i++) {
    if (!(await card.locator('[data-ab-next]').isVisible().catch(() => false))) break;
    await tap(card, 'next');
  }
  await card.locator('[data-ab-save]').click();
}

/** Walk with «Weiter» to the last question (its page also shows the ride line, the links and «more questions»). */
export async function toLastStep(card) {
  for (let i = 0; i < 8 && !(await card.locator('[data-ab-save]').isVisible().catch(() => false)); i++) {
    if (!(await card.locator('[data-ab-next]').isVisible().catch(() => false))) break;
    await tap(card, 'next');
  }
  await expect(card.locator('[data-ab-save]')).toBeVisible();
}

/** Walk through every question of the window and check that none matches the selector (one question per screen). */
export async function notAsked(card, selector) {
  await expect(card).toBeVisible();
  for (let i = 0; i < 10 && (await card.locator('[data-ab-back]').isVisible().catch(() => false)); i++) await tap(card, 'back');
  for (let i = 0; i < 10; i++) {
    await expect(card.locator(selector)).toHaveCount(0);
    if (!(await card.locator('[data-ab-next]').isVisible().catch(() => false))) break;
    await tap(card, 'next');
  }
}
