// Termine buchen (mockups BU2 + BU3, Noah 14.10.2026 «BU1–BU5 freigegeben»): the page the people who
// book open from Noah's link (…/buchen/#<offer>). Its own small entry: no app data, no service worker.
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '../app.css';
import { mount } from 'svelte';
import { lang, loadDe } from '../lib/i18n.svelte.js';
import { codeOfHash } from '../lib/booking/gift.js';

if (lang.v === 'de') await loadDe();
// …/buchen/#g-<code> is a tennis voucher (Noah 03.12.2026), everything else is an offer
const code = codeOfHash(location.hash);
if (code) {
  const { default: Gift } = await import('./Gift.svelte');
  mount(Gift, { target: document.getElementById('app'), props: { code } });
} else {
  const { default: Book } = await import('./Book.svelte');
  mount(Book, { target: document.getElementById('app') });
}
