/** Leitet bis zu zwei Initialen aus einem Namen ab, z. B. für Avatar-Kreise. */
export function initialsFor(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
