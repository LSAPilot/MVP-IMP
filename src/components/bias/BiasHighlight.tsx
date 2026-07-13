import type { KeyboardEvent, ReactNode } from 'react';
import { useAnnotations } from './annotations-context';
import { BiasTooltip } from './BiasTooltip';
import { getBiasMeta, biasHighlightVars } from '../../lib/bias-taxonomy';
import { usePlugin } from '../plugin/PluginProvider';

/**
 * Dezente Markierung: gepunktete Unterstreichung in der Kategoriefarbe + sehr
 * leichter Tint. Farben kommen als CSS-Variablen aus `biasHighlightVars`.
 * Fokus wird über eine klare Outline signalisiert – bewusst ohne Glow/Schatten.
 */
const HIGHLIGHT_CLASS =
  'cursor-pointer rounded-sm bg-[var(--bias-tint)] px-[0.06em] underline decoration-dotted decoration-[1.5px] decoration-[color:var(--bias-color)] underline-offset-[3.5px] box-decoration-clone transition-colors hover:bg-[var(--bias-tint-strong)] focus-visible:bg-[var(--bias-tint-strong)] focus-visible:[outline:2px_solid_var(--bias-color)] focus-visible:[outline-offset:1px]';

/**
 * Eine im Fließtext markierte Bias-Stelle.
 * - Hover/Fokus → Tooltip mit Kurzinfo
 * - Klick/Enter/Space → öffnet den Drawer mit der Einordnung
 *
 * Wird vom remark-Plugin (`remarkBias`) über das `<bias-highlight>`-Element
 * instanziiert; die ID kommt aus `node.properties.biasId`.
 */
export function BiasHighlight({ id, children }: { id: string; children: ReactNode }) {
  const { enabled } = usePlugin();
  const { annotations, openAnnotation } = useAnnotations();
  const annotation = annotations[id];

  // Plugin deaktiviert oder unbekannte ID → unmarkierter Text, als hätte
  // das Plugin nie in die Seite eingegriffen.
  if (!enabled || !annotation) {
    return <>{children}</>;
  }

  const meta = getBiasMeta(annotation.direction);

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openAnnotation(id);
    }
  };

  return (
    <BiasTooltip
      label={annotation.label}
      meta={meta}
      triggerClassName={HIGHLIGHT_CLASS}
      triggerStyle={biasHighlightVars(annotation.direction)}
      triggerProps={{
        role: 'button',
        tabIndex: 0,
        'aria-haspopup': 'dialog',
        'aria-label': `Markierte Stelle (${meta.label}). Aktivieren für Einordnung.`,
        onClick: () => openAnnotation(id),
        onKeyDown: handleKeyDown,
      }}
    >
      {children}
    </BiasTooltip>
  );
}
