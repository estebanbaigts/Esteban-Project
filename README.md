# Esteban's Room — Portfolio 3D

Un portfolio à explorer comme un petit jeu vidéo indépendant : une chambre
chaleureuse, entièrement en 3D, où les projets sont accrochés aux murs.

> **Mission 1 (cet état du dépôt)** : la chambre elle-même — direction
> artistique, architecture, mobilier, éclairage, déplacement à la première
> personne et collisions. Les interactions de portfolio (sélection des cadres,
> fiches projet) arrivent dans la mission suivante.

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

## Commandes en jeu

| Touche                   | Action                 |
| ------------------------ | ---------------------- |
| Z Q S D / W A S D / ↑←↓→ | se déplacer            |
| Souris                   | regarder autour        |
| Maj                      | marcher plus vite      |
| Échap                    | pause                  |

Les touches sont lues par **code physique** (`KeyboardEvent.code`) : AZERTY et
QWERTY fonctionnent sans réglage.

### Options d'URL (développement)

| Paramètre              | Effet                                                    |
| ---------------------- | -------------------------------------------------------- |
| `?debug`               | affiche les colliders Rapier et un compteur FPS          |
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
├── config/          # Données : dimensions, implantation, projets, options d'URL
├── theme/           # Palette (source unique des couleurs)
├── textures/        # Textures peintes en Canvas 2D (parquet, posters, écrans, ciel…)
├── materials/       # Bibliothèque de matériaux partagés
├── physics/         # Prop (meuble + colliders boîte), colliders des murs
├── player/          # Contrôleur à la première personne + clavier
├── scene/
│   ├── Experience.tsx   # Canvas, physique, lumière, post-process
│   ├── Room.tsx         # Assemblage de la chambre, zone par zone
│   ├── environment/     # Soleil, faisceau lumineux, vue extérieure, post-process
│   ├── room/            # Architecture : murs percés, fenêtre, porte, radiateur
│   ├── props/           # Objets réutilisables : plantes, livres, lampes, cadres, Gaïa…
│   └── zones/           # Bureau, mur des projets, coin nuit, software, détente, affiches
├── ui/              # Écran d'accueil / pause (GSAP) et HUD
└── hooks/
```

Principes :

- **Zéro asset externe** : toutes les textures sont peintes en code au
  chargement → style homogène, poids minimal, retouches faciles.
- **Données séparées du rendu** : déplacer un meuble = modifier
  `src/config/room.ts`, ajouter un projet = modifier `src/config/projects.ts`.
- **Performance** : matériaux partagés, `InstancedMesh` pour les éléments
  répétés (touches, livres, ampoules, radiateur), colliders boîte simples,
  une seule lumière à ombres.

La direction artistique complète (palette, plan coté, matériaux, éclairage)
est décrite dans [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md).
