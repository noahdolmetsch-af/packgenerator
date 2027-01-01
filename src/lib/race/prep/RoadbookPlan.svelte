<script>
  /**
   * The preview of «Road book» (RoadbookPart.svelte): what was found in the road book, one tick per entry. Draws only; reading and taking over
   * are in the parent. Checkpoints, places, warnings and the lines without km (you may type their km).
   */
  import { POI_KIND } from '../outside.js';
  import { t, tn, num, locale } from '../../i18n.svelte.js';

  let { rb, plan, route, busy = false, scale = $bindable(true), sel = $bindable({}), extra = $bindable({}), take, oncancel } = $props();

  const kindName = (k) => t(POI_KIND[k]?.name ?? 'Other stop');
  const cutText = (c) => {
    if (!c.cutoff?.clock) return '';
    if (!c.cutAt) return t('Cut-off {clock} (the race has no start day yet, so it is not set)', { clock: c.cutoff.clock });
    return t('Cut-off {when}', { when: new Date(c.cutAt).toLocaleString(locale(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) });
  };
  const hoursText = (k) => (k.hours ? `${kindName(k.kind)} ${k.hours}` : k.uncertain ? `${kindName(k.kind)} (${t('opening hours uncertain')})` : kindName(k.kind));
  const count = (a) => a.filter((x) => sel[x.key]).length;
  const total = $derived(count(plan.checkpoints) + count(plan.places) + count(plan.warnings));
</script>

  <section class="rb-plan" data-race-roadbook-plan aria-label={t('Found in the road book')}>
    {#if rb.meta.km}
      <p class="rc-note" data-race-roadbook-meta>
        {t('Road book: {km} km, {hm} m up.', { km: num(rb.meta.km), hm: num(rb.meta.hm ?? 0) })}
        {t('Your route: {km} km.', { km: num(Math.round(route.km * 10) / 10) })}
      </p>
      {#if plan.factor !== 1 || scale === false}
        <label class="rb-row"><input type="checkbox" bind:checked={scale} /> <span>{t('Scale the km of the book to my route (×{f})', { f: num(Math.round((route.km / rb.meta.km) * 1000) / 1000) })}</span></label>
      {/if}
    {/if}

    {#if plan.checkpoints.length}
      <h4 class="rb-h">{t('Checkpoints')}</h4>
      <ul class="rb-list">
        {#each plan.checkpoints as c (c.key)}
          <li class="rb-item"><label class="rb-row"><input type="checkbox" bind:checked={sel[c.key]} /> <span><b>{c.name}</b> · {t('km {km}', { km: num(c.km) })}{#if c.cutoff?.clock}<small> · {cutText(c)}</small>{/if}</span></label></li>
        {/each}
      </ul>
      <p class="rc-note">{t('A checkpoint of the book replaces the end of a sector next to it.')}</p>
    {/if}

    {#if plan.places.length}
      <h4 class="rb-h">{tn(plan.places.length, '{n} place', '{n} places')}</h4>
      <ul class="rb-list">
        {#each plan.places as p (p.key)}
          <li class="rb-item"><label class="rb-row"><input type="checkbox" bind:checked={sel[p.key]} /> <span><b>{p.name}</b> · {t('km {km}', { km: num(p.km) })}{#if p.offKm}{' '}· {t('{n} km off the route', { n: num(p.offKm) })}{/if}<small> · {p.kinds.map(hoursText).join(', ')}</small></span></label></li>
        {/each}
      </ul>
    {/if}

    {#if plan.warnings.length}
      <h4 class="rb-h">{t('Warnings')}</h4>
      <ul class="rb-list">
        {#each plan.warnings as w (w.key)}
          <li class="rb-item"><label class="rb-row"><input type="checkbox" bind:checked={sel[w.key]} /> <span><b>{w.name}</b> · {w.toKm != null ? t('km {from}–{to}', { from: num(w.km), to: num(w.toKm) }) : t('km {km}', { km: num(w.km) })}</span></label></li>
        {/each}
      </ul>
    {/if}

    {#if rb.open.length}
      <h4 class="rb-h">{t('Without km in the book')}</h4>
      <ul class="rb-list">
        {#each rb.open as o (o.key)}
          <li class="rb-item rb-open">
            <span><b>{o.name}</b><small> · {o.text.length > 110 ? `${o.text.slice(0, 109)}…` : o.text}</small></span>
            <label class="rb-km">{t('km')} <input type="number" inputmode="decimal" min="0" step="0.1" bind:value={extra[o.key]} aria-label={t('km of «{name}»', { name: o.name })} onchange={() => (sel[o.key] = Number.isFinite(Number(extra[o.key])) && extra[o.key] !== '' && extra[o.key] != null)} /></label>
          </li>
        {/each}
      </ul>
      <p class="rc-note">{t('The book gives no km for these. Type the km to take one as a warning.')}</p>
    {/if}
    {#if rb.left.length}<p class="rc-note" data-race-roadbook-left>{tn(rb.left.length, '{n} line was not understood and is left out.', '{n} lines were not understood and are left out.')}</p>{/if}

    <div class="rc-acts">
      <button type="button" class="btn hi" onclick={take} disabled={busy || !total} data-race-roadbook-take>{t('Take over')}</button>
      <button type="button" class="btn" onclick={oncancel} data-race-roadbook-cancel>{t('Cancel')}</button>
    </div>
  </section>

<style>
  .rb-plan { display: grid; gap: var(--sp-2); margin-top: var(--sp-2); }
  .rb-h { margin: var(--sp-2) 0 0; font-size: var(--fs-card); }
  .rb-list { list-style: none; margin: 0; padding: 0; }
  .rb-item { padding: 2px 0; border-top: 1px solid var(--line); }
  .rb-item:first-child { border-top: 0; }
  .rb-row { display: flex; gap: var(--sp-2); align-items: flex-start; min-height: var(--tap); padding: 6px 0; width: 100%; cursor: pointer; }
  .rb-row input { margin-top: 4px; flex: none; }
  .rb-row small, .rb-open small { color: var(--ink-2); }
  .rb-open { display: flex; gap: var(--sp-2); justify-content: space-between; align-items: center; }
  .rb-km { display: inline-flex; gap: 6px; align-items: center; flex: none; }
  .rb-km input { width: 5.5em; min-height: var(--tap); }
</style>
