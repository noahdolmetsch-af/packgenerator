/**
 * «Alle Reiter sichtbar machen» (Noah «1-5a» 18.12.2026, Klicktest Rennplanung): on a phone the ten tabs of a race do not fit.
 * This action brings the open tab to the middle of the row (after a jump the person sees where they are) and marks the
 * sides with more tabs behind them (`data-fade="start end"`), so race.css can fade the edge: a tab is never simply gone.
 * Use: <nav use:tabsFit={part}>; the argument only tells the action that the open tab changed.
 */
export function tabsFit(node) {
  const mark = () => {
    const more = [];
    if (node.scrollLeft > 4) more.push('start');
    if (node.scrollLeft + node.clientWidth < node.scrollWidth - 4) more.push('end');
    node.dataset.fade = more.join(' ');
  };
  const fit = () => {
    const on = node.querySelector('[aria-current="page"]');
    if (on) node.scrollLeft = Math.max(0, on.offsetLeft - (node.clientWidth - on.offsetWidth) / 2);
    mark();
  };
  fit();
  node.addEventListener('scroll', mark, { passive: true });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
  ro?.observe(node);
  return {
    update: fit,
    destroy() {
      node.removeEventListener('scroll', mark);
      ro?.disconnect();
    },
  };
}
