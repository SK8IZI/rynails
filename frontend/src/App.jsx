import { useMemo, useState } from 'react';
import StepService from './steps/StepService.jsx';
import StepShape from './steps/StepShape.jsx';
import StepDesign from './steps/StepDesign.jsx';
import StepDate from './steps/StepDate.jsx';
import StepConfirm from './steps/StepConfirm.jsx';
import { totalPrice, serviceById } from './prices.js';

const EMPTY_ORDER = {
  service: null,
  shape: null,
  length: null,
  design: null,      // null | 'moodboard' | 'inspo'
  designPhotos: [],
  date: null,
  time: null,
  name: '',
  phone: '',
  username: '',
  comment: '',
  photos: [],
};

export default function App() {
  const [order, setOrder] = useState(EMPTY_ORDER);
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);

  const svc = serviceById(order.service);
  const stepIds = useMemo(() => {
    const arr = ['service'];
    if (svc?.shapes) arr.push('shape');
    arr.push('design', 'date', 'confirm');
    return arr;
  }, [svc]);

  const current = stepIds[step];
  const price = totalPrice(order);

  const patch = (p) => setOrder((o) => ({ ...o, ...p }));
  const next = () => setStep((s) => Math.min(s + 1, stepIds.length - 1));

  if (sent) {
    return (
      <div className="app">
        <div className="done">
          <h2>Заявка отправлена ✦</h2>
          <p>Вскоре вам придёт подтверждение записи в боте <b>@rynails_bot</b>.</p>
          <button className="btn-next" onClick={() => window.Telegram?.WebApp?.close()}>
            Закрыть
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app__logo">RyNails</header>

      {current === 'service' && (
        <StepService order={order} onPatch={patch} onNext={next}
          step={step + 1} total={stepIds.length} price={price} />
      )}

      {current === 'shape' && (
        <StepShape order={order} onPatch={patch} onNext={next}
          step={step + 1} total={stepIds.length} price={price} />
      )}

      {current === 'design' && (
        <StepDesign order={order} onPatch={patch} onNext={next}
          step={step + 1} total={stepIds.length} price={price} />
      )}

      {current === 'date' && (
        <StepDate order={order} onPatch={patch} onNext={next}
          step={step + 1} total={stepIds.length} price={price} />
      )}

      {current === 'confirm' && (
        <StepConfirm order={order} onPatch={patch} price={price}
          step={step + 1} total={stepIds.length} onDone={() => setSent(true)} />
      )}
    </div>
  );
}
