import type { BiasAnnotation, BiasPosition, PositionKey } from '../types/article';

/**
 * Künstliche Ladezeit für das (simulierte) Erzeugen einer Position (ms).
 * Bewusst spürbar, damit der Skeleton-Loader sichtbar wird.
 */
export const POSITION_DELAY_MIN = 1200;
export const POSITION_DELAY_MAX = 2200;

function randomDelay(): number {
  return POSITION_DELAY_MIN + Math.random() * (POSITION_DELAY_MAX - POSITION_DELAY_MIN);
}

/**
 * Signatur eines Positions-Ladevorgangs: `(annotationId, position) => Promise<BiasPosition>`.
 * Genau diese Signatur müsste ein späterer echter LLM-/API-Call erfüllen.
 */
export type PositionLoader = (
  annotationId: string,
  position: PositionKey,
) => Promise<BiasPosition>;

/**
 * Erzeugt einen gemockten Positions-Loader.
 *
 * Der Mock schlägt Formulierung + Quellen einer Position in den bereits
 * geladenen Annotationen nach und gibt sie nach einer zufälligen Verzögerung
 * zurück (simuliert das Generieren einer Umformulierung). Für eine echte
 * Anbindung genügt es, den Body zu ersetzen – z. B.:
 *
 *     const res = await fetch(`/api/positions/${annotationId}/${position}`);
 *     return (await res.json()) as BiasPosition;
 *
 * Die Signatur `(annotationId, position) => Promise<BiasPosition>` bleibt identisch.
 */
export function createPositionLoader(
  annotations: Record<string, BiasAnnotation>,
): PositionLoader {
  return async function loadPosition(annotationId, position) {
    await new Promise<void>((resolve) => setTimeout(resolve, randomDelay()));

    const annotation = annotations[annotationId];
    if (!annotation) {
      throw new Error(`Unbekannte Annotation: "${annotationId}".`);
    }
    return annotation.positions[position];
  };
}
