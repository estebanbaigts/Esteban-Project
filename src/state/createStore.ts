import { useSyncExternalStore } from 'react'

/**
 * Mini-store réactif (≈ zustand en 20 lignes) partagé entre la scène 3D
 * et l'interface HTML, qui vivent dans deux arbres React distincts
 * (le Canvas de R3F crée son propre renderer).
 *
 *  - `get()` / `set()` : lecture/écriture impérative (ex. dans `useFrame`) ;
 *  - `use(selector)`   : abonnement React, re-rend uniquement si la valeur
 *                        sélectionnée change.
 */
export function createStore<T extends object>(initial: T) {
  let state = initial
  const listeners = new Set<() => void>()

  const get = () => state
  const set = (partial: Partial<T> | ((s: T) => Partial<T>)) => {
    const next = typeof partial === 'function' ? partial(state) : partial
    state = { ...state, ...next }
    listeners.forEach((l) => l())
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }
  const use = <S,>(selector: (s: T) => S) => useSyncExternalStore(subscribe, () => selector(state))

  return { get, set, subscribe, use }
}
