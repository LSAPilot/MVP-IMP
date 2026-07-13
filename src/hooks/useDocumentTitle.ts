import { useEffect } from 'react';

/** Setzt den Tab-Titel für die Dauer des Mounts und stellt ihn danach wieder her. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
