<script>
  /**
   * «Kursblick» Wunsch-Kasse (Noah «1a» 19.12.2026, Idee 33 des Befunds «Kursblick mit vielen neuen Ideen ausbauen»): money set
   * aside for a wish of «Träume und Wünsche» (a new bike, the start fee of a race), with a goal and how far it is. The wish is
   * chosen from the one list of lib/ideen/data.js (or typed); its row links back to it. Every fund has the one menu of the app
   * (Change, Delete with Undo). PRIVATE: the setting `kurse.wunschkasse` (leitsatz.js), only on the devices.
   */
  import { onMount, tick } from 'svelte';
  import { Plus, PiggyBank } from '@lucide/svelte';
  import Empty from '../ui/Empty.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { watchIdeen } from '../ideen/data.js';
  import { KASSE_KEY, liesKasse, neueKasse, aendereKasse, loescheKasse, stand, wunschWahl } from './leitsatz.js';
  import { newId } from './journal.js';
  import { zahl } from './format.js';

  let ks = $state.raw(liesKasse(null));
  let geladen = $state(false);
  let wuensche = $state.raw([]);
  let form = $state.raw(null); // { kasse } to change, { neu: true } to add
  let name = $state('');
  let ziel = $state('');
  let gespart = $state('');
  let fehler = $state('');
  let feld = $state(null);

  onMount(() => {
    (async () => {
      try {
        ks = liesKasse((await db.settings.get(KASSE_KEY))?.value);
      } catch {
        /* nothing saved: no fund yet */
      }
      geladen = true;
    })();
    return watchIdeen((ov) => (wuensche = wunschWahl(ov)));
  });

  async function persist(next) {
    ks = next;
    await db.settings.put({ key: KASSE_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  }
  async function oeffne(kasse = null) {
    form = kasse ? { kasse } : { neu: true };
    name = kasse?.name ?? '';
    ziel = kasse ? String(kasse.ziel) : '';
    gespart = kasse?.gespart ? String(kasse.gespart) : '';
    fehler = '';
    await tick();
    feld?.focus();
  }
  const FEHLER = { name: 'Write what the money is for.', ziel: 'Write the amount you need, in francs.', gespart: 'Write what is set aside already as a number, or leave it empty.' };
  async function speichere(e) {
    e?.preventDefault();
    // a name that is a wish of «Träume und Wünsche» keeps the way back to it
    const w = wuensche.find((x) => x.text.toLowerCase() === name.trim().toLowerCase());
    const d = { name, ziel, gespart, quelle: w?.id ?? '', href: w?.href ?? '' };
    const prev = ks;
    const r = form.kasse ? aendereKasse(ks, form.kasse.id, d) : neueKasse(ks, d, newId('k'));
    if (r.error) return (fehler = t(FEHLER[r.error] ?? 'Saved.'));
    await persist(r.state);
    offerDone(form.kasse ? t('Saved.') : t('Wish fund added.'), () => persist(prev));
    form = null;
  }
  async function loesche(k) {
    const prev = ks;
    await persist(loescheKasse(ks, k.id));
    offerDone(t('«{what}» is deleted.|kasse', { what: k.name }), () => persist(prev));
  }
  const chf = (v) => `CHF ${zahl(v, 0)}`;
</script>

{#snippet formular()}
  <form class="wk-form" onsubmit={speichere} data-kasse-form>
    <label>{t('What for?')}
      <input class="inp" bind:value={name} bind:this={feld} list="wk-wuensche" maxlength="120" autocomplete="off" placeholder={t('A wish of «Dreams and wishes», or your own words')} data-kasse-name />
      <datalist id="wk-wuensche">{#each wuensche as w (w.id)}<option value={w.text}></option>{/each}</datalist>
    </label>
    <div class="wk-zahlen">
      <label>{t('Amount needed in CHF')} <input class="inp num" type="text" inputmode="decimal" bind:value={ziel} autocomplete="off" data-kasse-ziel /></label>
      <label>{t('Set aside already in CHF')} <input class="inp num" type="text" inputmode="decimal" bind:value={gespart} autocomplete="off" placeholder="0" data-kasse-gespart /></label>
    </div>
    {#if fehler}<p class="err" role="alert">{fehler}</p>{/if}
    <div class="wk-knoepfe">
      <button type="submit" class="btn hi" data-kasse-save>{t('Save')}</button>
      <button type="button" class="btn" onclick={() => (form = null)}>{t('Cancel')}</button>
    </div>
  </form>
{/snippet}

<section class="card wk" aria-labelledby="wk-h" data-wunschkasse>
  <h2 id="wk-h">{t('Wish fund')}</h2>
  {#if !geladen}
    <p class="muted" role="status">…</p>
  {:else if !ks.kassen.length && !form}
    <Empty icon={PiggyBank} size="klein" title={t('No wish fund yet')} text={t('Set money aside for a wish of «Dreams and wishes», a new bike or the start fee of a race, and see how far you are.')} action={{ label: t('Save for a wish'), onclick: () => oeffne() }} />
  {:else}
    <ul class="wk-liste">
      {#each ks.kassen as k (k.id)}
        {@const s = stand(k)}
        <li data-kasse={k.id}>
          {#if form?.kasse?.id === k.id}
            {@render formular()}
          {:else}
            <div class="wk-kopf">
              <b>{k.name}</b>
              <ItemMenu name={k.name} verbs={{ rename: () => oeffne(k), remove: () => loesche(k) }} />
            </div>
            <div class="wk-balken" role="img" aria-label={t('{p} % of the goal', { p: zahl(s.pct, 0) })}><span style:width={`${s.pct}%`} class:voll={s.erreicht}></span></div>
            <p class="small" data-kasse-stand>
              {#if s.erreicht}<b class="up">{t('Reached: {have} of {goal}.', { have: chf(k.gespart), goal: chf(k.ziel) })}</b>
              {:else}{t('{have} of {goal}, {missing} still missing.', { have: chf(k.gespart), goal: chf(k.ziel), missing: chf(s.fehlt) })}{/if}
              {#if k.href}{' '}<a href={k.href} data-kasse-wunsch>{t('To the wish')}</a>{/if}
            </p>
          {/if}
        </li>
      {/each}
    </ul>
    {#if form?.neu}{@render formular()}
    {:else if !form}<div><button type="button" class="btn" onclick={() => oeffne()} data-kasse-neu><Plus size={16} aria-hidden="true" /> {t('Save for a wish')}</button></div>{/if}
  {/if}
</section>

<style>
  .wk {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .wk h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .wk p {
    margin: 0;
  }
  .wk-liste {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .wk-liste li {
    display: grid;
    gap: var(--sp-1);
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
  }
  .wk-liste li:first-child {
    border-top: 0;
  }
  .wk-kopf {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .wk-balken {
    height: 8px;
    border-radius: var(--r-1);
    background: var(--line);
    overflow: hidden;
  }
  .wk-balken span {
    display: block;
    height: 100%;
    background: var(--accent);
  }
  .wk-balken span.voll {
    background: var(--ok);
  }
  .wk-form {
    display: grid;
    gap: var(--sp-2);
  }
  .wk-form label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  .wk-zahlen {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--sp-2);
  }
  .wk-knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .err {
    color: var(--bad);
  }
  .muted {
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .up {
    color: var(--ok);
  }
</style>
