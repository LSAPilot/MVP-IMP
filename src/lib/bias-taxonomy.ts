import type { CSSProperties } from 'react';
import type { BiasDirection } from '../types/article';

/**
 * Bias-Taxonomie: Labels & gedämpfte Farben pro Richtung.
 * Die Farben sind bewusst zurückhaltend (kein Neon), damit Markierungen
 * seriös statt grell wirken.
 */
export interface BiasDirectionMeta {
  key: BiasDirection;
  /** Ausführliches Label, z. B. für Tooltip/Legende. */
  label: string;
  /** Kurzform für Badges/Chips. */
  short: string;
  /** Textfarbe (Badge-Text, Unterstreichung). */
  text: string;
  /** Heller Hintergrund-Ton (Badge, Highlight-Tint). */
  bg: string;
}

export const BIAS_TAXONOMY: Record<BiasDirection, BiasDirectionMeta> = {
  emotional: {
    key: 'emotional',
    label: 'Emotionalisierende Sprache',
    short: 'Emotional',
    text: '#92400E',
    bg: '#FDF6E3',
  },
  einseitig: {
    key: 'einseitig',
    label: 'Einseitige Darstellung',
    short: 'Einseitig',
    text: '#6D28D9',
    bg: '#F3F0FF',
  },
  unbelegt: {
    key: 'unbelegt',
    label: 'Unbelegte Behauptung',
    short: 'Unbelegt',
    text: '#9F1239',
    bg: '#FFF1F2',
  },
  suggestiv: {
    key: 'suggestiv',
    label: 'Suggestive Fragestellung',
    short: 'Suggestiv',
    text: '#1E40AF',
    bg: '#EFF6FF',
  },
};

/** Reihenfolge der Richtungen (für Legende etc.). */
export const BIAS_DIRECTIONS = Object.keys(BIAS_TAXONOMY) as BiasDirection[];

export function isBiasDirection(value: unknown): value is BiasDirection {
  return typeof value === 'string' && value in BIAS_TAXONOMY;
}

export function getBiasMeta(direction: BiasDirection): BiasDirectionMeta {
  return BIAS_TAXONOMY[direction];
}

/**
 * CSS-Custom-Properties für eine markierte Stelle im Fließtext.
 * Bewusst dezent: leichter Tint im Default, etwas kräftiger bei Hover/Fokus.
 */
export function biasHighlightVars(direction: BiasDirection): CSSProperties {
  const meta = BIAS_TAXONOMY[direction];
  return {
    '--bias-color': meta.text,
    '--bias-tint': `${meta.bg}66`,
    '--bias-tint-strong': meta.bg,
  } as CSSProperties;
}
