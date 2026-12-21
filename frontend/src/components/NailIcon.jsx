import { NAIL_PATHS } from '../icons/nailPaths.js';

export default function NailIcon({ shape, active = false }) {
  return (
    <svg className="nail-icon" viewBox="56 14 88 212" aria-hidden="true">
      <path d={NAIL_PATHS[shape]}
        fill={active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.16)'}
        stroke="#fff"
        strokeWidth={active ? 2.4 : 1.6}
        strokeLinejoin="round" />
    </svg>
  );
}