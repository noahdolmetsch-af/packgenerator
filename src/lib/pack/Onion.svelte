<script>
  import { suggest, watchSuggest } from '../clear/suggest.svelte.js';
  /**
   * v0.42.0 (Noah, picture draft B, answers 2-5, 12): the onion check, one quiet line under the
   * weather in Plan's conditions card; a tap opens it. Each layer and zone shows ✓ or a quiet gap;
   * a gap offers the best owned item ("+ Leg warmers"). Below, the temperature kit that fits the
   * coldest riding hour: one tap adds its missing items. Every add goes through Pack's change()
   * (one Undo) and shows a toast with Undo. Rules: wardrobe.js onionCheck, chooseKit, kitPlan.
   */
  import { Layers, Check, Circle, ChevronRight, ChevronDown, Plus, ArrowLeftRight, Star } from '@lucide/svelte';
  import { t, tn, nameOf, locale } from '../i18n.svelte.js';
  import { tempRange, ZONES, LAYERS, WAIT_CHOICES } from '../wardrobe.js';
  import Seg from '../ui/Seg.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';

  // Einzelidee 21 «Zu viel an derselben Stelle»: twice = pieces with the same task (einzeln/material.js twiceOf);
  // the check asks what for: both on purpose (ontwiceok) or one stays at home (onremove, with Undo).
  // Touren-Ideen 42: wait (minutes standing still on the way), chill (the degrees it counts colder), onwait(m)
  let { check, kit = null, plan = null, offset = 0, wait = 0, chill = 0, onwait = null, itemsById = {}, added = [], kitAdded = null, onadd, onkit, twice = [], ontwiceok = null, onremove = null, onswap = null, moments = [], moment = 'cold', onmoment = null } = $props();
  const waitName = (m) => (m ? (m >= 60 ? t('{n} h', { n: m / 60 }) : t('{n} min', { n: m })) : t('None|wait'));

  let open = $state(false);
  const fresh = $derived(new Set(added));
  const tr = (s, v) => t(s, v);
  const range = (k) => tempRange(k.minC, k.maxC, tr);
  const summary = $derived([check.gaps ? tn(check.gaps, 'Onion: {n} gap', 'Onion: {n} gaps') : t('Onion: fits'), twice.length ? tn(twice.length, '{n} maybe twice', '{n} maybe twice') : ''].filter(Boolean).join(' · '));
  const placeName = (g) => [t(ZONES.find((z) => z.key === g.zone)?.name ?? g.zone), t(LAYERS.find((l) => l.key === g.layer)?.name ?? g.layer)].join(' · ');
  // Kleiderschrank (Noah 21.11.2026 «1-5a 4b»): the coldest riding hour, or the morning or the midday of the first day
  const momentName = (m) => (m.key === 'morning' ? t('Morning {c}°', { c: m.c }) : t('Midday {c}°', { c: m.c }));
  const when = $derived.by(() => {
    if (check.from === 'at') return check.moment === 'morning' ? t('morning {c} °C', { c: check.real }) : t('midday {c} °C', { c: check.real });
    if (check.from !== 'hour' || !check.date) return t('lowest {c} °C', { c: check.real });
    const day = new Date(`${check.date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short' });
    return t('coldest riding hour {c} °C ({day}, {h} h)', { c: check.real, day, h: check.hour });
  });
  const gapText = (r) => {
    if (r.rain) return t('rain from {n} %: nothing waterproof on the list', { n: check.pct ?? 30 });
    if (r.items.length) return t('{names}: too light for {c} °C', { names: r.items.map(nameOf).join(' · '), c: check.c });
    return r.below ? t('{zone} below {n} °C: nothing packed', { zone: t(r.name), n: r.below }) : t('nothing packed');
  };
  // Zwiebel einlegen (Noah 21.11.2026 «4b»): one tap puts the best owned piece into every gap; it stays a suggestion
  // (one Undo, every piece can be taken out again).
  const fixes = $derived([...new Map(check.rows.filter((r) => !r.ok && r.fix).map((r) => [r.fix.id, r.fix])).values()]);
  watchSuggest();
</script>

<!-- Paket Q #361: off when «Clothing for the weather» is switched off under Me › Appearance -->
{#if suggest.on.weather}
<div class="onion">
  <button type="button" class="oline" aria-expanded={open} aria-controls="onion-rows" onclick={() => (open = !open)}>
    <Layers size={20} aria-hidden="true" /><span class="s">{summary}</span>
    {#if open}<ChevronDown size={20} aria-hidden="true" />{:else}<ChevronRight size={20} aria-hidden="true" />{/if}
  </button>
  {#if fixes.length && onadd}
    <button type="button" class="btn sm fill" data-onion-fill onclick={() => onadd(fixes.map((f) => f.id), fixes.map((f) => nameOf(f)).join(', '))}><Plus size={16} aria-hidden="true" />{tn(fixes.length, 'Fill the gap: {n} piece in', 'Fill the gaps: {n} pieces in')}</button>
  {/if}
  {#if open}
    <div id="onion-rows">
      <ul class="orows">
        {#each check.rows as r (r.key)}
          <li class:fresh={r.items.some((i) => fresh.has(i.id))}>
            <span class="ic" class:ok={r.ok}>{#if r.ok}<Check size={20} aria-label={t('covered')} />{:else}<Circle size={16} aria-label={t('gap')} />{/if}</span>
            <b class="nm">{t(r.name)}</b>
            <span class="what">
              {#if r.ok}
                {#if !r.items.length}{t('not needed')}{:else if onswap}
                  {#each r.items as i (i.id)}
                    <span class="pc"><span class="pn">{nameOf(i)}{#if fresh.has(i.id)}<i class="badge">{t('new')}</i>{/if}</span><button type="button" class="swp" data-onion-swap={i.id} aria-label={t('Swap {name}', { name: nameOf(i) })} onclick={() => onswap(i)}><ArrowLeftRight size={20} aria-hidden="true" /></button></span>
                  {/each}
                {:else}
                  {r.items.map((i) => nameOf(i)).join(' · ')}{#each r.items.filter((i) => fresh.has(i.id)) as i (i.id)}<i class="badge">{t('new')}</i>{/each}
                {/if}
              {:else}
                <span class="gap">{gapText(r)}</span>
                {#if onswap}{#each r.items as i (i.id)}<button type="button" class="btn sm add" data-onion-swap={i.id} onclick={() => onswap(i)}><ArrowLeftRight size={16} aria-hidden="true" />{t('Swap {name}', { name: nameOf(i) })}</button>{/each}{/if}
                {#if r.fix}<button type="button" class="btn sm add" onclick={() => onadd([r.fix.id], nameOf(r.fix))}><Plus size={16} aria-hidden="true" />{t('{name} in', { name: nameOf(r.fix) })}</button>{#if r.fix.favorite}<small class="fav" data-onion-fav><Star size={14} class="ic-in" aria-hidden="true" /> {t('Your favourite')}</small>{/if}{/if}
              {/if}
            </span>
          </li>
        {/each}
      </ul>
      {#if twice.length}
        <!-- Impeccable Kleider 29.12.2026 F5 (Noah «4a»): the questions wait in one closed line, the list is not longer for them -->
        <details class="twfold" data-onion-twice-fold>
        <KlappZeile>{tn(twice.length, '{n} maybe twice', '{n} maybe twice')}</KlappZeile>
        <ul class="twice" data-onion-twice>
          {#each twice as g (g.key)}
            <li>
              <p class="tq"><b>{t('Same task twice')}</b> · {placeName(g)}: {g.items.map((i) => nameOf(i)).join(' · ')}</p>
              <p class="meta">{t('What for? A spare on purpose, or one stays at home.')}</p>
              <span class="tacts">
                {#if ontwiceok}<button type="button" class="btn sm" onclick={() => ontwiceok(g.key)} data-twice-ok>{t('Both on purpose')}</button>{/if}
                {#if onremove}{#each g.items as i (i.id)}<button type="button" class="btn sm" onclick={() => onremove(i.id, nameOf(i))}>{t('{name} stays home', { name: nameOf(i) })}</button>{/each}{/if}
              </span>
            </li>
          {/each}
        </ul>
        </details>
      {/if}
      {#if onmoment && moments.length}
        <div class="wait" data-onion-moment>
          <p class="meta" id="onion-moment-h">{t('The onion for')}</p>
          <Seg small full={false} labelledby="onion-moment-h" options={[{ key: 'cold', name: t('Coldest moment') }, ...moments.map((m) => ({ key: m.key, name: momentName(m) }))]} value={moment} onchange={onmoment} />
        </div>
      {/if}
      {#if onwait}
        <div class="wait" data-onion-wait>
          <p class="meta" id="onion-wait-h">{t('Standing still on the way (platform, photos, breaks)')}</p>
          <Seg small full={false} labelledby="onion-wait-h" options={WAIT_CHOICES.map((m) => ({ key: String(m), name: waitName(m) }))} value={String(WAIT_CHOICES.includes(wait) ? wait : 0)} onchange={(k) => onwait(Number(k))} />
          {#if chill}<p class="meta">{t('Counts {n} °C colder, because you stand still.', { n: chill })}</p>{/if}
        </div>
      {/if}
      {#if kit && plan && plan.items.length}
        <div class="kit">
          {#if plan.add.length}
            <button type="button" class="btn sm kbtn" onclick={() => onkit(kit)}><Plus size={16} aria-hidden="true" />{t('Kit {range} in', { range: range(kit) })}</button>
            <p class="meta">{kit.name} · {tn(plan.items.length, '{n} item', '{n} items')}, {t('{n} already in', { n: plan.have.length })} · {when}{offset ? ` · ${t('borders {n} °C', { n: offset > 0 ? `+${offset}` : offset })}` : ''}</p>
          {:else}
            <span class="kdone"><Check size={16} aria-hidden="true" />{t('Kit {range} is in', { range: range(kit) })}</span>
            <p class="meta">{#if kitAdded?.key === kit.key && kitAdded.ids.length}{t('added: {names}', { names: kitAdded.ids.map((id) => (itemsById[id] ? nameOf(itemsById[id]) : id)).join(', ') })}{:else}{kit.name} · {when}{/if}</p>
          {/if}
        </div>
      {:else}
        <p class="meta">{when}</p>
      {/if}
    </div>
  {/if}
</div>
{/if}

<style>
  .fav {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fill {
    margin: 6px 0 0;
  }
  .twice {
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
  }
  .twice li {
    display: grid;
    gap: 4px;
    padding: 8px 4px;
    border-top: 1px solid var(--line);
  }
  .tq {
    margin: 0;
    overflow-wrap: break-word;
  }
  .tacts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .onion {
    margin: 2px 6px 0;
    border-top: 1px solid var(--line);
  }
  .oline {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--tap-m);
    padding: 4px 4px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 var(--fs-body)/1.25 var(--font-body);
    text-align: left;
    cursor: pointer;
  }
  .oline :global(svg) {
    color: var(--ink-3);
    flex: none;
  }
  .oline .s {
    flex: 1;
    min-width: 0;
  }
  .wait {
    display: grid;
    gap: 4px;
    margin: 8px 4px 0;
  }
  .wait .meta {
    margin: 0;
  }
  .orows {
    list-style: none;
    margin: 0 4px;
    padding: 0;
  }
  .orows li {
    display: grid;
    grid-template-columns: 26px minmax(4.5em, auto) minmax(0, 1fr);
    align-items: start;
    gap: 4px 10px;
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .orows li.fresh {
    box-shadow: inset 3px 0 0 var(--ok);
    padding-left: 4px;
  }
  .ic {
    display: inline-grid;
    place-items: center;
    height: 22px;
    color: var(--ink-3);
  }
  .ic.ok {
    color: var(--ok);
  }
  .nm {
    font-weight: 600;
  }
  .what {
    min-width: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .gap {
    display: block;
  }
  .add {
    margin-top: 6px;
    min-height: var(--tap);
    max-width: 100%;
    overflow-wrap: break-word;
    text-align: left;
  }
  .pc {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .pn {
    flex: 1 1 auto;
    min-width: 0;
    text-align: start;
  }
  .swp {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -8px -6px -8px 0;
    border: 0;
    border-radius: 99px;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .badge {
    font-style: normal;
    font-size: var(--fs-tiny);
    font-weight: 600;
    margin-left: 6px;
    padding: 1px 8px;
    border-radius: 99px;
    background: var(--paper-2);
    color: var(--ink-2);
    border: 1px solid var(--line);
  }
  .kit {
    margin: 0 4px;
    padding: 10px 0 4px;
    border-top: 1px solid var(--line);
  }
  .kbtn {
    min-height: var(--tap);
    border-radius: 99px;
  }
  .kdone {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 99px;
    color: var(--ink-2);
    font-weight: 500;
  }
  .kdone :global(svg) {
    color: var(--ok);
  }
  .meta {
    margin: 6px 0 4px;
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  #onion-rows > .meta {
    margin: 4px 4px 8px;
  }
</style>
