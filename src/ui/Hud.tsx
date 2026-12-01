/**
 * Interface en jeu, volontairement minimale pour ne pas casser l'immersion :
 * un point de visée au centre et un rappel discret des commandes.
 */
export function Hud({ visible }: { visible: boolean }) {
  return (
    <div className={`hud ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
      <div className="hud-crosshair" />
      <p className="hud-hint">ZQSD · Souris · Maj pour courir · Échap pour la pause</p>
    </div>
  )
}
