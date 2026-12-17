/**
 * Names beside the dots of a map (Gipfel-Karte, Noah 24.11.2026 «karte besser»): each name goes right of its dot, else left, below,
 * above or on a corner, at the first place where it does not cover another dot or another name and stays inside the map. Pure, tested.
 * Fund F-11 (Noah 29.11.2026 «fortfahren jetzt»): when no such place is left the name stays away (the dots before it in the list
 * had their turn first; the list under the map names every place) instead of standing over another name or dot; a dot with `force`
 * (the chosen one) always gets its name, at its best place.
 * dots: [{ id, x, y, r, name?, force? }] (all dots; only the ones with a name get a label); fs: the font size in the same units as x, y;
 * bounds: { x0, y0, x1, y1 }. → [{ id, name, x, y, anchor: 'start' | 'end' | 'middle', b }] (b: the box the name covers).
 */
export function placeLabels(dots, fs, bounds) {
  const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const inside = (b) => b.x0 >= bounds.x0 && b.x1 <= bounds.x1 && b.y0 >= bounds.y0 && b.y1 <= bounds.y1;
  const boxOf = (d) => ({ id: d.id, x0: d.x - d.r, x1: d.x + d.r, y0: d.y - d.r, y1: d.y + d.r });
  const boxes = dots.map(boxOf);
  const out = [];
  for (const d of dots) {
    if (!d.name) continue;
    const w = d.name.length * fs * 0.56;
    const g = fs * 0.3;
    const { x, y, r } = d;
    const opts = [
      { x: x + r + g, y, anchor: 'start', b: { x0: x + r, x1: x + r + g + w, y0: y - fs / 2, y1: y + fs / 2 } },
      { x: x - r - g, y, anchor: 'end', b: { x0: x - r - g - w, x1: x - r, y0: y - fs / 2, y1: y + fs / 2 } },
      { x, y: y + r + fs * 0.75, anchor: 'middle', b: { x0: x - w / 2, x1: x + w / 2, y0: y + r, y1: y + r + fs * 1.3 } },
      { x, y: y - r - fs * 0.75, anchor: 'middle', b: { x0: x - w / 2, x1: x + w / 2, y0: y - r - fs * 1.3, y1: y - r } },
      { x: x + r + g, y: y - r - fs * 0.6, anchor: 'start', b: { x0: x + r, x1: x + r + g + w, y0: y - r - fs * 1.1, y1: y - r + fs * 0.1 } },
      { x: x + r + g, y: y + r + fs * 0.6, anchor: 'start', b: { x0: x + r, x1: x + r + g + w, y0: y + r - fs * 0.1, y1: y + r + fs * 1.1 } },
      { x: x - r - g, y: y - r - fs * 0.6, anchor: 'end', b: { x0: x - r - g - w, x1: x - r, y0: y - r - fs * 1.1, y1: y - r + fs * 0.1 } },
      { x: x - r - g, y: y + r + fs * 0.6, anchor: 'end', b: { x0: x - r - g - w, x1: x - r, y0: y + r - fs * 0.1, y1: y + r + fs * 1.1 } },
    ];
    const free = opts.find((o) => inside(o.b) && !boxes.some((b) => b.id !== d.id && hit(o.b, b)) && !out.some((l) => hit(o.b, l.b)));
    const o = free ?? (d.force ? (opts.find((q) => inside(q.b)) ?? opts[0]) : null);
    if (!o) continue;
    out.push({ id: d.id, name: d.name, x: o.x, y: o.y, anchor: o.anchor, b: o.b });
  }
  return out;
}

/**
 * Dots that lie on top of each other (their rings touch) become ONE dot with a small number («2») and one shared name
 * (Gipfel-Karte, F-11, Noah 17.12.2026 «einverstanden»): the first dot in the list (the most important) leads, the others join it.
 * dots: [{ id, x, y, r, name?, force? }] in the order of importance → [{ ...leader, ids: [leader id, …], n, r }] (a group of several gets
 * at least `minR` as radius so the number fits; `force` is set when any member has it).
 */
export function clusterDots(dots, minR = 10) {
  const groups = [];
  for (const d of dots) {
    const g = groups.find((q) => Math.hypot(q.x - d.x, q.y - d.y) < q.r + d.r);
    if (g) {
      g.ids.push(d.id);
      g.n += 1;
      g.force = g.force || !!d.force;
      g.r = Math.max(g.r, minR);
    } else groups.push({ ...d, ids: [d.id], n: 1 });
  }
  return groups;
}
