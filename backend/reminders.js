import cron from 'node-cron';
import { supabase } from './supabase.js';
import { bot } from './bot.js';
import { formatDateTime } from './formatDate.js';
// Каждый день в 12:00 МСК — напоминание на завтра
cron.schedule('0 12 * * *', async () => {
  try {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const iso = tomorrow.toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' });

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('date', iso)
      .eq('status', 'confirmed');

    if (error) throw error;

    for (const b of data || []) {
      if (!b.telegram_id) continue;
      await bot.sendMessage(
      b.telegram_id,
      `⏰ Напоминаем: завтра, ${formatDateTime(b.date, b.time)}, вы записаны в RyNails (${b.service_title || b.service}).`
    ).catch(() => {});
    }
    console.log(`reminders sent: ${(data || []).length} for ${iso}`);
  } catch (e) {
    console.error('reminder cron:', e);
  }
}, { timezone: 'Europe/Moscow' });
