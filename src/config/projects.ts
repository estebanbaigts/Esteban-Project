/**
 * Projets du portfolio — visuels ET contenu des fiches.
 *
 * Pour ajouter / modifier un projet, tout se passe ici :
 *  - `wall` indique où il se trouve : cadre du mur des projets, cadre de
 *    l'espace photographie, ou appareil de l'espace software ; `size` est la
 *    taille de la surface présentée (œuvre ou écran) ;
 *  - `description`, `technologies`, `demoUrl`, `githubUrl` remplissent la
 *    fiche qui s'ouvre quand on interagit avec le cadre (touche E) ;
 *  - `accent` colore la fiche aux couleurs de l'affiche.
 *
 * Contenus tirés des README et des dépendances de chaque dépôt GitHub.
 */

export type ProjectId = 'summit' | 'automata' | 'void' | 'orbital' | 'nexus' | 'ilanvaro' | 'yumi' | 'poterne' | 'luxmeter'

/** Projets présentés dans un cadre (mur des projets + espace photographie). */
export type FrameProjectId = Exclude<ProjectId, 'yumi' | 'poterne' | 'luxmeter'>

export interface Project {
  id: ProjectId
  title: string
  tagline: string
  /** Taille de l'œuvre (hors cadre) en mètres : [largeur, hauteur]. */
  size: [number, number]
  /** Emplacement : mur des projets, espace photographie ou espace software. */
  wall: 'projects' | 'photo' | 'software'
  /** Type de projet affiché dans la fiche (« Site web », « App macOS & iOS »…). */
  platform: string
  /**
   * Position du centre du cadre sur le mur des projets (mur ouest) :
   * [z le long du mur, y hauteur]. Le cadre de l'espace photo est placé
   * par SleepZone.
   */
  wallPosition?: [number, number]
  /** Couleur d'accent de la fiche (reprise de l'affiche, assez foncée pour un texte blanc). */
  accent: string
  description: string
  technologies: string[]
  demoUrl?: string
  /** Libellé du bouton de démo (défaut : « Voir la démo »). */
  demoLabel?: string
  githubUrl?: string
  /** Contenu pas encore définitif : affiche un badge « Contenu provisoire ». */
  draft?: boolean
}

const GITHUB = 'https://github.com/estebanbaigts'
const PAGES = 'https://estebanbaigts.github.io'

export const PROJECTS: Project[] = [
  {
    id: 'summit',
    title: 'SUMMIT',
    tagline: 'The World Above',
    wall: 'projects',
    platform: 'Site web 3D',
    size: [1.34, 0.95],
    wallPosition: [0.35, 1.68],
    accent: '#d9703a',
    description:
      'Expérience WebGL d’exploration des grands sommets, construite sur des données d’élévation réelles. On part d’un globe 3D où sont placés douze sommets, on plonge sur leur relief, puis on suit l’ascension de l’Everest par la voie du col Sud : onze étapes, profil d’altitude, météo simulée ou en direct.',
    technologies: ['React', 'TypeScript', 'Vite', 'Three.js', 'React Three Fiber', 'GLSL', 'GSAP', 'Lenis', 'Zustand', 'Données d’élévation (MNT)', 'Open-Meteo'],
    demoUrl: `${PAGES}/Summit/`,
    githubUrl: `${GITHUB}/Summit`,
  },
  {
    id: 'automata',
    title: 'AUTOMATA',
    tagline: 'Machine futuriste interactive',
    wall: 'projects',
    platform: 'Site web 3D',
    size: [0.6, 0.84],
    wallPosition: [-0.88, 1.9],
    accent: '#c8612c',
    description:
      'Site vitrine immersif autour d’une machine futuriste entièrement interactive. On la regarde démarrer, on la fait tourner, on la démonte en 34 pièces au fil du défilement, on inspecte ses huit sous-ensembles et on suit l’énergie qui la traverse. Aucune étape de build : des modules ES servis tels quels.',
    technologies: ['Three.js', 'JavaScript (modules ES)', 'GSAP', 'ScrollTrigger', 'Post-processing (bloom)', 'Textures procédurales'],
    demoUrl: `${PAGES}/Automata/`,
    githubUrl: `${GITHUB}/Automata`,
  },
  {
    id: 'void',
    title: 'VOID',
    tagline: 'Creative coding studio',
    wall: 'projects',
    platform: 'Site web 3D',
    size: [0.56, 0.56],
    wallPosition: [-0.88, 1.02],
    accent: '#7b5ea7',
    description:
      'Expérience web expérimentale d’un studio de creative coding fictif : une sphère de chrome liquide, des shaders GLSL écrits à la main et une narration entièrement pilotée par le scroll, avec cinq études interactives (distorsion liquide, chrome, champ de particules, relief de bruit, géométrie qui se transforme).',
    technologies: ['React', 'TypeScript', 'Vite', 'Three.js', 'GLSL', 'GSAP', 'ScrollTrigger', 'Lenis'],
    demoUrl: `${PAGES}/Void/`,
    githubUrl: `${GITHUB}/Void`,
  },
  {
    id: 'orbital',
    title: 'ORBITAL',
    tagline: 'Sound Beyond Limits',
    wall: 'projects',
    platform: 'Site web 3D',
    size: [0.58, 0.8],
    wallPosition: [1.62, 1.9],
    accent: '#c4642a',
    description:
      'Landing page immersive pour ORBITAL One, un casque audio haut de gamme fictif. Le casque, modélisé en 3D temps réel, est le personnage principal : il tourne, se décompose en ses composants internes, change de matière (noir mat, aluminium, titane) et se met en scène au fil du scroll.',
    technologies: ['React', 'TypeScript', 'Vite', 'Three.js', 'React Three Fiber', 'Drei', 'GSAP', 'ScrollTrigger', 'Lenis', 'Zustand'],
    demoUrl: `${PAGES}/Orbital/`,
    githubUrl: `${GITHUB}/Orbital`,
  },
  {
    id: 'nexus',
    title: 'NEXUS',
    tagline: 'The Digital Universe',
    wall: 'projects',
    platform: 'Site web 3D',
    size: [0.74, 0.5],
    wallPosition: [1.7, 1.06],
    accent: '#4b8559',
    description:
      'Un seul univers 3D que l’on traverse au scroll, du titre au formulaire de contact : cinq mondes alignés dans la même scène, reliés par une trajectoire de caméra. Planètes en shaders, faisceaux volumétriques, hologrammes, et un chargement qui précompile tout pour une intro sans saccade.',
    technologies: ['React', 'TypeScript', 'Vite', 'Three.js', 'React Three Fiber', 'Drei', 'Postprocessing', 'GLSL', 'GSAP', 'ScrollTrigger', 'Lenis'],
    demoUrl: `${PAGES}/Nexus/`,
    githubUrl: `${GITHUB}/Nexus`,
  },
  {
    id: 'ilanvaro',
    title: 'ILAN VARO',
    tagline: 'Photographe',
    wall: 'photo',
    platform: 'Site web 3D',
    size: [1.3, 0.82],
    accent: '#c8693f',
    description:
      'Site vitrine d’un photographe fictif, en 3D. Les douze tirages sont générés en temps réel dans des canvas, sans aucune image : ils forment un anneau qui tourne, se déplient en couloir, se rangent en planche-contact et s’ouvrent dans une visionneuse aux transitions en tuiles. Grain argentique et décalage chromatique liés au défilement.',
    technologies: ['Three.js', 'JavaScript (modules ES)', 'Canvas 2D', 'GLSL'],
    demoUrl: `${PAGES}/Ilan-Varo-Photographe/`,
    githubUrl: `${GITHUB}/Ilan-Varo-Photographe`,
  },
  {
    id: 'yumi',
    title: 'YUMI',
    tagline: 'L’IA de ton encoche qui demande avant d’agir',
    wall: 'software',
    platform: 'App macOS & iOS',
    size: [0.3, 0.225],
    accent: '#c4642a',
    description:
      'Un petit assistant qui vit dans l’encoche du Mac. On lui demande en langage naturel d’ajouter un rappel, un événement ou une tâche Notion : Yumi montre exactement ce qui va changer, attend ton clic, puis vérifie que c’est vraiment fait. Il suit aussi tes sessions Claude Code en direct, et vit sur iPhone avec widgets et Live Activities.',
    technologies: ['Swift 6', 'SwiftUI', 'AppKit', 'EventKit', 'WidgetKit', 'ActivityKit', 'Apple Intelligence', 'Claude Code', 'Ollama'],
    demoUrl: `${PAGES}/Yumi/`,
    demoLabel: 'Voir le site',
    githubUrl: `${GITHUB}/Yumi`,
  },
  {
    id: 'poterne',
    title: 'POTERNE',
    tagline: 'Tes données restent chez toi',
    wall: 'software',
    platform: 'Extension Chrome',
    size: [0.38, 0.285],
    accent: '#4b8559',
    description:
      'Une extension Chrome open source qui remplace, directement sur ton appareil, les données sensibles qu’elle reconnaît (e-mail, IBAN, numéros…) par des étiquettes avant l’envoi à ChatGPT, Claude ou Gemini, puis les remet en clair dans la réponse. Le moteur tourne sans réseau ; un site vitrine en Three.js présente le projet.',
    technologies: ['TypeScript', 'Chrome Manifest V3', 'Three.js', 'Vite', 'Vitest', 'Playwright'],
    githubUrl: `${GITHUB}/Poterne`,
  },
  {
    id: 'luxmeter',
    title: 'LUXMETER',
    tagline: 'Mesurer la lumière avec une webcam',
    wall: 'software',
    platform: 'Script Python',
    size: [0.068, 0.136],
    accent: '#9a7a1c',
    description:
      'Un luxmètre qui mesure en temps réel la luminosité ambiante avec la webcam de l’ordinateur : luminosité moyenne de l’image, qualité de la caméra sur 100 et enregistrement vidéo avec ces mesures incrustées. Né pendant mon stage chez OMIND neurotechnology, sur un projet d’eye tracking où lumière et caméra comptent beaucoup.',
    technologies: ['Python', 'OpenCV'],
    githubUrl: `${GITHUB}/Luxmeter`,
  },
]

export const projectById = (id: ProjectId) => PROJECTS.find((p) => p.id === id)!
