/**
 * Générateur pseudo-aléatoire déterministe (mulberry32).
 *
 * On l'utilise partout où l'on « saupoudre » de la variation (couleurs des
 * livres, lames de parquet, étoiles…) : avec une graine fixe, la chambre est
 * identique à chaque chargement, ce qui facilite la direction artistique.
 */
export function createRng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  return {
    /** Flottant dans [0, 1[. */
    next,
    /** Flottant dans [min, max[. */
    range: (min: number, max: number) => min + (max - min) * next(),
    /** Entier dans [min, max]. */
    int: (min: number, max: number) => Math.floor(min + (max - min + 1) * next()),
    /** Élément aléatoire d'un tableau. */
    pick: <T,>(items: readonly T[]): T => items[Math.floor(next() * items.length)],
  }
}

export type Rng = ReturnType<typeof createRng>
