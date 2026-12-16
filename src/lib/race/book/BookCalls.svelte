<script>
  /**
   * «Calls» of the book (Noah 13.12.2026 «jetzt»): the 10 most important calls with the reason and the phone, a slip with the questions to ask,
   * and the key stops: places with a long stretch without food before or after, beds from your own list, huts, campsites and the top hotels.
   * Tick what you have called; the ticks stay on this device (next to the book data, not in the backup, not synced).
   */
  import { Phone } from '@lucide/svelte';
  import { callsOf, keyStops, hoursOf } from '../../routenbuch/book.js';
  import { tickQuery, setTick } from '../../routenbuch/bookstore.js';
  import { dateOf, t, num } from '../../i18n.svelte.js';

  let { book, id, start = '' } = $props();
  const tickQ = tickQuery(id);
  const ticks = $derived($tickQ?.data ?? {});
  const top = $derived(callsOf(book));
  const rows = $derived(keyStops(book));
  const fmt = (x) => num(Math.round(x * 10) / 10);
  const call = (p) => String(p.phone ?? '').replace(/[^\d+]/g, '');
  const web = (p) => (/^https?:/.test(p.webs) ? p.webs : `https://${p.webs}`);
  const hours = (p) => {
    const h = hoursOf(p);
    return h.h24 ? t('24 h|buch') : p.hours ? p.hours.slice(0, 60) : t('hours unknown|buch');
  };
  const why = (w) =>
    w.k === 'after' ? t('{n} km without food after it|buch', { n: fmt(w.n) })
    : w.k === 'before' ? t('{n} km without food before it|buch', { n: fmt(w.n) })
    : w.k === 'own' ? t('in your own list|buch')
    : w.k === 'few' ? t('few other beds within 25 km|buch')
    : w.k === 'top' ? t('Top hotel {n}: reserve a room|buch', { n: w.n })
    : w.k === 'sub' ? t('hut or campsite|buch') : '';
</script>

<section class="bk-card" data-bk-calls="top">
  <h2>{t('The 10 most important calls|buch')}</h2>
  <p class="bk-note">{t('In route order. First the five night stops (a room for race week, arrival after 22:00 too), then the hotels in the gaps and two places where nothing else comes for a long time.|buch')}</p>
  {#if top.length}
    <ul class="bk-cl">
      {#each top as p (p.id)}
        <li class="bk-cr" data-bk-call>
          <b class="bk-k">km {fmt(p.km)}</b>
          <div class="bk-m">
            <b>{p.name || p.sub}</b> <small class="bk-sub">{p.sub}</small>
            <span>{p.call}</span>
            {#if p.phone}
              <a class="btn sm" href="tel:{call(p)}"><Phone size={16} aria-hidden="true" /> {p.phone}</a>
            {:else}
              <small class="bk-sub">{t('no number: website|buch')}{#if p.webs}{' · '}<a href={web(p)} target="_blank" rel="noopener noreferrer">{t('Website|buch')}</a>{/if}</small>
            {/if}
          </div>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="bk-note">{t('This book file has no marked calls.|buch')}</p>
  {/if}
  <h3>{t('Questions to ask|buch')}</h3>
  <ol class="bk-q">
    <li>{start ? t('Do you have a room in the night of {d}, free to cancel?|buch', { d: dateOf(start) }) : t('Do you have a room in the race week, free to cancel?|buch')}</li>
    <li>{t('Can I check in after 22:00 (key box, code, reception until when)?|buch')}</li>
    <li>{t('Is there a bike room or a lockable room?|buch')}</li>
    <li>{t('Breakfast from 05:00 or to take away?|buch')}</li>
    <li>{t('Can I wash and dry clothes?|buch')}</li>
    <li>{t('Do you take cards?|buch')}</li>
  </ol>
</section>

<section class="bk-card" data-bk-calls="keys">
  <h2>{t('Key stops|buch')}</h2>
  <p class="bk-note">{t('Places with more than 15 km without food before or after, the top hotels, beds from your own list, huts and campsites. Tick what you have called; it stays on this device.|buch')}</p>
  <ul class="bk-cl">
    {#each rows as r (r.id)}
      <li class="bk-cr" data-bk-key>
        <input type="checkbox" checked={!!ticks[r.id]} onchange={(e) => setTick(id, r.id, e.currentTarget.checked)} aria-label={t('Called: {name}|buch', { name: r.p.name || r.p.sub })} data-bk-tick />
        <b class="bk-k">km {fmt(r.km)}</b>
        <div class="bk-m">
          <b>{r.p.name || t('(no name)|buch')}</b> <small class="bk-sub">{r.p.sub}</small>
          <small class="bk-sub">{why(r.why)} · {hours(r.p)}</small>
          {#if r.p.phone}<a class="btn sm" href="tel:{call(r.p)}"><Phone size={16} aria-hidden="true" /> {r.p.phone}</a>{:else}<small class="bk-sub">{t('no number|buch')}</small>{/if}
        </div>
      </li>
    {/each}
  </ul>
</section>

<style>
  .bk-card { min-width: 0; margin: var(--sp-3) 0; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-3); background: var(--card); }
  h2 { margin: 0 0 var(--sp-2); font-size: var(--fs-h3); }
  h3 { margin: var(--sp-3) 0 var(--sp-1); font-size: var(--fs-body); }
  .bk-note { margin: var(--sp-2) 0; color: var(--ink-3); font-size: var(--fs-small); }
  .bk-cl { margin: 0; padding: 0; list-style: none; }
  .bk-cr { display: flex; align-items: flex-start; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px solid var(--line); min-width: 0; }
  .bk-cr:first-child { border-top: 0; }
  .bk-k { flex: none; min-width: 4.4rem; font-variant-numeric: tabular-nums; }
  .bk-m { display: grid; gap: 2px; flex: 1; min-width: 0; overflow-wrap: break-word; justify-items: start; }
  .bk-sub { color: var(--ink-3); font-size: var(--fs-small); }
  .bk-q { margin: 0; padding-left: 1.2rem; font-size: var(--fs-small); }
  input[type='checkbox'] { flex: none; width: var(--tap-sq); height: var(--tap-sq); margin: 0; }
</style>
