import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { PROJECTS, projectById, type ProjectId } from '@/config/projects'
import { IS_TOUCH } from '@/input/device'
import { closeProject } from '@/scene/projects/projectFrames'
import { gameStore } from '@/state/gameStore'

/**
 * Fiche d'un projet, affichée pendant que la caméra présente son cadre.
 *
 * Contenu (src/config/projects.ts) : numéro, titre, accroche, description,
 * technologies, liens Démo / GitHub. Navigation : ← → (ou Q/A et D) passent
 * au projet précédent/suivant, Échap referme la fiche.
 *
 * Toujours montée (masquée en CSS) : le bouton « Retour dans la chambre »
 * doit exister dès le départ pour PointerLockControls (`.lock-trigger`).
 */
export function ProjectPanel() {
  const viewing = gameStore.use((s) => s.viewingProject)
  // On garde le dernier projet affiché pendant l'animation de fermeture.
  const [shown, setShown] = useState<ProjectId>(PROJECTS[0].id)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (viewing) setShown(viewing)
  }, [viewing])

  // Changement de projet : le contenu glisse et réapparaît.
  useLayoutEffect(() => {
    if (!content.current) return
    const tween = gsap.fromTo(content.current.children, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'power3.out', delay: 0.15 })
    return () => {
      tween.kill()
    }
  }, [shown])

  const go = (direction: 1 | -1) => {
    const current = gameStore.get().viewingProject
    if (!current) return
    const index = PROJECTS.findIndex((p) => p.id === current)
    const next = PROJECTS[(index + direction + PROJECTS.length) % PROJECTS.length]
    gameStore.set({ viewingProject: next.id })
  }

  // Raccourcis clavier pendant la visite.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!gameStore.get().viewingProject) return
      if (e.code === 'Escape') closeProject()
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') go(1)
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const project = projectById(shown)
  const index = PROJECTS.findIndex((p) => p.id === shown) + 1

  return (
    <aside
      className={`project-panel ${viewing ? 'is-open' : ''}`}
      aria-hidden={!viewing}
      aria-label={`Projet ${project.title}`}
      style={{ '--accent': project.accent } as CSSProperties}
    >
      <div className="project-card">
        <div ref={content} className="project-content">
          <p className="project-kicker">
            <span>
              Projet {String(index).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')} · {project.platform}
            </span>
            {project.draft && <span className="project-draft">Contenu provisoire</span>}
          </p>
          <h2 className="project-title">{project.title}</h2>
          <p className="project-tagline">{project.tagline}</p>
          <p className="project-description">{project.description}</p>

          <div className="project-section">
            <h3>Technologies</h3>
            {project.technologies.length > 0 ? (
              <ul className="project-tech">
                {project.technologies.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : (
              <p className="project-muted">À préciser.</p>
            )}
          </div>

          <div className="project-links">
            {project.demoUrl && (
              <a className="project-link is-primary" href={project.demoUrl} target="_blank" rel="noreferrer">
                {project.demoLabel ?? 'Voir la démo'} ↗
              </a>
            )}
            {project.githubUrl && (
              <a className="project-link" href={project.githubUrl} target="_blank" rel="noreferrer">
                Code sur GitHub ↗
              </a>
            )}
            {!project.demoUrl && !project.githubUrl && <p className="project-muted">Liens bientôt disponibles.</p>}
          </div>
        </div>

        <footer className="project-footer">
          <div className="project-nav">
            <button className="project-nav-button" onClick={() => go(-1)} aria-label="Projet précédent">
              ←
            </button>
            <button className="project-nav-button" onClick={() => go(1)} aria-label="Projet suivant">
              →
            </button>
          </div>
          <button className="project-back lock-trigger">Retour dans la chambre</button>
        </footer>
        {!IS_TOUCH && <p className="project-hint">← → pour changer de projet · Échap pour revenir</p>}
      </div>
    </aside>
  )
}
