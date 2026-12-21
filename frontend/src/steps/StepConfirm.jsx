import { useRef, useState } from 'react';
import { submitBooking } from '../api.js';
import { formatDayLabel } from '../data/schedule.js';
import { serviceById } from '../prices.js';
import { SHAPES } from '../icons/nailPaths.js';

const BOT = 'rynails_bot';

const formatPhone = (raw) => {
  const d = raw.replace(/\D/g, '').replace(/^8/, '7').replace(/^([^7])/, '7$1').slice(0, 11);
  if (!d) return '';
  let out = '+7';
  if (d.length > 1) out += ` (${d.slice(1, 4)}`;
  if (d.length >= 5) out += `) ${d.slice(4, 7)}`;
  if (d.length >= 8) out += `-${d.slice(7, 9)}`;
  if (d.length >= 10) out += `-${d.slice(9, 11)}`;
  return out;
};

export default function StepConfirm({ order, onPatch, price, step, total, onDone }) {
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const fileRef = useRef(null);

  const name = order.name || (tgUser?.first_name || '');
  const username = order.username || (tgUser?.username ? `@${tgUser.username}` : '');

  const onFiles = (e) => {
    const files = [...e.target.files];
    const left = 3 - (order.photos?.length || 0);
    onPatch({ photos: [...(order.photos || []), ...files.slice(0, left)] });
    e.target.value = '';
  };

  const svc = serviceById(order.service);
  const shapeObj = SHAPES.find((s) => s.id === order.shape);
  const serviceText = [
    svc?.title || 'Услуга',
    shapeObj && order.length ? `${shapeObj.title.toLowerCase()} ${order.length}` : null,
    order.design === 'moodboard' ? 'мудборд' : order.design === 'inspo' ? 'инспо' : null,
  ].filter(Boolean).join(', ');

  const validate = () => {
    if (!name || name.trim().length < 2) return 'Укажите имя';
    if (order.phone.replace(/\D/g, '').length !== 11) return 'Введите номер телефона полностью';
    return '';
  };

  const submit = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setSending(true);
    try {
      await submitBooking({
        order: {
          ...order,
          name: name.trim(),
          username: username,
          phone: order.phone,
          serviceTitle: serviceText,
        },
        price,
        photos: order.photos || [],
      });
      onDone();
    } catch (e) {
      setError(e.message || 'Не удалось отправить заявку');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="step">
      <div className="step__head">
        <span>Шаг {step} из {total}</span><span>Подтверждение</span>
      </div>
      <div className="progress">
        {Array.from({ length: total }).map((_, i) => <i key={i} className="on" />)}
      </div>

      <h2 className="step__title">Подтверждение</h2>

      <div className="form">
        <input className="field" placeholder="Ваше имя"
          value={name}
          onChange={(e) => onPatch({ name: e.target.value })}
          autoComplete="name" />

        <input className="field" placeholder="Номер телефона"
          inputMode="tel"
          value={order.phone}
          onChange={(e) => onPatch({ phone: formatPhone(e.target.value) })}
          autoComplete="tel" />

        <input className="field" placeholder="TG Nickname @..."
          value={username}
          onChange={(e) => {
            const v = e.target.value;
            onPatch({ username: !v || v.startsWith('@') ? v : `@${v}` });
          }}
          autoCapitalize="off" autoCorrect="off" />

        <div className="field field--area">
          <textarea className="field__textarea"
            placeholder="Можете оставить комментарий и приложить до 3 фотографий"
            value={order.comment || ''}
            onChange={(e) => onPatch({ comment: e.target.value })}
            maxLength={500} />

          <div className="thumbs">
            {(order.photos || []).map((f, i) => (
              <div className="thumb" key={i}>
                <img src={URL.createObjectURL(f)} alt={f.name} />
                <button onClick={() => onPatch({ photos: order.photos.filter((_, j) => j !== i) })}>×</button>
              </div>
            ))}
          </div>

          {(order.photos?.length || 0) < 3 && (
            <button className="field__add" onClick={() => fileRef.current.click()}>
              + Приложить фото ({(order.photos?.length || 0)}/3)
            </button>
          )}
          <input ref={fileRef} type="file" multiple hidden
            accept="image/jpeg,image/png,image/webp" onChange={onFiles} />
        </div>
      </div>

      <p className="summary">
        Вы хотите записаться на {serviceText}
        {order.date ? ` ${formatDayLabel(order.date)} на ${order.time}` : ''}.
        Вам придёт подтверждение записи в боте <b>@{BOT}</b>
      </p>

      {error && <div className="form__error">{error}</div>}

      <div className="step__foot">
        <span className="price">{price}₽</span>
        <button className="btn-next" onClick={submit} disabled={sending}>
          {sending ? 'Отправляем…' : 'Записаться'}
        </button>
      </div>
    </div>
  );
}