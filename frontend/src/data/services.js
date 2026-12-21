export const SERVICES = [
  { id: 'extension',  title: 'Наращивание',      priceText: '2400-3000₽', base: 2400, shapes: true },
  { id: 'correction', title: 'Коррекция',        priceText: '2200-2600₽', base: 2200, shapes: true },
  { id: 'own',        title: 'На свои',          priceText: '2000₽',      base: 2000, shapes: false },
  { id: 'removal',    title: 'Снятие + маникюр', priceText: '1500₽',      base: 1500, shapes: false },
];

export const LENGTH_PRICE = {
  extension:  { S: 2400, M: 2600, L: 2800, XL: 3000 },
  correction: { S: 2200, M: 2400, L: 2600 },
};

export const DESIGN_FEE = 300;