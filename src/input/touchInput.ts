/**
 * Entrées tactiles partagées entre l'interface HTML (joystick, zone de
 * regard) et la scène 3D (Player, TouchLook, InteractionSystem).
 *
 * Objet mutable lu à chaque frame : aucune re-render React.
 */
export const touchInput = {
  /** Joystick : x = droite, y = avant, chacun dans [-1, 1]. */
  move: { x: 0, y: 0 },
  /** Glissement du doigt accumulé depuis la dernière frame (pixels). */
  look: { x: 0, y: 0 },
  /** Dernier « tap » sur la scène, en coordonnées normalisées (NDC), à consommer. */
  tap: null as { x: number; y: number } | null,
}
