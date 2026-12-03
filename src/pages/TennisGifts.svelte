<script>
  /**
   * Ich › Tennis › Gutscheine (#/me/tennis/gifts; Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): give a tennis
   * lesson as a voucher. Noah makes it (for whom, until when, a short message), sends the link himself (WhatsApp, copy),
   * and the person opens it without the app, redeems it once and wishes a day and a time of day. The request comes
   * here first: Noah looks for a court, enters the time he booked and writes back; the app sends nothing itself.
   * The secret code stays on this device (settings «booking.gifts», also in the backup), the server keeps only its hash.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import TennisTabs from '../lib/booking/TennisTabs.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { backClose } from '../lib/ui/backclose.js';
  import { askDelete } from '../lib/ui/ask.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { t, tn } from '../lib/i18n.svelte.js';
  import { localDay } from '../lib/localday.js';
  import { OFFERS_KEY } from '../lib/booking/client.js';
  import { dayOf, timeOf } from '../lib/booking/model.js';
  import {
    GIFTS_KEY, createGift, answerGift, revokeGift, removeGift, allGifts, mergeGifts, groupGifts, giftError, giftUrl, giftMessage, whatsappHref, bookedMessage, otherDayMessage, messageHref,
    defaultValidUntil, fmtDay, fmtDate, wishText, daysTo, partName,
  } from '../lib/booking/gift.js';
  import { Gift, X, Plus, Copy, Send, Check } from '@lucide/svelte';
  import '../lib/ich/ich.css';
  import '../lib/bikes/velo-dlg.css';

  const today = localDay();
  const offersQ = liveQuery(async () => (await db.settings.get(OFFERS_KEY))?.value ?? []);
  const giftsQ = liveQuery(async () => (await db.settings.get(GIFTS_KEY))?.value ?? []);
  const offers = $derived(($offersQ ?? []).filter((e) => (e.offer?.kind ?? 'tennis') === 'tennis'));
  const local = $derived($giftsQ ?? []);
  const ready = $derived($offersQ !== undefined && $giftsQ !== undefined);

  /* what the server says (only while the page is open) */
  let served = $state({ gifts: [], fetched: [] });
  let loadedKey = '';
  const reload = async () => {
    const all = (await db.settings.get(OFFERS_KEY))?.value ?? [];
    const mine = (await db.settings.get(GIFTS_KEY))?.value ?? [];
    served = await allGifts(all, mine);
  };
  $effect(() => {
    if (!ready) return;
    const key = local.map((g) => g.id).join(',');
    if (key === loadedKey) return;
    loadedKey = key;
    reload();
  });
  const list = $derived(mergeGifts(local, served.gifts, served.fetched));
  const groups = $derived(groupGifts(list));
  const offerOf = (g) => offers.find((o) => o.id === g.offerId) ?? null;
  const title = (g) => g.occasion || (g.for ? t('Voucher for {name}', { name: g.for }) : t('Voucher'));

  async function writeLocal(fn) {
    const cur = (await db.settings.get(GIFTS_KEY))?.value ?? [];
    await db.settings.put({ key: GIFTS_KEY, value: JSON.parse(JSON.stringify(fn(cur))) });
  }

  /* ---------- new voucher ---------- */
  let dlg = $state();
  let sheet = $state(null); // { kind: 'new' | 'link' | 'book' | 'reply', ... }
  let error = $state('');
  let busy = $state(false);
  let copied = $state('');
  $effect(() => {
    if (sheet && dlg && !dlg.open) dlg.showModal();
  });
  const close = () => dlg?.close();

  function openNew() {
    error = '';
    const first = offers[0];
    sheet = { kind: 'new', offerId: first?.id ?? '', occasion: '', for: '', type: first?.offer.types?.[0]?.key ?? '', persons: 1, validUntil: defaultValidUntil(today), message: '' };
  }
  const draftOffer = $derived(sheet?.kind === 'new' ? offers.find((o) => o.id === sheet.offerId) : null);
  $effect(() => {
    // another offer: its first kind
    if (sheet?.kind === 'new' && draftOffer && !draftOffer.offer.types.some((x) => x.key === sheet.type)) sheet.type = draftOffer.offer.types[0]?.key ?? '';
  });

  async function create(e) {
    e.preventDefault();
    if (busy || !draftOffer) return;
    error = '';
    if (!sheet.validUntil || sheet.validUntil < today) return (error = t(giftError('bad_gift')));
    busy = true;
    const r = await createGift(draftOffer.id, draftOffer.owner, { for: sheet.for, message: sheet.message, type: sheet.type, persons: sheet.persons, validUntil: sheet.validUntil });
    busy = false;
    if (!r.ok) return (error = t(giftError(r.code)));
    const entry = { id: r.gift.id, offerId: draftOffer.id, code: r.code, occasion: sheet.occasion.trim().slice(0, 60), for: r.gift.for, message: r.gift.message, typeLabel: r.gift.typeLabel, validUntil: r.gift.validUntil, created: r.gift.created };
    await writeLocal((cur) => [...cur, entry]);
    sheet = { kind: 'link', gift: { ...entry, state: 'open' } };
  }

  /* ---------- the link and the message ---------- */
  const message = (g) => giftMessage(g, giftUrl(g.code));
  async function copyLink(g) {
    try {
      await navigator.clipboard.writeText(giftUrl(g.code));
      copied = t('Link copied.');
    } catch {
      copied = giftUrl(g.code);
    }
  }
  const openLink = (g) => ((error = ''), (copied = ''), (sheet = { kind: 'link', gift: g }));

  /* ---------- the request: enter the time, write back ---------- */
  function openBook(g) {
    error = '';
    const w = g.redeemed.wishes[0];
    sheet = { kind: 'book', gift: g, day: w.day, time: w.part === 'am' ? '10:00' : w.part === 'pm' ? '15:00' : '18:00', venue: g.redeemed.venues[0] ?? '' };
  }
  async function saveBooked(e) {
    e.preventDefault();
    if (busy) return;
    error = '';
    if (!sheet.day || !sheet.time) return (error = t('Please enter the day and the time.'));
    const g = sheet.gift;
    const o = offerOf(g);
    if (!o) return (error = t(giftError('unauthorized')));
    busy = true;
    const at = `${sheet.day}T${sheet.time}`;
    const r = await answerGift(o.id, o.owner, g.id, at, sheet.venue);
    busy = false;
    if (!r.ok) return (error = t(giftError(r.code)));
    await reload();
    sheet = { kind: 'reply', gift: g, text: bookedMessage({ name: g.redeemed.name, at, venue: sheet.venue }) };
  }

  /* ---------- take back, give back, delete ---------- */
  async function revoke(g, revoked) {
    const o = offerOf(g);
    if (!o) return (error = t(giftError('unauthorized')));
    const r = await revokeGift(o.id, o.owner, g.id, revoked);
    if (!r.ok) return (error = t(giftError(r.code)));
    await reload();
    close();
    if (revoked) offerDone(t('Voucher taken back. The link no longer works.'), async () => (await revokeGift(o.id, o.owner, g.id, false), reload()));
  }
  async function remove(g) {
    const o = offerOf(g);
    const answer = await askDelete({
      title: t('Delete this voucher?'),
      text: g.state === 'booked' || g.state === 'redeemed' ? t('The voucher and the name and contact of the person are deleted from the server. This cannot be undone.') : t('The voucher is deleted and its link no longer works. This cannot be undone.'),
      label: t('Delete'),
    });
    if (answer !== 'delete') return;
    if (o) {
      const r = await removeGift(o.id, o.owner, g.id);
      if (!r.ok && r.code !== 'not_found') return (error = t(giftError(r.code)));
    }
    await writeLocal((cur) => cur.filter((x) => x.id !== g.id));
    close();
    offerDone(t('Voucher deleted.'));
  }

  const stateText = (g) =>
    ({
      open: t('Open · valid until {date}', { date: fmtDate(g.validUntil) }),
      redeemed: t('Redeemed'),
      booked: g.booked ? t('Booked: {when}', { when: `${fmtDay(dayOf(g.booked.at))} · ${timeOf(g.booked.at)}` }) : t('Booked'),
      expired: t('Expired {date}', { date: fmtDate(g.validUntil) }),
      revoked: t('Taken back'),
      gone: t('No longer stored on the server'),
      unknown: t('State unknown (no connection)'),
    })[g.state] ?? '';
  const waitText = (g) => {
    const d = daysTo(today, g.redeemed.wishes[0].day);
    return d > 0 ? tn(d, 'Redeemed on {date} · {n} day until the wish', 'Redeemed on {date} · {n} days until the wish', { date: fmtDate(new Date(g.redeemed.at).toISOString().slice(0, 10)) }) : t('Redeemed on {date} · the wish day has come', { date: fmtDate(new Date(g.redeemed.at).toISOString().slice(0, 10)) });
  };
  const contactHrefOf = (g, text) => messageHref(g.redeemed.contact, text);
</script>

<div class="ich-page gi">
  <VeloHead crumbs={[{ label: t('Me|place'), href: '#/me' }, { label: t('Tennis'), href: '#/me/tennis' }]} title={t('Vouchers')} sub={t('Give a tennis lesson. Whoever opens the link wishes a day and a time of day. You book the court and answer.')} />
  <TennisTabs current="gifts" />

  {#if ready && !offers.length}
    <Empty icon={Gift} text={t('A voucher belongs to an offer, and you have none yet. Make an offer first, then come back here.')} action={{ label: t('To your offers'), href: '#/me/tennis' }} />
  {:else if ready && !list.length}
    <Empty icon={Gift} text={t('No vouchers yet. Make one, send the link, and the request lands here.')} action={{ label: t('New voucher'), onclick: openNew }} action2={{ label: t('To your offers'), href: '#/me/tennis' }} />
  {:else if ready}
    {#if groups.requests.length}
      <section class="card" aria-labelledby="gi-req-h" data-gift-requests>
        <div class="gi-wh"><h2 id="gi-req-h">{t('Redeemed: find a court')}</h2><small class="muted">{tn(groups.requests.length, '{n} open', '{n} open')}</small></div>
        <p class="muted">{t('Book the court first, then enter the time. You write to the person yourself.')}</p>
        <ul class="gi-list">
          {#each groups.requests as g (g.id)}
            <li class="gi-req" data-gift-request>
              <b>{g.redeemed.name}</b>
              <small>{g.redeemed.contact}</small>
              <small><b>{title(g)}</b> · {g.typeLabel} · {t('{n} min', { n: g.minutes })}</small>
              {#each g.redeemed.wishes as w, i (w.day)}<small>{i ? t('Second wish') : t('Wish')}: {wishText(w)}</small>{/each}
              {#if g.redeemed.venues.length}<small>{t('Places to choose from')}: {g.redeemed.venues.join(' · ')}</small>{/if}
              {#if g.redeemed.note}<small>{t('Note')}: {g.redeemed.note}</small>{/if}
              <small>{waitText(g)}</small>
              <div class="gi-act">
                <button type="button" class="btn hi" onclick={() => openBook(g)} data-gift-book>{t('Enter the time')}</button>
                {#if contactHrefOf(g, otherDayMessage({ name: g.redeemed.name }))}<a class="btn" href={contactHrefOf(g, otherDayMessage({ name: g.redeemed.name }))} data-gift-other>{t('Another day')}</a>{/if}
              </div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <section class="card" aria-labelledby="gi-all-h" data-gift-list>
      <div class="gi-wh"><h2 id="gi-all-h">{t('Your vouchers')}</h2><button type="button" class="btn sm" onclick={openNew} data-gift-new><Plus size={16} aria-hidden="true" />{t('New voucher')}</button></div>
      {#if error && !sheet}<p class="err" role="alert">{error}</p>{/if}
      <ul class="gi-list">
        {#each [...groups.open, ...groups.requests, ...groups.done] as g (g.id)}
          <li><button type="button" class="gi-row" onclick={() => openLink(g)} data-gift-row>
            <span><b>{title(g)}</b><small>{[g.redeemed ? g.redeemed.name : g.for ? t('for {name}', { name: g.for }) : '', g.typeLabel, stateText(g)].filter(Boolean).join(' · ')}</small></span>
          </button></li>
        {/each}
      </ul>
    </section>
  {/if}
</div>

{#if sheet}
  <dialog class="sheet vdlg gi-sheet" bind:this={dlg} use:backClose={close} onclose={() => ((sheet = null), (error = ''))} aria-labelledby="gi-sh" data-gift-sheet={sheet.kind}>
    {#if sheet.kind === 'new'}
      <form onsubmit={create}>
        <div class="vd-head">
          <div class="vd-t"><h2 id="gi-sh">{t('New voucher')}</h2></div>
          <button type="button" class="vd-x" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
        </div>
        {#if offers.length > 1}
          <label class="lbl" for="gi-offer">{t('Offer')}</label>
          <select id="gi-offer" class="inp" bind:value={sheet.offerId}>{#each offers as o (o.id)}<option value={o.id}>{o.offer.title}</option>{/each}</select>
        {/if}
        <label class="lbl" for="gi-occ">{t('Occasion (only you see it)')}</label>
        <input id="gi-occ" class="inp" bind:value={sheet.occasion} maxlength="60" autocomplete="off" placeholder={t('e.g. Birthday Lea')} />
        <label class="lbl" for="gi-for">{t('For whom? (stands on the voucher, optional)')}</label>
        <input id="gi-for" class="inp" bind:value={sheet.for} maxlength="40" autocomplete="off" placeholder={t('e.g. Lea')} />
        {#if draftOffer}
          <label class="lbl" for="gi-type">{t('Kind')}</label>
          <select id="gi-type" class="inp" bind:value={sheet.type}>{#each draftOffer.offer.types as x (x.key)}<option value={x.key}>{x.label} · {t('{n} min', { n: draftOffer.offer.minutes })}</option>{/each}</select>
        {/if}
        <label class="lbl" for="gi-persons">{t('People')}</label>
        <select id="gi-persons" class="inp" bind:value={sheet.persons}>{#each [1, 2, 3, 4] as n (n)}<option value={n}>{n}</option>{/each}</select>
        <label class="lbl" for="gi-until">{t('Valid until')}</label>
        <input id="gi-until" type="date" class="inp" bind:value={sheet.validUntil} min={today} />
        <label class="lbl" for="gi-msg">{t('Personal message (optional)')}</label>
        <textarea id="gi-msg" class="inp" rows="3" maxlength="300" bind:value={sheet.message} placeholder={t('e.g. Happy birthday! Have fun playing tennis.')}></textarea>
        <p class="muted">{t('The link is secret and hardly guessable. Whoever has it can redeem the voucher, once. Nothing is paid in the app: whether you give it or sell it, you settle outside.')}</p>
        {#if error}<p class="err" role="alert">{error}</p>{/if}
        <div class="vd-foot">
          <button type="button" class="btn" onclick={close}>{t('Cancel')}</button>
          <button type="submit" class="btn hi" disabled={busy} data-gift-create>{t('Create voucher')}</button>
        </div>
      </form>
    {:else if sheet.kind === 'link'}
      {@const g = sheet.gift}
      {@const sendable = g.code && g.state === 'open'}
      <div class="gi-body">
        <div class="vd-head">
          <div class="vd-t"><h2 id="gi-sh">{title(g)}</h2><p class="vd-sub">{[g.typeLabel, stateText(g)].filter(Boolean).join(' · ')}</p></div>
          <button type="button" class="vd-x" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
        </div>
        {#if g.redeemed}
          <p><b>{g.redeemed.name}</b> · {g.redeemed.contact}</p>
          <p class="muted">{g.redeemed.wishes.map(wishText).join(' · ')}{g.redeemed.venues.length ? ` · ${g.redeemed.venues.join(' / ')}` : ''}</p>
        {/if}
        {#if sendable}
          <p class="muted">{t('Send the link to the person now.')}</p>
          <p class="gi-link" data-gift-link>{giftUrl(g.code)}</p>
          <h3 class="gi-h3">{t('Prepared message')}</h3>
          <p class="gi-msg" data-gift-message>{message(g)}</p>
          <p class="muted">{t('The app sends nothing. The link is also here later, in «Your vouchers».')}</p>
        {:else if g.noLink}
          <p class="muted">{t('This voucher was made on another device. Its link is only there (or in a backup from there).')}</p>
        {/if}
        {#if copied}<p class="muted" role="status">{copied}</p>{/if}
        {#if error}<p class="err" role="alert">{error}</p>{/if}
        <p class="gi-quiet">
          {#if g.state === 'open'}<button type="button" class="gi-q" onclick={() => revoke(g, true)}>{t('Take the voucher back')}</button>{/if}
          {#if g.state === 'revoked'}<button type="button" class="gi-q" onclick={() => revoke(g, false)}>{t('Valid again')}</button>{/if}
          <button type="button" class="gi-q gi-red" onclick={() => remove(g)}>{t('Delete')}</button>
        </p>
        <div class="vd-foot">
          {#if g.state === 'redeemed'}
            <button type="button" class="btn hi" onclick={() => openBook(g)}>{t('Enter the time')}</button>
          {:else if sendable}
            <a class="btn hi" href={whatsappHref(message(g))} target="_blank" rel="noopener" data-gift-whatsapp><Send size={20} aria-hidden="true" />{t('Send via WhatsApp')}</a>
            <button type="button" class="btn" onclick={() => copyLink(g)} data-gift-copy><Copy size={20} aria-hidden="true" />{t('Copy link')}</button>
          {:else}
            <button type="button" class="btn hi" onclick={close}>{t('Done')}</button>
          {/if}
        </div>
      </div>
    {:else if sheet.kind === 'book'}
      <form onsubmit={saveBooked}>
        <div class="vd-head">
          <div class="vd-t"><h2 id="gi-sh">{t('Enter the time')}</h2><p class="vd-sub">{sheet.gift.redeemed.name} · {sheet.gift.redeemed.wishes.map(wishText).join(' · ')}</p></div>
          <button type="button" class="vd-x" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
        </div>
        <p class="muted">{t('The court is booked? Enter the day and time. Then the message to the person is ready.')}</p>
        <label class="lbl" for="gi-bday">{t('Day')}</label>
        <input id="gi-bday" type="date" class="inp" bind:value={sheet.day} />
        <label class="lbl" for="gi-btime">{t('Time')}</label>
        <input id="gi-btime" type="time" class="inp" bind:value={sheet.time} />
        <label class="lbl" for="gi-bvenue">{t('Place')}</label>
        <input id="gi-bvenue" class="inp" bind:value={sheet.venue} maxlength="60" list="gi-venues" />
        <datalist id="gi-venues">{#each offerOf(sheet.gift)?.offer.venues ?? [] as v (v)}<option value={v}></option>{/each}</datalist>
        {#if error}<p class="err" role="alert">{error}</p>{/if}
        <div class="vd-foot">
          <button type="button" class="btn" onclick={close}>{t('Cancel')}</button>
          <button type="submit" class="btn hi" disabled={busy} data-gift-save>{t('Save and prepare message')}</button>
        </div>
      </form>
    {:else if sheet.kind === 'reply'}
      <div class="gi-body">
      <div class="vd-head">
        <div class="vd-t"><h2 id="gi-sh">{t('Booked. Now write:')}</h2><p class="vd-sub">{sheet.gift.redeemed.name}</p></div>
        <button type="button" class="vd-x" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
      </div>
      <p class="gi-msg" data-gift-reply>{sheet.text}</p>
      <p class="muted">{t('The app sends nothing. Copy the text or open your message app.')}</p>
      <div class="vd-foot">
        {#if contactHrefOf(sheet.gift, sheet.text)}<a class="btn hi" href={contactHrefOf(sheet.gift, sheet.text)}><Send size={20} aria-hidden="true" />{t('Write')}</a>{/if}
        <button type="button" class="btn" onclick={close}><Check size={20} aria-hidden="true" />{t('Done')}</button>
      </div>
      </div>
    {/if}
  </dialog>
{/if}

<style>
  .gi-wh { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
  .gi-wh h2 { margin: 0; font-size: var(--fs-section); font-weight: 700; }
  .gi-list { list-style: none; margin: 8px 0 0; padding: 0; }
  .gi-list > li + li { border-top: 1px solid var(--line); }
  .gi-req { display: grid; gap: 2px; padding: 12px 0; }
  .gi-req small, .gi-row small { display: block; color: var(--ink-2); }
  .gi-act { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .gi-row { display: flex; width: 100%; text-align: left; background: none; border: 0; padding: 12px 0; color: inherit; font: inherit; cursor: pointer; min-height: var(--tap); }
  .gi-sheet form, .gi-body { display: grid; gap: 8px; }
  .gi-quiet { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 4px 0 0; }
  .gi-q { background: none; border: 0; padding: 0; min-height: var(--tap); color: var(--ink-2); font: inherit; text-decoration: underline; cursor: pointer; }
  .gi-red { color: var(--bad); }
  .gi-link { margin: 0; padding: 10px 12px; border-radius: var(--r-2); background: var(--paper-2); overflow-wrap: break-word; font-size: var(--fs-small); }
  .gi-msg { margin: 0; font-style: italic; white-space: pre-line; overflow-wrap: break-word; }
  .gi-h3 { margin: 8px 0 0; font-size: var(--fs-body); }
  .muted { margin: 0; color: var(--ink-2); }
  .err { margin: 0; color: var(--bad); }
</style>
