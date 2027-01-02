<script>
  /**
   * Paket P3 «Warum? und Regeln», C «Meist vergessen» (decision 12.10.2026 2a): the top 3 of what was missing
   * on earlier trips of this type (from the debriefs), at the top of Pack. A thing you have in Gear goes on the
   * list with one tap; anything else goes into this trip's evening-before check. Pin keeps a thing on top,
   * × takes it out of the list (with Undo). All of it: Me › Checks per trip type. Rules: lib/checks.js.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { touched } from '../trips.js';
  import { domainOf } from '../domains.js';
  import { FORGOT_KEY, mostForgotten, togglePin, hideForgot, forgotKey, checkOf, checkKey, addCheck } from '../checks.js';
  import { shortDay } from '../trip/checkhints.js';
  import { isSentence, partsIn, swapSource } from './forgotparts.js';
  import { saveFailed } from '../ui/ask.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';
  import { Pin, PinOff, X, Plus, Check, ChevronRight, Undo2 } from '@lucide/svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';

  let { trip, trips = [], debriefs = [], items = [], onadd, onswap = null } = $props();

  const domain = $derived(domainOf(trip));
  const prefsQ = liveQuery(() => db.settings.get(FORGOT_KEY));
  const stdQ = liveQuery(() => db.settings.get(checkKey('eve', domainOf(trip))));
  const prefs = $derived($prefsQ?.value ?? null);
  const list = $derived(mostForgotten(trips, debriefs, domain, { except: trip.id, prefs }));
  const onList = $derived(new Set((trip.entries ?? []).map((e) => e.itemId)));
  const eve = $derived(checkOf(trip, 'eve', $stdQ?.value ?? null));
  const itemOf = (key) => items.find((i) => forgotKey(nameOf(i)) === key || forgotKey(i.name) === key) ?? null;
  const itemsById = $derived(Object.fromEntries(items.map((i) => [i.id, i])));
  // 4.3: a debrief sentence names parts of the wardrobe; each is offered as a tap (add, or swap for the thinner pair).
  const partsOf = (m) => (onadd && isSentence(m.name) ? partsIn(m.name, items, nameOf) : []);
  const inCheck = (name) => eve.some((r) => forgotKey(r.label).includes(forgotKey(name)));
  let undo = $state(null); // { key, name } of the thing just taken out
  // Impeccable Packen (Noah 02.01.2027 «alles a», 5a): closed by default, one line «Most often forgotten: 3 ›»; the list of the packing day starts one screen higher
  let open = $state(false);

  const savePrefs = (fn) => db.settings.put({ key: FORGOT_KEY, value: fn($prefsQ?.value ?? null) }).catch(saveFailed);
  const pin = (m) => savePrefs((v) => togglePin(v, m.key));
  async function hide(m) {
    await savePrefs((v) => hideForgot(v, m.key));
    undo = { key: m.key, name: m.name };
  }
  async function back() {
    const u = undo;
    undo = null;
    if (u) await savePrefs((v) => hideForgot(v, u.key, false));
  }
  async function toCheck(name) {
    try {
      await db.transaction('rw', db.trips, async () => {
        const cur = await db.trips.get(trip.id);
        if (cur) await db.trips.update(trip.id, touched({ eve: addCheck(checkOf(cur, 'eve', $stdQ?.value ?? null), t('Pack {name}', { name })) }));
      });
    } catch (err) {
      saveFailed(err);
    }
  }
</script>

{#if list.length || undo}
  <section class="tp-card fg" aria-labelledby="fg-h" data-forgot>
    <details class="fg-fold" bind:open>
      <KlappZeile data-forgot-toggle>{t('Most often forgotten')}<span class="num">{list.length}</span></KlappZeile>
    <div class="fg-h">
      <h2 id="fg-h" class="sr">{t('Most often forgotten')}</h2>
      <p class="fg-sub">{t('From your debriefs of this trip type')}</p>
      <a class="tp-link fg-all" href={`#/me/checks?${domain}`}>{t('All')}<ChevronRight size={14} aria-hidden="true" /></a>
    </div>
    <ul class="fg-list">
      {#each list as m (m.key)}
        {@const it = itemOf(m.key)}
        <li data-forgot-row={m.name}>
          <span class="fg-m">
            <b>{m.name}{#if m.pinned}{' '}<Pin size={14} aria-label={t('pinned')} />{/if}</b>
            <small>{tn(m.n, 'missing {n} time · debrief of {day}', 'missing {n} times · last debrief {day}', { day: shortDay(m.at) })}</small>
          </span>
          <span class="fg-acts">
            {#if it && onList.has(it.id)}<span class="fg-done"><Check size={16} aria-hidden="true" />{t('on the list')}</span>
            {:else if it && onadd}<button type="button" class="btn sm" onclick={() => onadd(it.id)} data-forgot-add>{t('Onto the list')}</button>
            {:else if inCheck(m.name)}<span class="fg-done"><Check size={16} aria-hidden="true" />{t('in the evening-before check')}</span>
            {:else}<button type="button" class="btn sm" onclick={() => toCheck(m.name)} data-forgot-check><Plus size={16} aria-hidden="true" />{t('To the evening before')}</button>{/if}
            <button type="button" class="fg-ib" aria-pressed={m.pinned} aria-label={m.pinned ? t('Unpin {name}', { name: m.name }) : t('Pin {name}', { name: m.name })} onclick={() => pin(m)} data-forgot-pin>{#if m.pinned}<PinOff size={16} aria-hidden="true" />{:else}<Pin size={16} aria-hidden="true" />{/if}</button>
            <button type="button" class="fg-ib" aria-label={t('Take {name} out of this list', { name: m.name })} onclick={() => hide(m)} data-forgot-hide><X size={16} aria-hidden="true" /></button>
          </span>
          {#if !it}
            {@const parts = partsOf(m)}
            {#if parts.length}
              <span class="fg-parts" data-forgot-parts>
                {#each parts as p (p.item.id)}
                  {@const from = onswap ? swapSource(p.item, trip.entries, itemsById, nameOf) : null}
                  {#if onList.has(p.item.id)}<span class="fg-done"><Check size={16} aria-hidden="true" />{t('{name} is on the list.', { name: nameOf(p.item) })}</span>
                  {:else if from}<button type="button" class="btn sm" onclick={() => onswap(from, p.item.id)} data-forgot-swap>{t('{new} instead of {old}', { new: nameOf(p.item), old: nameOf(itemsById[from]) })}</button>
                  {:else}<button type="button" class="btn sm" onclick={() => onadd(p.item.id)} data-forgot-part><Plus size={16} aria-hidden="true" />{nameOf(p.item)}</button>{/if}
                {/each}
              </span>
            {/if}
          {/if}
        </li>
      {/each}
    </ul>
    </details>
    {#if undo}<p class="fg-undo" role="status"><span>{t('«{name}» is no longer shown.', { name: undo.name })}</span><button type="button" class="tp-link" onclick={back} data-forgot-undo><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button></p>{/if}
  </section>
{/if}

<style>
  .fg {
    margin: 0 0 var(--sp-4);
  }
  .fg-h {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .fg-fold > :global(summary) {
    cursor: pointer;
  }
  .fg-all {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    font-size: var(--fs-small);
  }
  .fg-sub {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fg-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .fg-list li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    padding: 6px 0;
    border-top: 1px solid var(--line);
  }
  .fg-m {
    flex: 1 1 10em;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow-wrap: break-word;
  }
  .fg-m b {
    font-weight: 500;
  }
  .fg-m small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .fg-acts {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-left: auto;
  }
  .fg-parts {
    flex: 1 0 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
  }
  .fg-acts .btn {
    min-height: var(--tap);
  }
  .fg-done {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fg-ib {
    display: grid;
    place-items: center;
    min-width: 44px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .fg-ib[aria-pressed='true'] {
    color: var(--ink);
  }
  .fg-undo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin: 6px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
