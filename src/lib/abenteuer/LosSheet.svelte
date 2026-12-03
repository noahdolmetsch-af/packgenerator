<script>
  /**
   * «Los» (Abenteuer › Als Nächstes): the window that lists what one tap makes, each part switchable. Nothing is saved before
   * «Create». plan: los.js vorschlag(); traum: the dream it comes from or null; onsave({ title, sel }) may be async.
   */
  import { backClose } from '../ui/backclose.js';
  import Form from '../ui/Form.svelte';
  import Field from '../ui/Field.svelte';
  import { checkAll } from '../ui/formchecks.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';

  let { plan, traum = null, onsave, onclose } = $props();
  let dialog;
  // svelte-ignore state_referenced_locally
  let title = $state(plan.title);
  // svelte-ignore state_referenced_locally
  let sel = $state(plan.parts.filter((p) => p.on).map((p) => p.key));
  let errors = $state({});
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const day = $derived(new Date(`${plan.day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }));
  const temp = $derived(plan.wx?.min != null && plan.wx?.max != null ? t('{min} to {max} °C', { min: num(plan.wx.min), max: num(plan.wx.max) }) : t('no weather set'));
  const WHAT = $derived({
    trip: t('Bike trip with the packing list for {temp} · {h} h', { temp, h: num(plan.hours) }),
    remind: t('Reminder the evening before, 18:00'),
    dream: t('Mark the dream «{name}» as planned', { name: traum?.title ?? '' }),
  });
  const toggle = (k) => (sel = sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k]);
  const check = () => ({
    ...checkAll({ name: [title, { field: t('a name|field'), example: t('Fog sea ride'), required: true, maxLen: 80 }] }, t),
    ...(sel.length ? {} : { parts: t('Choose at least one part.') }),
  });
  async function save() {
    await onsave?.({ title: title.trim(), sel: [...sel] });
    dialog.close();
  }
</script>

<dialog use:backClose class="sheet vdlg lossheet" bind:this={dialog} {onclose} aria-labelledby="los-h" data-los-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="los-h" class="title">{t('Go: {day}', { day })}</h2><p class="vd-sub">{t('This is what is made. Take off what you do not need.')}</p></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <Form {check} bind:errors onsave={save} oncancel={() => dialog.close()} saveLabel={t('Set up|los')}>
    <Field id="los-name" label={t('Name')} error={errors.name}>
      {#snippet children(f)}<input class="inp" type="text" {...f.attrs} bind:value={title} autocomplete="off" maxlength="80" />{/snippet}
    </Field>
    <Field id="los-parts" group label={t('What is made')} error={errors.parts}>
      {#snippet children(f)}
        <ul class="parts" {...f.attrs}>
          {#each plan.parts as p (p.key)}
            <li><label class="chk" data-los-part={p.key}><input type="checkbox" checked={sel.includes(p.key)} onchange={() => toggle(p.key)} /><span>{WHAT[p.key]}</span></label></li>
          {/each}
        </ul>
      {/snippet}
    </Field>
  </Form>
</dialog>

<style>
  .parts { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .chk { display: flex; gap: 10px; align-items: flex-start; min-height: var(--tap); }
  .chk span { overflow-wrap: break-word; min-width: 0; }
</style>
