import { useRef, useState } from 'react';
import { totalPrice, servicePrice } from '../prices.js';
import { DESIGN_FEE } from '../data/services.js';

export default function StepDesign({ order, onPatch, onNext, step, total }) {
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const toggle = (v) => {
    if (order.design === v) {
      onPatch({ design: null, designPhotos: [] });
    } else {
      onPatch({ design: v, designPhotos: [] });
    }
  };

  const onFiles = (e) => {
    const files = [...e.target.files];
    const left = 3 - (order.designPhotos?.length || 0);
    if (files.length > left) setError(`Можно не больше 3 фото (осталось ${left})`);
    else setError('');
    onPatch({ designPhotos: [...(order.designPhotos || []), ...files.slice(0, left)] });
    e.target.value = '';
  };

  const remove = (i) => {
    onPatch({ designPhotos: order.designPhotos.filter((_, j) => j !== i) });
  };

  const base = servicePrice(order);
  const sum = totalPrice(order);

  return (
    <div className="step">
      <div className="step__head">
        <span>Шаг {step} из {total}</span><span>Дизайн</span>
      </div>
      <div className="progress">
        {Array.from({ length: total }).map((_, i) => (
          <i key={i} className={i < step - 1 ? 'on' : ''} />
        ))}
      </div>

      <h2 className="step__title">Дизайн</h2>

      <div className="cards">
        <button className={`card ${order.design === 'moodboard' ? 'is-selected' : ''}`}
          onClick={() => toggle('moodboard')}>
          <span>Мудборд</span><span>300₽</span>
        </button>
        <button className={`card ${order.design === 'inspo' ? 'is-selected' : ''}`}
          onClick={() => toggle('inspo')}>
          <span>Инспо</span><span>300₽</span>
        </button>
      </div>

      {order.design && (
        <div className="upload">
          <div className="upload__title">Приложи до 3 фото</div>

          <div className="thumbs">
            {(order.designPhotos || []).map((f, i) => (
              <div className="thumb" key={i}>
                <img src={URL.createObjectURL(f)} alt={f.name} />
                <button onClick={() => remove(i)}>×</button>
              </div>
            ))}
          </div>

          {(order.designPhotos?.length || 0) < 3 && (
            <button className="upload__btn" onClick={() => fileRef.current.click()}>
              + Добавить фото ({(order.designPhotos?.length || 0)}/3)
            </button>
          )}
          <input ref={fileRef} type="file" multiple hidden
            accept="image/jpeg,image/png,image/webp" onChange={onFiles} />
          {error && <div className="upload__error">{error}</div>}
        </div>
      )}

      <div className="step__foot">
        <span className="price">{sum}₽</span>
        <button className="btn-next" onClick={onNext}>
          Дальше <span>→</span>
        </button>
      </div>
    </div>
  );
}