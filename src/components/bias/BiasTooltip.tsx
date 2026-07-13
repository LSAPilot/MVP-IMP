import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { Tooltip } from '@base-ui/react/tooltip';
import type { BiasDirectionMeta } from '../../lib/bias-taxonomy';

interface BiasTooltipProps {
  /** Kurzes Label der Stelle (1 Zeile). */
  label: string;
  /** Taxonomie-Metadaten (Farbe + Kurzform der Richtung). */
  meta: BiasDirectionMeta;
  triggerClassName?: string;
  triggerStyle?: CSSProperties;
  /** Zusätzliche Props/Handler für das Trigger-Element (Klick, Tastatur, ARIA). */
  triggerProps?: HTMLAttributes<HTMLSpanElement>;
  children: ReactNode;
}

/**
 * Hover-/Fokus-Tooltip (Base UI) für eine markierte Bias-Stelle.
 * Zeigt knapp die Richtung + das Label. Das Trigger-Element ist ein inline
 * `<span>`, damit der Lesefluss erhalten bleibt.
 */
export function BiasTooltip({
  label,
  meta,
  triggerClassName,
  triggerStyle,
  triggerProps,
  children,
}: BiasTooltipProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={<span />}
        className={triggerClassName}
        style={triggerStyle}
        delay={0}
        {...triggerProps}
      >
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" align="start" sideOffset={8} className="z-50">
          <Tooltip.Popup className="origin-[var(--transform-origin)] scale-95 rounded-ui border border-ui-border bg-ui-bg px-3 py-2 font-ui text-[12.5px] leading-snug text-ui-text opacity-0 transition duration-150 data-[open]:scale-100 data-[open]:opacity-100 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:transition-none">
            <span className="flex items-center gap-2">
              <span
                className="inline-block rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide"
                style={{ backgroundColor: meta.bg, color: meta.text }}
              >
                {meta.short}
              </span>
              <span className="font-medium whitespace-nowrap">{label}</span>
            </span>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
