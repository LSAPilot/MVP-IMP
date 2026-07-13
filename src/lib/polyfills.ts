import { Buffer } from 'buffer';

/**
 * gray-matter referenziert intern das globale `Buffer`-Objekt (Node.js).
 * Im Browser existiert das nicht, deshalb stellen wir es hier bereit.
 *
 * Dieser Import muss vor dem ersten gray-matter-Aufruf laufen – daher wird er
 * in `main.tsx` ganz oben als allererster Import eingebunden.
 */
const globalScope = globalThis as typeof globalThis & { Buffer?: typeof Buffer };
if (typeof globalScope.Buffer === 'undefined') {
  globalScope.Buffer = Buffer;
}
