<script>
  /**
   * «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2, F5): the sentence under the title (only the text: the page keeps its own <p> and its style). A long text shows its first sentence here and the
   * rest in the «?» window as «Good to know» (nothing falls away, content comes first). All texts arrive translated (t() at the caller).
   */
  import { sayHere } from '../pageinfo/here.svelte.js';
  import { splitLead } from '../lead.js';

  let { text = '' } = $props();
  const parts = $derived(splitLead(text));
  $effect(() => (parts.more ? sayHere({ more: parts.more }) : undefined));
</script>

{parts.first}
