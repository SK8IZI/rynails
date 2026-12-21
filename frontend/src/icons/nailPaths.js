export const NAIL_PATHS = {
  square:
    'M68 220 C66 182 66 140 70 100 C74 66 84 44 100 36 C116 44 126 66 130 100 C134 140 134 182 132 220 Z',
  almond:
    'M68 220 C66 180 70 140 80 104 C88 74 100 56 100 30 C100 56 112 74 120 104 C130 140 134 180 132 220 Z',
  oval:
    'M68 220 C64 178 70 130 82 98 C88 84 90 66 100 66 C110 66 112 84 118 98 C130 130 136 178 132 220 Z',
  stiletto:
    'M68 220 C66 186 74 146 86 108 C94 82 100 60 100 22 C100 60 106 82 114 108 C126 146 134 186 132 220 Z',
};

export const LENGTH_SCALE = { S: 0.62, M: 0.74, L: 0.86, XL: 0.98 };

export const SHAPES = [
  { id: 'square',   title: 'Квадрат', lengths: ['S', 'M', 'L', 'XL'], hint: 's m l xl' },
  { id: 'almond',   title: 'Миндаль', lengths: ['M', 'L', 'XL'],      hint: 'm l xl' },
  { id: 'stiletto', title: 'Стилет',  lengths: ['L', 'XL'],           hint: 'l xl' },
  { id: 'oval',     title: 'Овал',    lengths: ['S', 'M'],            hint: 's m' },
];

export const LENGTH_LABELS = { S: 'короткая', M: 'средняя', L: 'длинная', XL: 'очень длинная' };