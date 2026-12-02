<script>
  /**
   * «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden): ONE quiet line with the state of the body, only where the body decides something:
   * Woche, a planned tour (Tour-Pfad), a race, and the weather of a tour. Always the same three things: «Stand» (when Fitbit delivered the
   * day), «Warum?» (your values against your own usual, the sheet of «Für heute») and «Nicht jetzt» (today, this week or never; on this place only).
   * It says the same as the card «Für heute» on Heute and only looks: no cause, no advice, never good or bad. No answer of the day yet: no line.
   * where: 'week' | 'tour' | 'race' | 'weather' (koerper.js); today: the local day.
   */
  import { HeartPulse } from '@lucide/svelte';
  import { loadKoerper, writeMut } from './koerper-data.js';
  import { CARD_OF } from './koerper.js';
  import NichtJetzt from '../nichtjetzt/NichtJetzt.svelte';
  import { nj } from '../nichtjetzt/nichtjetzt.svelte.js';
  import { isAway } from '../nichtjetzt/nichtjetzt.js';
  import { t, locale } from '../i18n.svelte.js';

  let { where, today } = $props();
  let data = $state(null);
  $effect(() => {
    const d = today;
    let live = true;
    const run = () => loadKoerper(d).then((x) => live && (data = x));
    const id = typeof requestIdleCallback === 'function' ? requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 800);
    return () => {
      live = false;
      if (typeof cancelIdleCallback === 'function' && typeof requestIdleCallback === 'function') cancelIdleCallback(id);
      else clearTimeout(id);
    };
  });
  const shortDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const away = $derived(isAway(nj.rec, CARD_OF[where], today));
  const stand = $derived.by(() => {
    const s = data?.zeile?.stand;
    if (!s) return '';
    const when = s.day === 'today' ? s.hm : `${s.day === 'yesterday' ? t('yesterday') : shortDay(s.day)} ${s.hm}`.trim();
    return t('Stand {when}', { when });
  });

  let why = $state(false);
  let Why = $state(null);
  async function openWhy() {
    Why ??= (await import('../home/FuerHeuteWarum.svelte')).default;
    why = true;
  }
  function onmut(m) {
    writeMut(m);
    if (data) loadKoerper(today).then((x) => (data = x));
  }
</script>

{#if data && !away}
  <p class="kz" data-koerperzeile={where} data-kz-level={data.zeile.level}>
    <HeartPulse size={16} aria-hidden="true" />
    <span class="tx"><b>{t('Your body today')}</b> {t(data.zeile.text)}{#if stand}{' · '}<small data-kz-stand>{stand}</small>{/if}</span>
    <span class="acts">
      <button type="button" class="btn btn-link sm" data-kz-why onclick={openWhy}>{t('Why?')}</button>
      <NichtJetzt id={CARD_OF[where]} {today} />
    </span>
  </p>
{/if}
{#if why && Why && data}
  <Why parts={data.parts} title={data.zeile.text} mut={data.mut} {onmut} onclose={() => (why = false)} />
{/if}

<style>
  .kz {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-1) var(--sp-3);
    align-items: center;
    margin: 0;
    padding: var(--sp-2) var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .kz > :global(svg) {
    flex: none;
    color: var(--l3);
  }
  .tx {
    flex: 1 1 14rem;
    min-width: 0;
  }
  .tx b {
    color: var(--ink);
  }
  small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    gap: var(--sp-3);
  }
</style>
