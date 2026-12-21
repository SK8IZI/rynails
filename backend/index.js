import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import { supabase } from './supabase.js';
import { bot, OWNER_ID } from './bot.js';
import { SCHEDULE } from './schedule.js';
import './reminders.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());
import { formatDateTime } from './formatDate.js';
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
});

const BUCKET = 'uploads';

// Занятые слоты за месяц
app.get('/api/slots', async (req, res) => {
  try {
    const month = String(req.query.month || '2026-01');
    const from = `${month}-01`;
    const to = `${month}-31`;

    const { data, error } = await supabase
      .from('bookings')
      .select('date, time')
      .gte('date', from)
      .lte('date', to)
      .neq('status', 'cancelled');

    if (error) throw error;

    const busy = {};
    for (const row of data || []) {
      if (!busy[row.date]) busy[row.date] = [];
      busy[row.date].push(row.time);
    }
    res.json(busy);
  } catch (e) {
    console.error('GET /api/slots:', e);
    res.status(500).json({ error: 'Не удалось загрузить слоты' });
  }
});

// Создание записи
app.post('/api/bookings', upload.array('photos', 6), async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    const telegramId = req.body.telegramId ? Number(req.body.telegramId) : null;

    const { date, time, name, phone } = data;

    if (!date || !time || !SCHEDULE[date] || !SCHEDULE[date].includes(time)) {
      return res.status(400).json({ error: 'Выбранное время недоступно' });
    }
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Укажите имя' });
    }
    if (!phone || phone.replace(/\D/g, '').length !== 11) {
      return res.status(400).json({ error: 'Введите телефон полностью' });
    }

    // Проверка занятости до вставки
    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('date', date)
      .eq('time', time)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ error: 'Это время уже занято. Выберите другое.' });
    }

    // Вставка (уникальный индекс в БД защищает от гонки)
    const { data: row, error: insErr } = await supabase
      .from('bookings')
      .insert({
        telegram_id: telegramId,
        name: name.trim(),
        phone,
        username: data.username || null,
        comment: data.comment || null,
        service: data.service,
        service_title: data.serviceTitle || data.service,
        shape: data.shape || null,
        length: data.length || null,
        design: data.design || null,
        date,
        time,
        price: Number(data.price) || 0,
        status: 'pending',
      })
      .select()
      .single();

    if (insErr) {
      if (insErr.code === '23505') {
        return res.status(409).json({ error: 'Это время уже занято. Выберите другое.' });
      }
      throw insErr;
    }

    // Загрузка фото (дизайн + подтверждение) в Storage
    const photoUrls = [];
    for (const file of req.files || []) {
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${file.originalname.replace(/[^\w.-]/g, '_')}`;
      const filePath = `bookings/${row.id}/${safeName}`;
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file.buffer, { contentType: file.mimetype, upsert: false });
      if (!upErr) {
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
        photoUrls.push(pub.publicUrl);
      }
    }

    if (photoUrls.length) {
      await supabase.from('bookings').update({ photos: photoUrls }).eq('id', row.id);
    }

    // Сообщение владельцу
    const text =
      `🌸 Новая запись\n` +
      `Услуга: ${data.serviceTitle || data.service}\n` +
      `Дата: ${date} в ${time}\n` +
      `Имя: ${name.trim()}\n` +
      `Телефон: ${phone}\n` +
      `TG: ${data.username || '—'}\n` +
      `Комментарий: ${data.comment || '—'}\n` +
      `Итого: ${data.price}₽` +
      (photoUrls.length ? `\nФото: ${photoUrls.join('\n')}` : '');

    await bot.sendMessage(OWNER_ID, text, {
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Подтвердить', callback_data: `confirm:${row.id}` },
          { text: '❌ Отменить', callback_data: `cancel:${row.id}` },
        ]],
      },
    }).catch((e) => console.error('send owner:', e.message));

    res.json({ id: row.id, status: 'pending' });
  } catch (e) {
    console.error('POST /api/bookings:', e);
    res.status(500).json({ error: 'Не удалось отправить заявку' });
  }
});

// Раздача собранного фронтенда (для продакшена)
const distDir = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`RyNails backend запущен на порту ${PORT}`);
});
