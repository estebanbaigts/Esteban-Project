import { useEffect, useState } from 'react'
import { PROFILE, publicUrl, type TimelineEntry } from '@/config/profile'
import { IS_TOUCH } from '@/input/device'
import { gameStore } from '@/state/gameStore'

/**
 * Fiche « À propos » (ouverte par le CV du bureau) et « Contact » (ouverte
 * par le téléphone de la table de nuit). Deux onglets, un seul panneau :
 * on passe de l'un à l'autre sans revenir dans la chambre.
 *
 * Contenu : src/config/profile.ts — les champs vides ne sont pas affichés.
 * Toujours montée (masquée en CSS) pour que le bouton `.lock-trigger`
 * existe dès le départ.
 */

function Timeline({ title, entries }: { title: string; entries: TimelineEntry[] }) {
  if (entries.length === 0) return null
  return (
    <section className="info-section">
      <h3>{title}</h3>
      <ul className="info-timeline">
        {entries.map((e) => (
          <li key={`${e.period}${e.title}`}>
            <span className="info-period">{e.period}</span>
            <strong>{e.title}</strong>
            <span className="info-place">{e.place}</span>
            {e.detail && <p>{e.detail}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Presse-papiers refusé : on laisse l'adresse sélectionnable.
    }
  }
  return (
    <div className="info-email">
      <a href={`mailto:${email}`}>{email}</a>
      <button onClick={copy}>{copied ? 'Copiée ✓' : 'Copier'}</button>
    </div>
  )
}

export function InfoPanel() {
  const panel = gameStore.use((s) => s.infoPanel)
  const [tab, setTab] = useState<'about' | 'contact'>('about')
  useEffect(() => {
    if (panel) setTab(panel)
  }, [panel])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && gameStore.get().infoPanel) gameStore.set({ infoPanel: null })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const links = [
    PROFILE.linkedin && { label: 'LinkedIn', href: PROFILE.linkedin },
    PROFILE.github && { label: 'GitHub', href: PROFILE.github },
    PROFILE.website && PROFILE.website,
  ].filter(Boolean) as { label: string; href: string }[]

  const cvButtons = PROFILE.cvFiles.length > 0 && (
    <div className="info-cvs">
      {PROFILE.cvFiles.map((cv, i) => (
        <a key={cv.file} className={`info-cta ${i > 0 ? 'is-secondary' : ''}`} href={publicUrl(cv.file)} download target="_blank" rel="noreferrer">
          {cv.label} ↓
        </a>
      ))}
    </div>
  )

  return (
    <div className={`info-panel ${panel ? 'is-open' : ''}`} aria-hidden={!panel}>
      <div className="info-card" role="dialog" aria-label={tab === 'about' ? 'À propos' : 'Contact'}>
        <header className="info-header">
          <div>
            <p className="info-kicker">{PROFILE.role}</p>
            <h2 className="info-title">{PROFILE.name}</h2>
          </div>
          <div className="info-tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'about'} className={tab === 'about' ? 'is-active' : ''} onClick={() => setTab('about')}>
              À propos
            </button>
            <button role="tab" aria-selected={tab === 'contact'} className={tab === 'contact' ? 'is-active' : ''} onClick={() => setTab('contact')}>
              Contact
            </button>
          </div>
        </header>

        <div className="info-body">
          {tab === 'about' ? (
            <>
              {PROFILE.availability && <p className="info-availability">{PROFILE.availability}</p>}
              {PROFILE.bio && <p className="info-bio">{PROFILE.bio}</p>}
              {cvButtons}
              <Timeline title="Expérience" entries={PROFILE.experience} />
              <Timeline title="Formation" entries={PROFILE.education} />
              {PROFILE.skills.length > 0 && (
                <section className="info-section">
                  <h3>Compétences</h3>
                  <ul className="info-skills">
                    {PROFILE.skills.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </section>
              )}
              {PROFILE.certifications.length > 0 && (
                <section className="info-section">
                  <h3>Certification</h3>
                  <p className="info-plain">{PROFILE.certifications.join(' · ')}</p>
                </section>
              )}
              {PROFILE.languages.length > 0 && (
                <section className="info-section">
                  <h3>Langues</h3>
                  <p className="info-plain">{PROFILE.languages.join(' · ')}</p>
                </section>
              )}
            </>
          ) : (
            <>
              <p className="info-bio">Un projet, une question, une opportunité ? Écris-moi, je réponds avec plaisir.</p>
              {PROFILE.email && <CopyEmail email={PROFILE.email} />}
              <ul className="info-links">
                {links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noreferrer">
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
              {cvButtons}
            </>
          )}
        </div>

        <footer className="info-footer">
          <button className="info-back lock-trigger">Retour dans la chambre</button>
          {!IS_TOUCH && <p className="info-hint">Échap pour fermer</p>}
        </footer>
      </div>
    </div>
  )
}
