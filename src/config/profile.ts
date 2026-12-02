/**
 * Profil d'Esteban : tout ce qu'affichent la fiche « À propos » (CV posé sur
 * le bureau) et la fiche « Contact » (téléphone sur la table de nuit).
 *
 * Source : CV d'Esteban (public/cv/). Les champs vides ne sont pas affichés.
 * Les CV PDF sont servis depuis `public/cv/`.
 */

export interface TimelineEntry {
  /** Période (« 2025 — aujourd'hui »). */
  period: string
  title: string
  /** Entreprise, école… */
  place: string
  detail?: string
}

export const PROFILE = {
  name: 'Esteban Baigts',
  role: 'Ingénieur IA, automatisation & développement web',
  bio: 'Développeur orienté IA, automatisation et web. Je conçois des agents IA et des workflows connectés aux outils métier (API Claude et OpenAI, Make, n8n, UiPath certifié), et je développe les applications web qui les portent (React, Node.js, Cloudflare Workers). Fondateur d’Elixyre, agence d’automatisation et d’agents IA pour PME.',
  availability: 'Disponible immédiatement en freelance ou CDD',
  email: 'esteban12baigts@gmail.com',
  linkedin: 'https://www.linkedin.com/in/esteban-baigts-elixyre',
  github: 'https://github.com/estebanbaigts',
  website: { label: 'Elixyre', href: 'https://elixyre.fr' },
  /** CV téléchargeables (fichiers dans public/cv/). */
  cvFiles: [
    { label: 'CV en français', file: 'cv/CV_Esteban_Baigts_FR.pdf' },
    { label: 'CV in English', file: 'cv/CV_Esteban_Baigts_EN.pdf' },
  ],
  experience: [
    {
      period: '2026 · 3 mois',
      title: 'Développeur freelance automatisation',
      place: 'Morning',
      detail: 'Automatisation de bout en bout des commissions brokers et des demandes d’achat (Attio, Spendesk, Pivot) : plus de 1 000 commissions traitées, 5 h gagnées par semaine.',
    },
    {
      period: '2025 — aujourd’hui',
      title: 'Fondateur',
      place: 'Elixyre',
      detail: 'Agence d’automatisation et d’agents IA pour PME : agents connectés à l’API Claude, pipelines Make et n8n, audit automatisé de prospects (1 h au lieu de 4 h).',
    },
    {
      period: '2025 — 2026',
      title: 'Ingénieur développement',
      place: 'Groupe SOS',
      detail: 'Chatbots basés sur des LLM (450 utilisateurs), workflows d’automatisation et intégrations d’API IA, en équipe Agile.',
    },
    {
      period: '2024 · 5 mois',
      title: 'Développeur logiciel',
      place: 'Omind Neurotechnologies',
      detail: 'Outils temps réel pour un prototype de recherche : luxmètre logiciel (Python, OpenCV), prototype d’eye-tracker.',
    },
    {
      period: '2024 · 3 mois',
      title: 'Développeur full stack',
      place: 'Masae Analytics',
      detail: 'Blocs applicatifs pour une plateforme d’analyse de données (Python, JavaScript, React, Node.js).',
    },
  ] as TimelineEntry[],
  education: [
    { period: '2020 — 2025', title: 'MSc Fintech et stratégies financières', place: 'Epitech' },
    { period: '2019', title: 'Bac pro ARED', place: 'École Louis Armand' },
  ] as TimelineEntry[],
  certifications: ['UiPath, certification RPA et automatisation (2026)'],
  skills: [
    'Agents IA', 'API Claude & OpenAI', 'Make', 'n8n', 'UiPath', 'Python', 'React', 'TypeScript',
    'Node.js', 'Three.js', 'Cloudflare Workers', 'Docker', 'Swift / SwiftUI', 'OpenCV',
  ],
  languages: ['Français (natif)', 'Anglais professionnel (TOEIC 870)'],
}

/** URL d'un fichier de `public/`, valable aussi sous un sous-dossier (GitHub Pages). */
export const publicUrl = (file: string) => `${import.meta.env.BASE_URL}${file}`
