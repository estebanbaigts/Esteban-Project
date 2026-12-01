import { useEffect, useState } from 'react'

/**
 * Attend le chargement des polices web avant de monter la scène.
 *
 * Les posters et écrans sont peints en Canvas 2D au montage : si la police
 * n'est pas encore là, le texte serait dessiné avec une police de secours
 * et resterait figé ainsi. Un délai maximum évite de bloquer hors-ligne.
 */
const FONTS = ['800 64px Fraunces', '600 64px Fraunces', '500 32px "Space Grotesk"', '700 32px "Space Grotesk"']

export function useFontsReady(timeoutMs = 2500) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const timeout = new Promise((resolve) => setTimeout(resolve, timeoutMs))
    const fonts = Promise.all(FONTS.map((f) => document.fonts.load(f))).catch(() => undefined)
    Promise.race([fonts, timeout]).then(() => !cancelled && setReady(true))
    return () => {
      cancelled = true
    }
  }, [timeoutMs])

  return ready
}
