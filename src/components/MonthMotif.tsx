import type { MonthMotifKey } from '../lib/predictor'

interface MonthMotifProps {
  motif: MonthMotifKey
  className?: string
}

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

/** Flat, single-colour month doodles drawn with currentColor. */
export default function MonthMotif({ motif, className = '' }: MonthMotifProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {motif === 'snow' && (
        <g {...STROKE}>
          <path d="M20 4 V36 M6 12 L34 28 M34 12 L6 28" />
          <path d="M20 9 L16.5 5.5 M20 9 L23.5 5.5 M20 31 L16.5 34.5 M20 31 L23.5 34.5" strokeWidth="2.8" />
        </g>
      )}

      {motif === 'hearts' && (
        <g fill="currentColor">
          <path d="M20 34 C9 25 4 19 4 13 C4 8 8 4.5 12.5 4.5 C15.8 4.5 18.6 6.4 20 9 C21.4 6.4 24.2 4.5 27.5 4.5 C32 4.5 36 8 36 13 C36 19 31 25 20 34 Z" />
        </g>
      )}

      {motif === 'sprout' && (
        <g>
          <path {...STROKE} d="M20 35 V20" />
          <path
            fill="currentColor"
            fillOpacity="0.8"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
            d="M20 24 C12 24 7 18 7 10 C15 10 20 15 20 24 Z"
          />
          <path
            fill="currentColor"
            fillOpacity="0.55"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
            d="M20 24 C28 24 33 18 33 10 C25 10 20 15 20 24 Z"
          />
        </g>
      )}

      {motif === 'rain' && (
        <g>
          <path
            fill="currentColor"
            fillOpacity="0.75"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
            d="M12 24 C6.5 24 3.5 20 3.5 16 C3.5 12.4 6 9.6 9.4 9.2 C10.8 5.4 14.4 3 18.6 3 C23.6 3 27.6 6.6 28.4 11.2 C32.2 11.5 35.5 14 35.5 17.6 C35.5 21.2 32.6 24 28.6 24 Z"
          />
          <path {...STROKE} d="M13 29 L11 35 M21 29 L19 35 M29 29 L27 35" />
        </g>
      )}

      {motif === 'flower' && (
        <g>
          <path {...STROKE} d="M20 22 V36" />
          <path fill="currentColor" d="M20 30 C24 27 28 28 30 32 C25 33.5 22 32.5 20 30 Z" />
          <g fill="currentColor" fillOpacity="0.85">
            <circle cx="20" cy="8" r="5" />
            <circle cx="28.5" cy="14" r="5" />
            <circle cx="25.3" cy="24" r="5" />
            <circle cx="14.7" cy="24" r="5" />
            <circle cx="11.5" cy="14" r="5" />
          </g>
          <circle cx="20" cy="17" r="4" fill="none" stroke="currentColor" strokeWidth="3" />
        </g>
      )}

      {motif === 'sun' && (
        <g {...STROKE}>
          <circle cx="20" cy="20" r="7.5" fill="currentColor" />
          <path d="M20 5 V8.5 M20 31.5 V35 M5 20 H8.5 M31.5 20 H35 M9.4 9.4 L11.9 11.9 M28.1 28.1 L30.6 30.6 M30.6 9.4 L28.1 11.9 M11.9 28.1 L9.4 30.6" />
        </g>
      )}

      {motif === 'slice' && (
        <g>
          <path
            fill="currentColor"
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinejoin="round"
            d="M4 13 A19 19 0 0 1 36 13 Z"
          />
          <path {...STROKE} d="M4 13 A19 19 0 0 1 36 13" />
          <g fill="currentColor">
            <ellipse cx="14" cy="11" rx="1.6" ry="2.2" />
            <ellipse cx="20" cy="8.5" rx="1.6" ry="2.2" />
            <ellipse cx="26" cy="11" rx="1.6" ry="2.2" />
          </g>
          <path {...STROKE} d="M4 13 H36" />
        </g>
      )}

      {motif === 'icecream' && (
        <g>
          <path
            fill="currentColor"
            fillOpacity="0.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinejoin="round"
            d="M12 19 H28 L20 37 Z"
          />
          <circle
            cx="20"
            cy="13"
            r="8.5"
            fill="currentColor"
            fillOpacity="0.8"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <circle cx="20" cy="3.4" r="2.4" fill="currentColor" />
        </g>
      )}

      {motif === 'pencil' && (
        <g>
          <path
            fill="currentColor"
            fillOpacity="0.55"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinejoin="round"
            d="M8 32 L12 22.5 L28.5 6 L34 11.5 L17.5 28 Z"
          />
          <path fill="currentColor" d="M8 32 L12 22.5 L17.5 28 Z" />
          <path {...STROKE} d="M24.5 10 L30 15.5" strokeWidth="2.8" />
        </g>
      )}

      {motif === 'pumpkin' && (
        <g>
          <ellipse
            cx="20"
            cy="23.5"
            rx="15.5"
            ry="12"
            fill="currentColor"
            fillOpacity="0.45"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <path {...STROKE} d="M14.5 13 C10.5 19 10.5 28 14.5 34 M25.5 13 C29.5 19 29.5 28 25.5 34" strokeWidth="2.8" />
          <path fill="currentColor" d="M19 12 C19 7.5 21 5 24.5 4.5 L25.5 7.5 C23 8 22 9.5 22 12 Z" />
        </g>
      )}

      {motif === 'leaf' && (
        <g>
          <path
            fill="currentColor"
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinejoin="round"
            d="M7 32 C8 16 19 7 34 6 C34 21 25 33 7 32 Z"
          />
          <path {...STROKE} d="M9 30 C15 23 22 16 30 10 M15 24 L14 17 M21 18 L28 19" strokeWidth="2.8" />
        </g>
      )}

      {motif === 'gift' && (
        <g>
          <rect
            x="7"
            y="17"
            width="26"
            height="18"
            rx="3"
            fill="currentColor"
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <rect
            x="4.5"
            y="11.5"
            width="31"
            height="7.5"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.6"
            stroke="currentColor"
            strokeWidth="3.2"
          />
          <path {...STROKE} d="M20 12 V35" strokeWidth="3" />
          <path
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
            d="M20 11.5 C16 3.5 8 5.5 10.5 10 C12.2 12.5 16.5 12 20 11.5 Z M20 11.5 C24 3.5 32 5.5 29.5 10 C27.8 12.5 23.5 12 20 11.5 Z"
          />
        </g>
      )}
    </svg>
  )
}
