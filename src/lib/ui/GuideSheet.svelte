<script>
  /**
   * «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2): the guide of a page that used to stand as a card on it (ui/AreaIntro.svelte
   * now only says what it holds): steps, tip, «Good to know» and the links, inside the «?» window. All texts arrive translated.
   */
  import { t } from '../i18n.svelte.js';
  import { Lightbulb, BookOpen } from '@lucide/svelte';

  let { data, onpick = () => {} } = $props();
</script>

<section class="gs" data-guide={data.key} aria-label={data.kicker || data.title}>
  <p class="jl">{data.kicker}</p>
  <p class="ttl"><b>{data.title}</b></p>
  {#if data.sub}<p class="txt">{data.sub}</p>{/if}
  <ol class="steps">
    {#each data.steps ?? [] as s, i (i)}<li><span class="n" aria-hidden="true">{i + 1}</span><span><b>{s.name}</b> · {s.text}</span></li>{/each}
  </ol>
  {#if data.tip}<p class="txt"><Lightbulb size={16} aria-hidden="true" /> <b>{t('Tip')}:</b> {data.tip}</p>{/if}
  {#if data.know}<p class="txt"><b>{t('Good to know')}:</b> {data.know}</p>{/if}
  {#if data.links?.length}
    <p class="links">{#each data.links as l (l.href)}<a href={l.href} onclick={onpick}><BookOpen size={16} aria-hidden="true" />{l.label}</a>{/each}</p>
  {/if}
</section>

<style>
  .gs {
    display: grid;
    gap: 8px;
  }
  .jl {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-3);
  }
  .ttl,
  .txt {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .ttl b {
    color: var(--ink);
  }
  .steps {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .steps li {
    display: grid;
    grid-template-columns: 26px 1fr;
    gap: 8px;
    padding: 9px 11px;
    border-radius: 12px;
    background: var(--paper);
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .steps b {
    color: var(--ink);
  }
  .n {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--hi-soft);
    color: var(--hi);
    font-size: var(--fs-tiny);
    font-weight: 700;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 0;
  }
  .links a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    color: var(--hi);
    font-size: var(--fs-small);
    font-weight: 600;
    text-decoration: none;
  }
</style>
