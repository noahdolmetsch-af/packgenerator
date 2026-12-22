<script module>
  import { START_FROM } from './radio-sendungen.js';
  // the broadcaster you chose stays while the app is open
  const kept = $state({ from: START_FROM, all: false });
</script>

<script>
  /**
   * «Sendungen nachhören» in Radio (Noah 21.12.2026, Karte Radio «Alle + Sendungen nachhören»): a live stream cannot be played back, so the shows
   * of SRF and Deutschlandfunk that Apple's free directory lists as podcasts stand here, per broadcaster (chips), eight first, then «Show all».
   * A tap opens the window of the show (SendungSheet of Podcasts) with all its episodes, which play in the same player, can be saved for the
   * way and made a favourite show. Nothing is asked here: the list is in the app, the directory is asked only when a show opens.
   * onshow({ id, name }): opens the window (given by the page).
   */
  import { ChevronRight, Mic } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { FROMS, FIRST_SHOWS, fromOf, showsOf } from './radio-sendungen.js';

  let { onshow } = $props();
  const all = $derived(showsOf(kept.from));
  const list = $derived(kept.all ? all : all.slice(0, FIRST_SHOWS));
  const pick = (v) => {
    kept.from = v;
    kept.all = false;
  };
</script>

<div data-radio-sendungen>
  <Section title={t('Catch up on shows')} sub={t('A live stream cannot be played back. These shows of SRF and Deutschlandfunk can, as podcasts.')}>
    <div class="from">
      <ChipChoice aria-label={t('Broadcaster')} options={FROMS.map((f) => ({ value: f.id, label: f.name }))} value={kept.from} onchange={pick} data-radio-from />
      <p class="quiet">{t(fromOf(kept.from).note)} · {tn(all.length, '{n} show', '{n} shows')}</p>
    </div>
    <ul class="card slist" data-radio-sendungen-list>
      {#each list as s (s.id)}
        <li>
          <button type="button" class="srow go" onclick={() => onshow({ id: s.id, name: s.name })} data-sendung-open={s.id}>
            <span class="sib info" aria-hidden="true"><Mic size={20} /></span>
            <span class="sm"><b>{s.name}</b><small>{t('Show of {from}', { from: fromOf(s.from).name })}</small></span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </li>
      {/each}
    </ul>
    {#if !kept.all && all.length > FIRST_SHOWS}
      <div class="more"><Btn label={t('Show all {n} shows', { n: all.length })} explain={t('Shows every show of this broadcaster')} onclick={() => (kept.all = true)} data-radio-sendungen-all /></div>
    {/if}
  </Section>
</div>

<style>
  .from {
    display: grid;
    gap: var(--sp-2);
    margin-bottom: var(--sp-3);
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .go {
    width: 100%;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .more {
    display: grid;
    justify-items: center;
    margin-top: var(--sp-3);
  }
</style>
