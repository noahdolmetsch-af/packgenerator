<script>
  /**
   * Tennis-Gutschein (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): the page a person opens from the voucher link
   * (…/buchen/#g-<code>), without the app and without an account. It shows the voucher (one lesson, whom it is for,
   * until when, Noah's message) and the form to redeem it: place, a wish day at least 14 days ahead and a time of
   * day (a second wish day is optional), name and phone or e-mail. Nothing is booked: Noah first looks for a court
   * and then answers. A voucher can be redeemed only once.
   */
  import { t, tn } from '../lib/i18n.svelte.js';
  import { loadGift, redeemGift, giftError, wishDays, wishText, fmtDay, fmtDate, partName, PARTS, LEAD_DAYS } from '../lib/booking/gift.js';
  import { localDay } from '../lib/localday.js';
  import { Volleyball, Lock, Check, Plus, X } from '@lucide/svelte';

  let { code } = $props();

  let gift = $state(null);
  let error = $state('');
  let loading = $state(true);
  let busy = $state(false);
  let sent = $state(null);

  let chosen = $state([]);
  let rows = $state([{ day: '', part: 'pm' }]);
  let name = $state('');
  let contact = $state('');
  let note = $state('');

  const today = localDay();
  const days = wishDays(today);
  const places = $derived(gift?.offer.venues ?? []);

  (async () => {
    const r = await loadGift(code);
    loading = false;
    if (!r.ok) return (error = t(giftError(r.code)));
    gift = r.gift;
    rows = [{ day: days[0], part: 'pm' }];
    if (gift.offer.venues.length === 1) chosen = [gift.offer.venues[0]];
  })();

  const toggle = (v) => (chosen = chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v]);
  const addRow = () => {
    if (rows.length < 2) rows = [...rows, { day: days[Math.min(days.indexOf(rows[0].day) + 1, days.length - 1)], part: rows[0].part }];
  };
  const dropRow = (i) => (rows = rows.filter((_, k) => k !== i));

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    error = '';
    if (name.trim().length < 2 || contact.trim().length < 3) return (error = t(giftError('bad_person')));
    if (places.length && !chosen.length) return (error = t('Please tick at least one place.'));
    busy = true;
    const r = await redeemGift({ code, venues: chosen, wishes: rows, name, contact, note });
    busy = false;
    if (!r.ok) {
      if (['gift_used', 'gift_expired', 'gift_revoked'].includes(r.code)) {
        const again = await loadGift(code);
        if (again.ok) gift = again.gift;
      }
      return (error = t(giftError(r.code)));
    }
    sent = r.redeemed;
    scrollTo(0, 0);
  }

  const stateText = $derived(
    gift?.state === 'redeemed'
      ? t('This voucher has already been redeemed. The request is with me; I get back to you by phone or e-mail.')
      : gift?.state === 'expired'
        ? t('This voucher is not valid any more.')
        : gift?.state === 'revoked'
          ? t('This voucher was taken back.')
          : '',
  );
  const lengthWord = (g) => t('{n} min', { n: g.minutes });
</script>

<div class="pub">
  <header class="pubtop">
    <span class="mark" aria-hidden="true">PG</span><span>{t('Book a time')}</span>
    <small><Lock size={14} aria-hidden="true" />{t('no account needed')}</small>
  </header>
  <main class="pubw">
    {#if gift}
      <div class="coach">
        <span class="av2"><Volleyball size={24} aria-hidden="true" /></span>
        <div>
          <h1>{gift.offer.title}</h1>
          <p>{t('A voucher for you')}</p>
        </div>
      </div>
    {/if}

    {#if loading}
      <p class="muted">{t('Loading…')}</p>
    {:else if !gift}
      <section class="card" role="alert"><h2>{t('Voucher not found')}</h2><p class="muted">{error || t('This link is incomplete. Ask for the link again.')}</p></section>
    {:else if sent}
      <section class="card conf" aria-labelledby="gift-ok-h" data-gift-sent>
        <span class="big-ok" aria-hidden="true"><Check size={36} /></span>
        <h2 id="gift-ok-h">{t('Voucher redeemed')}</h2>
        <p class="wait" role="status">{t('Nothing is booked yet. I look for a court and get back to you.')}</p>
        <dl class="sum">
          <dt>{t('Who')}</dt><dd>{sent.name}</dd>
          <dt>{tn(sent.wishes.length, 'Wish day', 'Wish days')}</dt><dd>{sent.wishes.map(wishText).join(' · ')}</dd>
          {#if sent.venues.length}<dt>{t('Places|venues')}</dt><dd>{sent.venues.join(' · ')}</dd>{/if}
        </dl>
        <p class="muted fine">{t('Please keep your phone or e-mail within reach. I will write to you there.')}</p>
      </section>
    {:else}
      <section class="card ticket" aria-labelledby="gift-h" data-gift>
        <div class="wf-price">
          <small class="cap">{t('Voucher')}</small>
          <h2 id="gift-h">{t('1 tennis lesson')}</h2>
          <span class="muted">{[gift.for ? t('for {name}', { name: gift.for }) : '', gift.typeLabel, gift.persons > 1 ? t('{n} people', { n: gift.persons }) : '', lengthWord(gift)].filter(Boolean).join(' · ')}</span>
          {#if gift.state === 'open'}<small class="muted">{t('Valid until {date}', { date: fmtDate(gift.validUntil) })}</small>{/if}
          {#if gift.message}<p class="msg">«{gift.message}»</p>{/if}
        </div>
        {#if stateText}<p class="wait" role="status" data-gift-state>{stateText}</p>{/if}
      </section>

      {#if gift.state === 'open'}
        <form class="card wf" onsubmit={submit} novalidate data-gift-form aria-labelledby="gf-h">
          <h2 id="gf-h">{t('Redeem voucher')}</h2>
          <p class="muted">{t('Nothing is booked yet. I look for a court first and get back to you as soon as it is booked.')}</p>

          {#if places.length > 1}
            <fieldset class="wf-set">
              <legend>{t('1. Where do you like to play?')}</legend>
              <p class="muted fine">{t('Several places are fine, I book the first one that is free.')}</p>
              <div class="wf-chips">
                {#each places as v (v)}<button type="button" class="wf-chip" aria-pressed={chosen.includes(v)} onclick={() => toggle(v)} data-gift-place>{v}</button>{/each}
              </div>
            </fieldset>
          {:else if places.length === 1}
            <p class="muted"><b>{places[0]}</b></p>
          {/if}

          <fieldset class="wf-set">
            <legend>{places.length > 1 ? t('2. When would you like your lesson?') : t('1. When would you like your lesson?')}</legend>
            <p class="muted fine">{t('I need about 2 weeks to find a court. So the earliest day is {day}.', { day: fmtDay(days[0]) })}</p>
            {#each rows as r, i (i)}
              <div class="wf-day" data-gift-row>
                <label class="wf-l">
                  <span>{rows.length > 1 ? t('Wish day {n}', { n: i + 1 }) : t('Wish day')}</span>
                  <select class="inp" bind:value={r.day} data-gift-day>{#each days as d (d)}<option value={d}>{fmtDay(d)}</option>{/each}</select>
                </label>
                <div class="wf-l" role="group" aria-label={t('Time of day')}>
                  <span>{t('Time of day')}</span>
                  <div class="wf-chips">{#each PARTS as p (p)}<button type="button" class="wf-chip" aria-pressed={r.part === p} onclick={() => (r.part = p)} data-gift-part={p}>{partName(p)}</button>{/each}</div>
                </div>
                {#if rows.length > 1}<button type="button" class="wf-rm" onclick={() => dropRow(i)}><X size={16} aria-hidden="true" />{t('Remove this wish day')}</button>{/if}
              </div>
            {/each}
            {#if rows.length < 2}<button type="button" class="btn wf-add" onclick={addRow} data-gift-add><Plus size={20} aria-hidden="true" />{t('Add a second wish day (optional)')}</button>{/if}
          </fieldset>

          <fieldset class="wf-set">
            <legend>{places.length > 1 ? t('3. How can I reach you?') : t('2. How can I reach you?')}</legend>
            <label class="wf-l"><span>{t('Your name|formal')}</span><input class="inp" bind:value={name} autocomplete="name" maxlength="60" placeholder={t('First and last name')} /></label>
            <label class="wf-l"><span>{t('Phone or e-mail')}</span><input class="inp" bind:value={contact} autocomplete="tel" maxlength="80" placeholder={t('so you can be reached')} /></label>
            <label class="wf-l"><span>{t('Note (optional)')}</span><textarea class="inp" rows="2" maxlength="300" bind:value={note} placeholder={t('e.g. level, wishes, questions')}></textarea></label>
          </fieldset>

          {#if error}<p class="err" role="alert">{error}</p>{/if}
          <button type="submit" class="btn hi go" disabled={busy} data-gift-go><Check size={20} aria-hidden="true" />{t('Redeem voucher')}</button>
          <p class="muted fine">{t('After sending, the voucher is redeemed and cannot be used a second time. I get back to you by phone or e-mail.')}</p>
        </form>
      {/if}
    {/if}
  </main>
</div>

<style>
  :global(body) {
    background: var(--ground, var(--paper-2));
  }
  .pub {
    min-height: 100vh;
  }
  .pubtop {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 60px;
    padding: 0 16px;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
    font-weight: 600;
  }
  .pubtop small {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-left: auto;
    font-weight: 400;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .mark {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--r-2);
    background: var(--ink);
    color: var(--paper);
    font-size: var(--fs-small);
    font-weight: 700;
  }
  .pubw {
    max-width: var(--w-text);
    margin: 0 auto;
    padding: 24px 16px 64px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
  .coach {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .coach h1 {
    margin: 0;
    font-size: var(--fs-section);
  }
  .coach p {
    margin: 2px 0 0;
    color: var(--ink-2);
  }
  .av2 {
    flex: none;
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--hi);
    color: var(--paper);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .ticket {
    display: grid;
    gap: 12px;
  }
  .wf-price {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 16px;
    border-radius: 12px;
    background: var(--hi-soft);
  }
  .wf-price h2 {
    font-size: var(--fs-section);
    color: var(--hi);
  }
  .cap {
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--ink-2);
  }
  .msg {
    margin: 8px 0 0;
    font-style: italic;
    overflow-wrap: break-word;
  }
  .wf {
    display: grid;
    gap: 14px;
  }
  .wf-set {
    border: 0;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 8px;
    min-width: 0;
  }
  legend {
    padding: 0;
    font-weight: 700;
    font-size: var(--fs-body);
    margin-bottom: 2px;
  }
  .wf-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .wf-chip {
    min-height: var(--tap);
    padding: 8px 14px;
    border: 1.5px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .wf-chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--paper);
  }
  .wf-day {
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  .wf-l {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .wf-l span {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .wf-add {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    justify-self: start;
  }
  .wf-rm {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    justify-self: start;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .fine {
    font-size: var(--fs-small);
  }
  .err {
    margin: 0;
    color: var(--bad);
  }
  .go {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: var(--row);
    font-size: var(--fs-sub);
  }
  .conf {
    text-align: center;
  }
  .big-ok {
    display: grid;
    place-items: center;
    width: 72px;
    height: 72px;
    margin: 4px auto 12px;
    border-radius: 50%;
    background: var(--hi);
    color: var(--paper);
  }
  .wait {
    background: var(--warn-soft);
    border-radius: 8px;
    padding: 8px 10px;
    margin: 0;
  }
  .sum {
    display: grid;
    grid-template-columns: auto 1fr;
    margin: 12px 0 0;
    text-align: left;
  }
  .sum dt,
  .sum dd {
    margin: 0;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .sum dt {
    color: var(--ink-2);
  }
  .sum dd {
    text-align: right;
    font-weight: 600;
    overflow-wrap: break-word;
  }
</style>
