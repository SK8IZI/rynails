import { SERVICES, LENGTH_PRICE, DESIGN_FEE } from './data/services.js';
import { WEEKEND_FEE, isWeekend } from './data/schedule.js';

export function serviceById(id) {
  return SERVICES.find((s) => s.id === id) || null;
}

// Цена услуги с учётом длины
export function servicePrice(order) {
  const svc = serviceById(order.service);
  if (!svc) return 0;
  if (!svc.shapes) return svc.base;
  const table = LENGTH_PRICE[order.service];
  if (order.length && table[order.length]) return table[order.length];
  // длина ещё не выбрана — показываем стартовую цену
  return svc.base;
}

export function totalPrice(order) {
  let sum = servicePrice(order);
  if (order.design) sum += DESIGN_FEE;
  if (order.date && isWeekend(order.date)) sum += WEEKEND_FEE;
  return sum;
}