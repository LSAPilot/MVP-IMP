import type { PositionKey } from '../types/article';

/** Reihenfolge der Positions-Tabs im Drawer. */
export const POSITION_KEYS: readonly PositionKey[] = ['current', 'counter', 'neutral'];

interface PositionMeta {
  /** Tab-Beschriftung. */
  label: string;
  /** Kurzer Hinweis über der Formulierung. */
  hint: string;
}

export const POSITION_META: Record<PositionKey, PositionMeta> = {
  current: {
    label: 'Momentane Position',
    hint: 'So steht es aktuell im Text.',
  },
  counter: {
    label: 'Gegenposition',
    hint: 'Wie die andere Seite argumentiert.',
  },
  neutral: {
    label: 'Neutralere Position',
    hint: 'Sachlich abgewogen formuliert.',
  },
};
