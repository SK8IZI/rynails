export async function getBusySlots(month = '2026-01') {
  const res = await fetch(`/api/slots?month=${month}`);
  if (!res.ok) throw new Error('Не удалось загрузить занятые слоты');
  return res.json(); // { '2026-01-08': ['12:00'] }
}

export async function submitBooking({ order, price, photos }) {
  const fd = new FormData();
  fd.append('data', JSON.stringify({ ...order, price }));

  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (tgUser?.id) fd.append('telegramId', String(tgUser.id));

  (photos || []).forEach((f) => fd.append('photos', f));

  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'X-Telegram-Init-Data': window.Telegram?.WebApp?.initData || '' },
    body: fd,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Ошибка отправки');
  return json;
}