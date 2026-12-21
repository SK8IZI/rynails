import { SERVICES } from '../data/services.js';
import { servicePrice, totalPrice } from '../prices.js';

export default function StepService({ order, onPatch, onNext, step, total, price }) {
  const pick = (id) => {
    onPatch({ service: id, shape: null, length: null });
  };

  const selected = !!order.service;
  const shown = selected ? totalPrice(order) : 0;

  return (
    <div className="step">
      <div className="step__head">
        <span>Шаг {step} из {total}</span><span>Услуга</span>
      </div>
      <div className="progress">
        {Array.from({ length: total }).map((_, i) => (
          <i key={i} className={i < step - 1 ? 'on' : ''} />
        ))}
      </div>

      <h2 className="step__title">Что делаем?</h2>

      <div className="cards">
        {SERVICES.map((s) => (
          <button key={s.id}
            className={`card ${order.service === s.id ? 'is-selected' : ''}`}
            onClick={() => pick(s.id)}>
            <span>{s.title}</span>
            <span>{s.priceText}</span>
          </button>
        ))}
      </div>

      <div className="step__foot">
        {selected && <span className="price">{shown}₽</span>}
        <button className="btn-next" disabled={!selected} onClick={onNext}>
          Дальше <span>→</span>
        </button>
      </div>
    </div>
  );
}