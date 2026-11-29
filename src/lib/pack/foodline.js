/**
 * «Verpflegung» on the packing list (Noah 29.11.2026 «3a»): the amounts of your Verpflegungsplan for the riding
 * time of the tour (carbohydrates per hour, water per hour, your products) next to what the list carries.
 * Pure; tested in tests/foodline.test.js.
 */
import { valuesOf, fuelForTrip, waterLh, packOf } from '../fuel.js';
import { ridingHours } from '../route.js';

const r1 = (n) => Math.round(n * 10) / 10;

/** Riding hours per riding day of the tour (the route with its days, else the hours typed), or 0. */
export function dayHours(trip) {
  const days = Math.max(1, Number(trip?.days) || 1);
  const fromRoute = trip?.route?.km > 0 ? ridingHours(trip.route, days) : null;
  const h = Number(fromRoute) > 0 ? Number(fromRoute) : Number(trip?.hours) || 0;
  return h > 0 ? r1(h) : 0;
}

/**
 * → { hours, carbs, waterL, products: [{ product, n }], carryL (water in your bottles), refillL } or null.
 * fuel: the stored setting 'fuel'; entries: the trip's entries with their items: [{ item, qty }].
 */
export function foodNeed(trip, fuel, entries = []) {
  const hours = dayHours(trip);
  if (!(hours > 0)) return null;
  const v = valuesOf(fuelForTrip(fuel ?? null, trip));
  const carbs = Math.round((v.carbsGh * hours) / 5) * 5;
  const waterL = r1(waterLh(v, null) * hours);
  const carryL = r1(entries.reduce((s, { item, qty }) => s + (Number(item?.waterL) || 0) * (qty || 1), 0));
  return { hours, carbs, waterL, products: packOf(carbs, v.products).items, carryL, refillL: r1(Math.max(0, waterL - carryL)) };
}
