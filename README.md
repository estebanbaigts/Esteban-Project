# Esteban's Room — Portfolio 3D

Un portfolio à explorer comme un petit jeu vidéo indépendant : une chambre
chaleureuse, entièrement en 3D, où les projets sont accrochés aux murs.

> État actuel : la chambre complète (direction artistique, mobilier,
> éclairage, déplacement, collisions, son, radio) **et** les interactions du
> mur des projets.

## Démarrer

```bash
npm install
npm run dev
```

Puis ouvrir l'URL affichée (par défaut http://localhost:5173).

| Commande            | Rôle                                   |
| ------------------- | -------------------------------------- |
| `npm run dev`       | serveur de développement (HMR)         |
| `npm run build`     | vérification TypeScript + build prod   |
| `npm run preview`   | sert le build de production            |
| `npm run typecheck` | vérification TypeScript seule          |

## Mise en ligne

Le site est publié sur **GitHub Pages** :
https://estebanbaigts.github.io/Esteban-Project/

Chaque push sur `main` le redéploie automatiquement
(`.github/workflows/deploy.yml` : `npm ci` → `npm run build` → publication de
`dist/`). On peut aussi relancer un déploiement depuis l'onglet **Actions**
(« Deploy to GitHub Pages » → *Run workflow*).

Prérequis, une seule fois, dans les réglages du dépôt :

1. le dépôt doit être **public** (GitHub Pages sur un dépôt privé demande un
   compte payant) ;
2. **Settings → Pages → Build and deployment → Source : GitHub Actions**.

## Commandes en jeu

| Touche                   | Action                 |
| ------------------------ | ---------------------- |
| Z Q S D / W A S D / ↑←↓→ | se déplacer            |
| Souris                   | regarder autour        |
| E (R, F)                 | interagir (viser l'objet avec le point central) |
| Maj                      | marcher plus vite      |
| M                        | couper / remettre le son |
| Échap                    | pause                  |

La sensibilité de la souris se règle sur l'écran d'accueil / de pause
(mémorisée dans le navigateur).

### À propos & contact

- **CV sur le bureau** (porte-documents) → fiche « À propos » : présentation,
  disponibilité, expériences, formation, compétences, CV FR / EN à télécharger ;
- **téléphone rétro sur la table de nuit** → fiche « Contact » : e-mail (avec
  bouton copier), LinkedIn, GitHub, Elixyre.

Tout le contenu se modifie dans **`src/config/profile.ts`** ; les CV sont dans
`public/cv/`.

### Sur mobile

Le site détecte les écrans tactiles : **joystick** en bas à gauche pour se
déplacer, **glisser le doigt** pour regarder, **toucher un objet** pour
l'ouvrir (ou le gros bouton d'action en bas à droite), bouton **pause** en haut
à gauche. Le rendu démarre directement en mode léger.

### Guidage

Au premier lancement, trois bulles guident le visiteur (se déplacer → ouvrir
un projet → les autres objets). Le guidage ne s'affiche qu'une fois
(mémorisé dans le navigateur) et peut être passé.

### Les projets

Neuf projets sont exposés dans la chambre :

- **mur des projets** (cadres) : SUMMIT, AUTOMATA, VOID, ORBITAL, NEXUS ;
- **espace photographie** (au-dessus du lit) : Ilan Varo Photographe ;
- **espace software** (appareils sur la console) : Yumi (app macOS & iOS),
  Poterne (extension Chrome), Luxmeter (script Python).

Viser un cadre ou un appareil (il s'avance légèrement) puis **E** : la caméra
glisse jusqu'à lui, il s'agrandit et la fiche du projet s'ouvre (type de
projet, description, technologies, liens Démo / GitHub).

| Touche              | Action                         |
| ------------------- | ------------------------------ |
| ← → (ou Q/A et D)   | projet précédent / suivant     |
| Échap               | revenir dans la chambre        |

Tout le contenu se modifie dans **`src/config/projects.ts`** : texte,
technologies, `demoUrl`, `githubUrl`, couleur d'accent. Les boutons de liens
n'apparaissent que si l'URL est renseignée ; `draft: true` affiche un badge
« Contenu provisoire » (à retirer une fois les vrais textes en place).

### La radio

Sur le buffet du mur des projets. Viser la radio puis :

| Touche | Action |
| ------ | ------ |
| **E**  | allumer / éteindre |
| **R**  | changer de station |
| **F**  | ouvrir la playlist Spotify d'Esteban |

La musique des stations est **générée en direct** par la Web Audio API
(accords, basse, batterie, mélodie, craquements de vinyle — aucun fichier,
aucun service externe) et **diffusée depuis la radio** : le son est
spatialisé, plus fort quand on s'approche et placé à gauche ou à droite selon
le regard. Elle fonctionne donc partout, et ne se répète jamais à l'identique.

- **Lo-fi Chambre** : lo-fi chill, swing léger, souffle de vinyle (76 BPM) ;
- **Tokyo Night** : city pop japonaise des années 80 (102 BPM).

Les stations se décrivent en quelques lignes dans `src/audio/stations.ts`
(tempo, grille d'accords, rythmique…) : facile d'en ajouter.

La playlist Spotify (identifiant dans `src/config/music.ts`) s'ouvre dans un
panneau : Spotify ne permet pas de récupérer son flux audio, elle ne peut donc
pas sortir « de la radio » en son 3D. Sans compte Spotify connecté, Spotify ne
diffuse que des extraits de 30 s ; là où son lecteur est bloqué, une carte
« Écouter sur Spotify » ouvre la playlist dans un nouvel onglet.

### Son

Les bruits de pas sont **synthétisés** en temps réel (Web Audio API, aucun
fichier audio) : « toc » boisé sur le parquet, frottement étouffé sur le tapis,
légères variations à chaque pas. Touche **M** pour couper le son.

### Vue extérieure

Par la fenêtre : un paysage japonais en 3D (mont Fuji enneigé, collines en
strates, lac, torii, pagode, maisons, cerisiers en fleurs et pétales) avec une
vraie parallaxe quand on se déplace — voir `src/scene/environment/Exterior.tsx`.

Les touches sont lues par **code physique** (`KeyboardEvent.code`) : AZERTY et
QWERTY fonctionnent sans réglage.

### Options d'URL (développement)

| Paramètre              | Effet                                                    |
| ---------------------- | -------------------------------------------------------- |
| `?debug`               | colliders Rapier, compteur FPS, stats sur `window.__renderInfo` |
| `?quality=low`         | désactive l'occlusion ambiante                           |
| `?spawn=x,z,yaw,pitch` | position (m) et orientation (degrés) de départ           |
| `?autostart`           | saute l'écran d'accueil, déplacement sans verrou souris  |

Exemple : `/?spawn=0.9,0.4,90,0` place la caméra face au mur des projets.

## Stack

React 19 · TypeScript · Vite · Three.js · React Three Fiber · Drei ·
Rapier (`@react-three/rapier`) · postprocessing · GSAP.

## Architecture

```
src/
├── config/          # Données : dimensions, implantation, projets, profil, options d'URL
├── theme/           # Palette (source unique des couleurs)
├── textures/        # Textures peintes en Canvas 2D (parquet, posters, écrans, ciel…)
├── materials/       # Bibliothèque de matériaux partagés
├── input/           # Détection tactile, joystick / regard au doigt
├── interaction/     # Objets interactifs (viser + E, R, F… ou toucher)
├── state/           # Store partagé entre la scène 3D et l'interface
├── physics/         # Prop (meuble + colliders boîte), colliders des murs
├── player/          # Contrôleur à la première personne + clavier
├── scene/
│   ├── Experience.tsx   # Canvas, physique, lumière, post-process
│   ├── Room.tsx         # Assemblage de la chambre, zone par zone
│   ├── environment/     # Soleil, faisceau, paysage japonais, post-process, performance
│   ├── room/            # Architecture : murs percés, fenêtre, porte, radiateur
│   ├── props/           # Objets : plantes, livres, lampes, cadres, Gaïa, radio, passions…
│   ├── projects/        # Cadres et appareils interactifs + chorégraphie de caméra (GSAP)
│   └── zones/           # Bureau, mur des projets, coin nuit, software, détente, affiches
├── audio/           # Son : pas, radio générative spatialisée, stations
├── ui/              # Accueil / pause, HUD, fiches projet & profil, guidage, mobile
└── hooks/
```

Principes :

- **Zéro asset externe** : toutes les textures sont peintes en code au
  chargement → style homogène, poids minimal, retouches faciles.
- **Données séparées du rendu** : déplacer un meuble = modifier
  `src/config/room.ts`, ajouter un projet = modifier `src/config/projects.ts`.
- **Performance** (objectif ≥ 50 FPS) :
  - `StaticBatcher` fusionne tout le décor statique par matériau
    (~800 → ~320 draw calls) ; les objets animés sont marqués `DYNAMIC` ;
  - carte d'ombres calculée une seule fois (soleil et décor fixes) ;
  - shaders et textures préchargés (pas de micro-freeze en tournant la tête) ;
  - qualité adaptative : sous 50 FPS, résolution et occlusion ambiante baissent ;
  - 4 lumières ponctuelles seulement, `InstancedMesh` pour les éléments
    répétés (feuilles, livres, touches…), colliders boîte simples.

La direction artistique complète (palette, plan coté, matériaux, éclairage)
est décrite dans [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md).
