<script>
  /**
   * «Auf dem Handy» (Noah 20.12.2026 «Offline hören», «2a»): on Hören › Podcasts the episodes and audiobook chapters kept on this phone, to listen
   * without the internet. Only there when something is kept (it never stands as an empty block). Each row plays from the phone; the «…» takes it off
   * (Undo for a few seconds). Under the list: how much room they take and how long heard ones stay (7 days, 1 day, 30 days or until you remove them).
   * At the start of the page the heard ones that are due go by themselves (offline.js tidyOffline).
   * off: the index (offline.js indexOf).
   */
  import { onMount } from 'svelte';
  import { Smartphone, Headphones, BookOpen, Play, Pause } from '@lucide/svelte';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { lengthOf } from './hoeren.js';
  import { listOf, sizeOf, playable, dropOffline, restoreOffline, tidyOffline, setKeepDays, KEEP_CHOICES } from './offline.js';
  import { pl, play } from './player.svelte.js';

  let { off } = $props();
  const list = $derived(listOf(off));
  const bytes = $derived(list.reduce((s, x) => s + x.bytes, 0));

  onMount(() => {
    tidyOffline().catch(() => {});
  });

  async function drop(x) {
    const back = await dropOffline([x.url]);
    offerDone(t('«{what}» is no longer on this phone.', { what: x.title }), () => restoreOffline(back));
  }
  async function dropHeard() {
    const heard = list.filter((x) => x.heard);
    const back = await dropOffline(heard.map((x) => x.url));
    offerDone(tn(heard.length, 'One heard item is no longer on this phone.', '{n} heard items are no longer on this phone.'), () => restoreOffline(back));
  }
  const keepText = (d) => (d === 0 ? t('until I remove them') : tn(d, '{n} day', '{n} days'));
  const heardCount = $derived(list.filter((x) => x.heard).length);
</script>

{#if list.length}
  <div data-hoeren-offline>
    <Section title={t('On this phone')} sub={t('{n} · {size}, plays without the internet', { n: tn(list.length, '{n} item|listen', '{n} items|listen'), size: sizeOf(bytes) })}>
      <ul class="card slist">
        {#each list as x (x.url)}
          {@const on = pl.e?.audio === x.url}
          <li class="srow" class:on data-offline-item={x.id}>
            <span class="sib info" aria-hidden="true">{#if x.book}<BookOpen size={20} />{:else}<Headphones size={20} />{/if}</span>
            <span class="sm"><b>{x.title}</b><small class="num">{[x.show, x.min ? lengthOf(x.min) : '', sizeOf(x.bytes), x.heard ? t('heard') : ''].filter(Boolean).join(' · ')}</small></span>
            <span class="rowacts">
              <Btn kind="hi" icon={on && pl.playing ? Pause : Play} label={on && pl.playing ? t('Pause') : on ? t('Go on') : t('Play')} explain={t('Plays it from this phone, also without the internet')} onclick={() => play(on ? pl.e : playable(x))} data-offline-play />
              <ItemMenu name={x.title} verbs={{ remove: { run: () => drop(x), explain: t('Takes it off this phone; it still plays with the internet') } }} />
            </span>
          </li>
        {/each}
      </ul>
      <div class="foot">
        <label class="keep">
          <span>{t('Heard ones stay')}</span>
          <select class="inp" value={off.keepDays} onchange={(ev) => setKeepDays(Number(ev.currentTarget.value))} data-offline-keep>
            {#each KEEP_CHOICES as d (d)}<option value={d}>{keepText(d)}</option>{/each}
          </select>
        </label>
        {#if heardCount}<Btn kind="quiet" icon={Smartphone} label={t('Remove heard ones')} explain={t('Frees the room of the items you have heard')} onclick={dropHeard} data-offline-drop-heard />{/if}
      </div>
    </Section>
  </div>
{/if}

<style>
  .srow.on { background: var(--accent-soft, var(--bg-soft)); }
  .foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-4); margin-top: var(--sp-2); }
  .keep { display: inline-flex; align-items: center; gap: var(--sp-2); color: var(--ink-2); font-size: var(--fs-small); }
  .keep select { width: auto; }
</style>
