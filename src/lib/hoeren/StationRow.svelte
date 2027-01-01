<script>
  /**
   * «Radio» on Hören: one station as a row. «Play» plays it live in the player of Hören (also in the background); the star keeps it under
   * «My stations». A station of yours has the one menu of the app (Change the name, Delete with Undo), given by the list (`verbs`).
   * s: { id, name, url, home, info, note? }; show: the quiet line (already translated); mine: is it starred; onstar(s, on); verbs: for ItemMenu or null.
   */
  import { Radio, Play, Pause, Star } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { t } from '../i18n.svelte.js';
  import { pl, play } from './player.svelte.js';
  import { asItem } from './radio.js';
  import './rows.css';

  let { s, show = '', mine = false, onstar, verbs = null } = $props();
  const item = $derived(asItem(s, show));
  const on = $derived(pl.e?.id === item.id);
  const playing = $derived(on && pl.playing);
</script>

<li class="srow st hrow" class:on data-station={s.id} data-on={on ? '' : undefined}>
  <span class="sib info" aria-hidden="true"><Radio size={20} /></span>
  <span class="sm"><b>{s.name}</b>{#if show}<small>{show}</small>{/if}</span>
  <span class="rowacts">
    <Btn kind="hi" class="rnd" icon={playing ? Pause : Play} label={playing ? t('Pause') : on ? t('Go on') : t('Listen live')} explain={t('Plays the station here; it goes on in the background')} onclick={() => play(item)} data-station-play />
    <button type="button" class="favstar" class:is={mine} onclick={() => onstar(s, !mine)} aria-pressed={mine} aria-label={mine ? t('«{what}» is one of your stations. Tap to remove.', { what: s.name }) : t('Keep «{what}» under My stations', { what: s.name })} data-explain={mine ? t('One of your stations. Tap to remove.') : t('Keeps the station under «My stations»')} data-station-star><Star size={20} fill={mine ? 'currentColor' : 'none'} aria-hidden="true" /></button>
    {#if verbs}<ItemMenu name={s.name} {verbs} />{/if}
  </span>
</li>

<style>
  .st.on { background: var(--accent-soft, var(--bg-soft)); }
  .favstar { display: grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); cursor: pointer; }
  .favstar:hover { background: var(--line); }
  .favstar.is { color: var(--accent-ink, var(--brand)); }
</style>
