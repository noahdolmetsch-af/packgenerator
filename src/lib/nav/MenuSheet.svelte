<script>
  /**
   * «Menü klarer machen, Handy und Computer gleich» (Noah «1-5a» 07.12.2026, docs/decisions/menue-blatt-handy.md): on a phone the button «Menu» in the top bar
   * opens a window with the same list as the sidebar of a computer: every place (in your order), the pages of the place you are in (the tabs, and under the lit
   * tab its pages), «Wetter» and «Ich». The bar at the bottom stays. A tap on a row goes there and closes the window. One map of the app (nav.js), so
   * names and order are the same as on the computer; nothing is written here by hand.
   * place/hash: where you are (the place that opens). due/inbox: the same numbers as on the sidebar.
   */
  import { X, UserRound } from '@lucide/svelte';
  import { menuSide, shownTabs, tabOf, placeHref, sidePlaceOf, subOf, ONE_LEVEL } from '../nav.js';
  import { anp, placeLabel, tabLabel } from '../anpassen.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { t, tn } from '../i18n.svelte.js';
  import { MENU_MORE } from './menumore.js';
  import PlaceIcon from './PlaceIcon.svelte';
  import { dots as dotsNow } from './punkte.svelte.js';

  let { place = null, hash = '#/', due = 0, inbox = 0, onclose = () => {} } = $props();
  let dialog = $state();
  const places = $derived((void anp.v, menuSide()));
  const dots = $derived(dotsNow());
  const lit = $derived(sidePlaceOf(place));
  const dotOf = (key) => (key === 'week' ? dots.week : key === 'trips' ? dots.trips : null);
  const dotTip = (key, d) => (key === 'week' ? tn(d.n, 'Plan: {n} tick open today', 'Plan: {n} ticks open today') : tn(d.n, 'Tours: {n} tour to pack soon', 'Tours: {n} tours to pack soon'));

  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  /** A tap on a link: the window closes, the page changes by the link itself (backClose gives its history entry up when the address changed). */
  const go = () => queueMicrotask(() => dialog?.close());
</script>

<dialog class="sheet from-below ms-sheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={onclose} aria-labelledby="ms-h" data-menu-sheet>
  <div class="vd-head">
    <h2 id="ms-h">{t('Menu')}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <nav class="ms-nav" aria-label={t('Places')}>
    <ul class="ms-places">
      {#each places as p (p.key)}
        {@const on = lit === p.key}
        {@const d = dotOf(p.key)}
        {@const tabs = p.key === 'today' ? [] : (void anp.v, shownTabs(p.key, place === p.key ? hash : ''))}
        {@const tab = on && p.key !== 'today' ? tabOf(p.key, hash) : null}
        <li data-menu-place={p.key}>
          <a class="ms-pa" class:on href={(void anp.v, placeHref(p, lit, hash))} aria-current={on ? 'page' : undefined} onclick={go}>
            <span class="ms-pi"><PlaceIcon place={p.key} size={20} /></span>
            <span class="ms-pn">{placeLabel(p)}</span>
            {#if p.key === 'bikes' && due}<span class="ms-cnt num"><span class="sr">, {t('{n} due', { n: due })}</span><span aria-hidden="true">{due}</span></span>{/if}
            {#if d}<span class="ms-cnt num"><span class="sr">, {dotTip(p.key, d)}</span>{#if p.key === 'week'}<span aria-hidden="true">{d.n}</span>{:else}<span class="ms-dot" aria-hidden="true"></span>{/if}</span>{/if}
          </a>
          {#if on && tabs.length > 1}
            <ul class="ms-tabs">
              {#each tabs as x (x.key)}
                {@const sub = tab === x.key && x.subs?.length > 1 ? subOf(p.key, hash) : null}
                {@const nested = ONE_LEVEL.has(p.key) && tab === x.key && x.chips !== false && x.subs?.length > 1}
                {@const dupe = (s) => s.href === x.href && tabLabel(p.key, s).trim() === tabLabel(p.key, x).trim()}
                <li>
                  <a class="ms-ta" class:cur={tab === x.key && (!nested || !sub || dupe(sub))} href={x.href} aria-current={tab === x.key ? 'page' : undefined} data-menu-tab={x.key} onclick={go}>{tabLabel(p.key, x)}</a>
                  {#if nested}
                    <ul class="ms-subs">
                      {#each x.subs.filter((s) => !dupe(s)) as s (s.key)}
                        <li><a class="ms-sa" class:cur={sub?.key === s.key} href={s.href} aria-current={sub?.key === s.key ? 'page' : undefined} data-menu-sub={s.key} onclick={go}>{tabLabel(p.key, s)}</a></li>
                      {/each}
                    </ul>
                  {/if}
                </li>
              {/each}
            </ul>
          {/if}
        </li>
      {/each}
      <li class="ms-more" data-menu-more-list>
        <p class="ms-mh" id="ms-more">{t('More')}</p>
        <ul aria-labelledby="ms-more">
          {#each MENU_MORE as m (m.key)}
            <li><a class="ms-ta" class:cur={hash === m.href || hash.startsWith(`${m.href}?`) || hash.startsWith(`${m.href}/`)} href={m.href} data-menu-more={m.key} onclick={go}>{t(m.label)}</a></li>
          {/each}
        </ul>
      </li>
      <li class="ms-me" data-menu-place="me">
        <a class="ms-pa" class:on={place === 'me'} href="#/me" aria-current={place === 'me' ? 'page' : undefined} onclick={go}>
          <span class="ms-pi"><UserRound size={20} aria-hidden="true" /></span>
          <span class="ms-pn">{t('Me|place')}<small>{t('Data, Inbox, Help')}</small></span>
          {#if inbox}<span class="ms-cnt num"><span class="sr">, {t('{n} to sort', { n: inbox })}</span><span aria-hidden="true">{inbox}</span></span>{/if}
        </a>
      </li>
    </ul>
  </nav>
  <div class="vd-foot">
    <button type="button" class="ms-close" onclick={() => dialog.close()}>{t('Close')}</button>
  </div>
</dialog>

<style>
  .ms-sheet {
    max-width: 420px;
  }
  .vd-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .vd-head h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .ib {
    display: inline-grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }
  .ms-nav ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ms-places {
    display: grid;
    gap: 2px;
    margin-top: 6px;
  }
  .ms-pa {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    padding: 0 12px;
    border-radius: var(--r-ctl);
    color: var(--ink);
    font: 600 var(--fs-body) var(--font-body);
    text-decoration: none;
  }
  .ms-pa.on {
    background: var(--hi-soft);
  }
  .ms-pa:hover,
  .ms-pa:focus-visible {
    background: var(--paper-2, var(--ground));
  }
  .ms-pi {
    display: inline-grid;
    place-items: center;
    flex: none;
  }
  .ms-pn {
    flex: 1;
    display: grid;
  }
  .ms-pn small {
    color: var(--ink-2);
    font: 400 var(--fs-small) var(--font-body);
  }
  .ms-cnt {
    display: inline-grid;
    place-items: center;
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    border-radius: 999px;
    background: var(--hi-soft);
    color: var(--hi);
    font: 600 var(--fs-small) var(--font-body);
  }
  .ms-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--hi);
  }
  .ms-tabs {
    margin: 0 0 6px 22px;
    padding-left: 12px;
    border-left: 2px solid var(--line);
  }
  .ms-ta,
  .ms-sa {
    display: flex;
    align-items: center;
    min-height: var(--row);
    padding: 0 12px;
    border-radius: var(--r-ctl);
    color: var(--ink-2);
    font: 500 var(--fs-body) var(--font-body);
    text-decoration: none;
  }
  .ms-sa {
    min-height: var(--tap);
    padding-left: 24px;
    font-size: var(--fs-small);
  }
  .ms-ta.cur,
  .ms-sa.cur {
    color: var(--ink);
    font-weight: 700;
  }
  .ms-ta:hover,
  .ms-sa:hover,
  .ms-ta:focus-visible,
  .ms-sa:focus-visible {
    background: var(--paper-2, var(--ground));
  }
  .ms-more {
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid var(--line);
  }
  .ms-mh {
    margin: 4px 12px 2px;
    color: var(--ink-2);
    font: 600 var(--fs-small) var(--font-body);
    text-transform: none;
  }
  .ms-me {
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid var(--line);
  }
  /* «Close» is the main button of the window: it stays in the foot while the list scrolls */
  .ms-close {
    width: 100%;
    min-height: var(--tap);
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: transparent;
    color: var(--ink);
    font: 600 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
</style>
