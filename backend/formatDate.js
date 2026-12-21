const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

// '2026-12-29', '11:00' → '29 декабря 2026, 11:00'
export function formatDateTime(dateStr, time) {
  const [y, m, d] = String(dateStr || '').split('-').map(Number);
  if (!y || !m || !d) {
    return time ? `${dateStr}, ${time}` : String(dateStr || '');
  }
  const date = `${d} ${MONTHS[m - 1]} ${y}`;
  return time ? `${date}, ${time}` : date;
}
