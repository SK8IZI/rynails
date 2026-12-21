import { NAIL_PATHS, LENGTH_SCALE } from '../icons/nailPaths.js';

export default function NailPreview({ shape = 'square', length = 'M' }) {
  const d = NAIL_PATHS[shape];
  const scaleY = LENGTH_SCALE[length] ?? 0.74;

  return (
    <svg className="nail-preview" viewBox="0 0 200 260"
         role="img" aria-label={`Форма ${shape}, длина ${length}`}>
      <defs>
        <linearGradient id="nailBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F7A8C6" />
          <stop offset="45%" stopColor="#E96A9C" />
          <stop offset="100%" stopColor="#C2477A" />
        </linearGradient>
        <linearGradient id="nailSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F7E6D2" />
          <stop offset="100%" stopColor="#E6CDB2" />
        </linearGradient>
        <linearGradient id="nailGloss" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="45%" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="nailClip"><path d={d} /></clipPath>
        <filter id="nailShadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="12"
            floodColor="#4A0C21" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse cx="100" cy="230" rx="48" ry="11" fill="#4A0C21" opacity="0.18" />
      <path d="M54 220 C54 204 76 194 100 194 C124 194 146 204 146 220 Z"
            fill="url(#nailSkin)" />

      <g key={shape} className="nail"
         style={{ transform: `scale(1, ${scaleY})` }}
         filter="url(#nailShadow)">
        <path className="nail-pop" d={d} fill="url(#nailBody)" />
        <rect x="40" y="0" width="120" height="230"
              fill="url(#nailGloss)" clipPath="url(#nailClip)" />
        <path d={d} fill="none" stroke="#FFFFFF"
              strokeOpacity="0.55" strokeWidth="1.6" />
      </g>
    </svg>
  );
}