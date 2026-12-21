import { useEffect, useMemo, useState } from 'react';
import { SCHEDULE, WEEKEND_FEE, isWeekend, formatDayLabel } from '../data/schedule.js';
import { getBusySlots } from '../api.js';
import { totalPrice } from '../prices.js';

const WEEKDAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

export default function StepDate({ order, onPatch, onNext, step, total }) {
  const [occupied, setOccupied] = useState({});

  const refresh = () => {
    getBusySlots('2026-01').then(setOccupied).catch(() => {});
  };

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, []);

  const cells = useMemo(() => {
    const first = new Date(2026, 0, 1);
    const offset = (first.getDay() + 6) % 7; // ПН = 0
    const daysInMonth = 31;
    const arr = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      arr.push(`2026-01-${String(d).padStart(2, '0')}`);
    }
    return arr;
  }, []);

  const pickDate = (iso) => {
    if (!SCHEDULE[iso]) return;
    onPatch({ date: iso, time: null });
  };

  const date = order.date;
  const times = date ? SCHEDULE[date] || [] : [];
  const shown = totalPrice(order);

  const isBusy = (t) => (occupied[date] || []).includes(t) && order.time !== t;

  return (
    <div className="step">
      <div className="step__head">
        <span>Шаг {step} из {total}</span><span>Выбери дату</span>
      </div>
      <div className="progress">
        {Array.from({ length: total }).map((_, i) => (
          <i key={i} className={i < step - 1 ? 'on' : ''} />
        ))}
      </div>

      <h2 className="step__title">Выбери дату</h2>

      <div className="calendar">
        <div className="calendar__month">Январь 2026</div>
        <div className="calendar__line" />
        <div className="calendar__grid">
          {WEEKDAYS.map((w) => <span key={w} className="calendar__wd">{w}</span>)}
          {cells.map((iso, i) => {
            if (!iso) return <span key={`e${i}`} />;
            const day = Number(iso.slice(-2));
            const available = !!SCHEDULE[iso];
            const weekend = isWeekend(iso);
            const selected = date === iso;
            return (
              <button key={iso}
                type="button"
                disabled={!available}
                onClick={() => pickDate(iso)}
                className={[
                  'calendar__day',
                  available ? 'is-available' : 'is-off',
                  weekend && available ? 'is-weekend' : '',
                  selected ? 'is-selected' : '',
                ].join(' ')}>
                {day}
                {weekend && available && <span className="calendar__star">✦</span>}
              </button>
            );
          })}
        </div>
        <div className="calendar__hint">✦ суббота и воскресенье +300₽</div>
      </div>

      {date && (
        <div className="times">
          <div className="times__title">Время на {formatDayLabel(date)}</div>
          <div className="times__list">
            {times.map((t) => {
              const busy = isBusy(t);
              return (
                <button key={t}
                  disabled={busy}
                  onClick={() => onPatch({ time: t })}
                  className={[
                    'times__slot',
                    busy ? 'is-busy' : '',
                    order.time === t ? 'is-selected' : '',
                  ].join(' ')}>
                  <b>{t}</b>
                  {busy && <span>занято</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="step__foot">
        <span className="price">{shown}₽</span>
        <button className="btn-next" disabled={!date || !order.time} onClick={onNext}>
          Дальше <span>→</span>
        </button>
      </div>
    </div>
  );
}