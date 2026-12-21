import 'dotenv/config';
import TelegramBot from 'node-telegram-bot-api';
import { supabase } from './supabase.js';

export const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });
export const OWNER_ID = Number(process.env.OWNER_ID);

// Кнопка меню «Записаться» в боте (если задан WEBAPP_URL)
if (process.env.WEBAPP_URL) {
  bot.setChatMenuButton({
    menu_button: {
      type: 'web_app',
      text: 'Записаться',
      web_app: { url: process.env.WEBAPP_URL },
    },
  }).catch((e) => console.error('menu button:', e.message));
}

bot.on('callback_query', async (q) => {
  try {
    const [action, id] = String(q.data || '').split(':');
    if (!id) return;

    const status = action === 'confirm' ? 'confirmed' : 'cancelled';

    const { data: booking } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (booking?.telegram_id) {
      const text = status === 'confirmed'
        ? `✅ Ваша запись на ${booking.date} в ${booking.time} подтверждена. Ждём вас в RyNails!`
        : `❌ К сожалению, запись на ${booking.date} в ${booking.time} отменена. Выберите другое время в приложении.`;
      bot.sendMessage(booking.telegram_id, text).catch(() => {});
    }

    await bot.answerCallbackQuery(q.id, {
      text: status === 'confirmed'
        ? 'Запись подтверждена'
        : 'Запись отменена, слот снова свободен',
    });

    if (q.message) {
      await bot.editMessageReplyMarkup(
        { inline_keyboard: [] },
        { chat_id: q.message.chat.id, message_id: q.message.message_id }
      ).catch(() => {});
    }
  } catch (e) {
    console.error('callback_query:', e);
    bot.answerCallbackQuery(q.id, { text: 'Ошибка, попробуйте ещё раз' }).catch(() => {});
  }
});