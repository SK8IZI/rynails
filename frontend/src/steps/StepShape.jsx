import { useMemo } from 'react';
import NailPreview from '../components/NailPreview.jsx';
import NailIcon from '../components/NailIcon.jsx';
import { SHAPES, LENGTH_LABELS } from '../icons/nailPaths.js';
import { totalPrice } from '../prices.js';

export default function StepShape({ order, onPatch, onNext, step, total, price }) {
  const shape = SHAPES.find((s) => s.id === (order.shape || 'square')) || SHAPES[0];

  const pickShape = (s) => {
    let len = order.length;
    if (!s.lengths.includes(len)) len = s.lengths[0];
    onPatch({ shape: s.id, length: len });
  };

  const pickLength = (len) => onPatch({ length: len });

  const lengths = shape.lengths;
  const shown = totalPrice(order);

  return (
    <div className="step">
      <div className="step__head">
        <span>Шаг {step} из {total}</span><span>Форма и длина</span>
      </div>
      <div className="progress">
        {Array.from({ length: total }).map((_, i) => (
          <i key={i} className={i < step - 1 ? 'on' : ''} />
        ))}
      </div>

      <h2 className="step__title">Форма и длина</h2>

      <div className="preview-panel">
        <NailPreview shape={shape.id} length={order.length || shape.lengths[0]} />
        <div className="scale">
          {['XL', 'L', 'M', 'S'].map((l) => (
            <span key={l}
              className={order.length === l || (!order.length && shape.lengths[0] === l)
                ? 'scale__label is-on' : 'scale__label'}
              style={{ opacity: shape.lengths.includes(l) ? 1 : 0.35 }}>
              {l}
            </span>
          ))}
        </div>
      </div>

      <div className="cards cards--2">
        {SHAPES.map((s) => (
          <button key={s.id}
            className={`card card--shape ${shape.id === s.id ? 'is-selected' : ''}`}
            onClick={() => pickShape(s)}>
            <div className="card__icon"><NailIcon shape={s.id} active={shape.id === s.id} /></div>
            <div className="card__text">
              <b>{s.title}</b>
              <span>{s.hint}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="lengths">
        {['S', 'M', 'L', 'XL'].map((l) => {
          const disabled = !lengths.includes(l);
          const active = order.length === l;
          return (
            <button key={l}
              disabled={disabled}
              className={`length ${active ? 'is-selected' : ''}`}
              onClick={() => pickLength(l)}>
              {l}
            </button>
          );
        })}
      </div>
      <div className="lengths__hint">
        {order.length ? LENGTH_LABELS[order.length] : 'выберите длину'}
      </div>

      <div className="step__foot">
        <span className="price">{shown}₽</span>
        <button className="btn-next" disabled={!order.length} onClick={onNext}>
          Дальше <span>→</span>
        </button>
      </div>
    </div>
  );
}