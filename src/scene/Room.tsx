import { Architecture } from './room/Architecture'
import { StaticBatcher } from './StaticBatcher'
import { Door } from './room/Door'
import { Radiator } from './room/Radiator'
import { Window } from './room/Window'
import { DeskZone } from './zones/DeskZone'
import { LoungeZone } from './zones/LoungeZone'
import { MoviePosters } from './zones/MoviePosters'
import { ProjectWall } from './zones/ProjectWall'
import { SleepZone } from './zones/SleepZone'
import { SoftwareCorner } from './zones/SoftwareCorner'

/**
 * Contenu visuel de la chambre, zone par zone. Le tout est enveloppé dans
 * StaticBatcher, qui fusionne le décor statique pour la performance.
 * L'ordre n'a pas d'importance pour le rendu : il suit simplement le plan
 * (docs/ART_DIRECTION.md §3), dans le sens des aiguilles d'une montre.
 */
export function Room() {
  return (
    <StaticBatcher>
      {/* Architecture */}
      <Architecture />
      <Window />
      <Door />
      <Radiator />

      {/* Zones */}
      <DeskZone />
      <ProjectWall />
      <SleepZone />
      <SoftwareCorner />
      <LoungeZone />
      <MoviePosters />
    </StaticBatcher>
  )
}
