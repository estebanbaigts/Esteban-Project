import * as THREE from 'three'

/**
 * Direction du soleil, partagée par la lumière directionnelle et le faisceau
 * volumétrique simulé (SunBeam) pour qu'ils soient toujours alignés.
 *
 * Soleil bas (~28° au-dessus de l'horizon), au nord-est, derrière la fenêtre :
 * la tache de lumière tombe au centre de la pièce, sur le tapis.
 */
export const SUN_OFFSET = new THREE.Vector3(3.2, 6, -11)

/** Vecteur unitaire allant DU soleil VERS la pièce. */
export const SUN_DIRECTION = SUN_OFFSET.clone().negate().normalize()

export const SUN_COLOR = '#ffb46b'
