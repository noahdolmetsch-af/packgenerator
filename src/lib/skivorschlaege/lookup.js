/**
 * One ski route by its key («sk-12»), for places that only store the key (collections, wish lists). The list loads on first use and stays in memory.
 * Returns null when the key is unknown or the data cannot be loaded.
 */
let cache = null;

export async function skiRouteById(key) {
  try {
    if (!cache) {
      const [{ routesOf }, data] = await Promise.all([import('./regeln.js'), import('./data/routen.js')]);
      cache = new Map(routesOf(data.default).map((r) => [r.id, r]));
    }
    return cache.get(String(key)) ?? null;
  } catch {
    return null;
  }
}
