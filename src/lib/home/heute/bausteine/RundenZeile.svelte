<script module>
  // «Runden-Zeile» (Noah «3a» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): ONE fixed line on top of Heute («Mittags-Runde: 5 Fragen warten ›») while a
  // round of «Wi gaht's?» is open; it leads to the round. When it stands, the single question under the greeting (FrageDesMoments) stays away.
  export const slot = 'gruss';
  export const order = 8; // a free number for the guard test; the place is the one of orderOf
  export const orderOf = () => 0.4; // under «Abschnitte», before the ski day (0.5) and the question of the moment
  export const show = (h) => h.ready && !h.emptyDevice;
</script>

<script>
  import { ChevronRight, Sun, Sunrise, Moon } from '@lucide/svelte';
  import { t, tn } from '../../../i18n.svelte.js';
  import { abQuery } from '../../../abdb.js';
  import { stampOf } from '../../../abfragen.js';
  import { askText } from '../../../abfragen/words.js';
  import { ROUND_NAME, roundLine } from '../../runde-zeile.js';
  import { rundenZeile } from '../../runde-zeile.svelte.js';
  import { heute } from '../kontext.js';
  const h = heute();
  let now = $state(stampOf());
  $effect(() => {
    const id = setInterval(() => (now = stampOf()), 60_000);
    return () => clearInterval(id);
  });
  const query = $derived(abQuery(h.today));
  const data = $derived($query);
  const line = $derived(data ? roundLine({ now, today: h.today, cfg: data.cfg, answers: data.answers, checks: data.checks, snooze: data.snooze }) : null);
  $effect(() => {
    rundenZeile.line = line;
    return () => (rundenZeile.line = null);
  });
  const Icon = $derived(line?.part === 'morning' ? Sunrise : line?.part === 'evening' ? Moon : Sun);
  // midday and evening are asked right in the card of the day (when it stands on Heute), the morning round in its window.
  // Repair 23.12.2026 (Noah «Morgen Runde nicht öffenbar nachdem ich 1 Frage beantwortet habe»): the line counts every question of the round that
  // is not answered yet, the window only the ones whose time has come; when the window would stay shut the tap goes to the page of the round
  // (all its questions, answerable now) instead of doing nothing
  function open(e) {
    e.preventDefault();
    const card = line && line.part !== 'morning' ? document.querySelector(`[data-round-part="${line.part}"]`) : null;
    if (card) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    else if (h.abDue > 0) h.askRound?.();
    else location.hash = line?.part === 'evening' ? '#/check/evening' : '#/check/morning';
  }
</script>

{#if line}
  <a class="rz" href="#/" onclick={open} data-runden-zeile data-round-part-line={line.part}>
    <Icon size={16} aria-hidden="true" />
    <span class="tx"><b>{t(ROUND_NAME[line.part])}</b>: {tn(line.n, '{n} question waits', '{n} questions wait')}
      {#if line.first}<small class="next">{askText(line.first, h.today, data?.cfg)}</small>{/if}</span>
    <ChevronRight size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .rz {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
    margin-top: 2px;
    color: var(--ink);
    font-size: var(--fs-small);
    line-height: 1.35;
    text-decoration: none;
  }
  .rz :global(svg) {
    flex: none;
    color: var(--accent);
  }
  .rz :global(svg:last-child) {
    margin-left: auto;
    color: var(--ink-3);
  }
  .tx {
    min-width: 0;
  }
  .next {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
