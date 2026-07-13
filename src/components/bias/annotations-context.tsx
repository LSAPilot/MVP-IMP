import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { BiasAnnotation } from '../../types/article';

interface AnnotationsContextValue {
  /** Alle Annotationen des aktuellen Artikels (ID → Annotation). */
  annotations: Record<string, BiasAnnotation>;
  /** Öffnet den Drawer für die gegebene Annotation-ID. */
  openAnnotation: (id: string) => void;
}

const AnnotationsContext = createContext<AnnotationsContextValue | null>(null);

export function AnnotationsProvider({
  value,
  children,
}: {
  value: AnnotationsContextValue;
  children: ReactNode;
}) {
  return <AnnotationsContext.Provider value={value}>{children}</AnnotationsContext.Provider>;
}

export function useAnnotations(): AnnotationsContextValue {
  const ctx = useContext(AnnotationsContext);
  if (ctx === null) {
    throw new Error('useAnnotations muss innerhalb von <AnnotationsProvider> verwendet werden.');
  }
  return ctx;
}
