# Esteban's Room — Direction artistique & plan de la chambre

> Document de référence de la **mission 1** : valider la chambre elle-même
> (ambiance, proportions, mobilier, lumière, déplacement) avant de brancher
> les interactions du portfolio.

---

## 1. Intention

Une chambre **habitée**, qui raconte quelqu'un : un développeur créatif qui code
tard le soir, collectionne les figurines, photographie, lit, joue.
Le visiteur doit avoir l'impression d'entrer chez quelqu'un, pas dans un
showroom.

Deux univers fusionnent :

| Cozy / chaleureux                         | Jeu vidéo indépendant                            |
| ----------------------------------------- | ------------------------------------------------ |
| parquet, bois naturel, tissus, plantes    | formes arrondies, légèrement exagérées           |
| lumière de fin de journée, lampes chaudes | couleurs vives ponctuelles, posters graphiques   |
| désordre maîtrisé (livres, mug, plaid)    | figurines, objets insolites, petites surprises   |

**Règles de style**

1. **Stylisé, pas photoréaliste** : arêtes arrondies (`RoundedBox`), proportions
   un peu dodues, aucune texture photo. Toutes les textures sont *peintes*
   procéduralement (canvas 2D) → cohérence graphique et poids quasi nul.
2. **Matériaux lisibles** : chaque surface a une intention (bois mat, tissu très
   rugueux, céramique légèrement brillante, écrans émissifs).
3. **La lumière raconte l'heure** : soleil bas et orangé qui entre par la
   fenêtre, ombre portée longue, lampes déjà allumées, écrans qui glow.
4. **Densité de détails maîtrisée** : beaucoup de petits objets, mais regroupés
   par zones pour que l'œil se repose (le centre de la pièce reste dégagé).

---

## 2. Palette

| Rôle              | Nom          | Hex       |
| ----------------- | ------------ | --------- |
| Bois clair        | `woodLight`  | `#d9a066` |
| Bois moyen        | `woodMid`    | `#b4743f` |
| Bois foncé        | `woodDark`   | `#6e4127` |
| Mur haut          | `wallCream`  | `#f1e2c8` |
| Soubassement      | `wallSage`   | `#8fae86` |
| Beige textile     | `beige`      | `#e6d3b3` |
| Orange doux       | `orange`     | `#f3a35c` |
| Orange brûlé      | `burnt`      | `#d9703a` |
| Vert              | `green`      | `#5f9e6e` |
| Bleu              | `blue`       | `#4f7cac` |
| Bleu nuit         | `navy`       | `#2f3f66` |
| Rouge             | `red`        | `#d4524a` |
| Moutarde (accent) | `mustard`    | `#f2c14e` |
| Rose (accent)     | `pink`       | `#f0a3b5` |
| Encre (contours)  | `ink`        | `#2b1d16` |

La source de vérité est `src/theme/palette.ts`.

---

## 3. Dimensions & architecture

Unités : **1 unité = 1 mètre**. Origine au centre du sol.

- Pièce : **7 m (X) × 6 m (Z) × 2,90 m (Y)** — assez grande pour circuler
  confortablement en vue subjective sans paraître vide.
- Murs : soubassement vert sauge jusqu'à **0,95 m**, cimaise en bois, partie
  haute crème. Plinthes en bois foncé.
- Plafond crème traversé par **3 poutres** en bois.
- **Fenêtre** (mur nord) : 1,70 × 1,40 m, allège à 0,95 m (alignée sur la cimaise), rideaux, radiateur.
- **Porte** (mur sud) : 0,95 × 2,12 m.
- Caméra joueur à **1,62 m** (hauteur des yeux), rayon de collision 0,28 m.

### Plan (vue de dessus)

```
                              NORD  (z = -3)
   ┌───────────────────────────────────────────────────────────────┐
   │ [ BUREAU 2,2 m — 3 écrans ]       [   FENÊTRE + radiateur ]  🌿│
   │   étagère murale au-dessus          rideaux, plantes          │
   │       (chaise)                                       ┌───────┐│
 O │▐                                                     │  LIT  ││ E
 U │▐  MUR DES                                            │ 2×1,6 ││ S
 E │▐  PROJETS        ( tapis rond )                       │       ││ T
 S │▐  5 cadres        pouf · table basse                 └───────┘│
 T │▐  + buffet bas                                    cadre photo │
   │                                                   au-dessus   │
   │ [ ESPACE SOFTWARE ]   [ BIBLIOTHÈQUE ]   lampe     [ PORTE ]  │
   └───────────────────────────────────────────────────────────────┘
                              SUD  (z = +3)
```

Le visiteur apparaît près de la porte et découvre la pièce en diagonale :
bureau + fenêtre baignée de soleil en face, mur des projets à gauche,
lit à droite.

Toutes les positions sont centralisées dans `src/config/room.ts`.

---

## 4. Zones & mobilier

### 4.1 Bureau (nord-ouest)
Grand plateau en bois (2,2 × 0,8 m) sur caisson à tiroirs + pieds ; tapis de
souris bleu nuit ; **3 écrans** (central large, deux latéraux orientés vers
l'utilisateur) affichant éditeur de code, viewport 3D et lecteur de musique ;
clavier mécanique (touches instanciées, accents orange) ; souris ; casque sur
support ; tour PC en façade bois avec ventilateurs lumineux ; lampe
d'architecte ; mug ; petite plante ; **figurine Yumi**. Étagère murale
au-dessus : livres, figurines, pothos retombant. Chaise de bureau bleue.

### 4.2 Mur des projets (ouest)
Composition « gallery wall » de **5 cadres de tailles différentes** :
SUMMIT (grand, paysage), AUTOMATA, VOID, ORBITAL, NEXUS. Chaque visuel a sa
propre identité graphique (voir §6). Buffet bas en dessous (platine vinyle,
figurines, lampe à lave, livres). Guirlande lumineuse au-dessus.

### 4.3 Espace software (sud-ouest)
Console en bois avec trois appareils : **Yumi** (tablette), **Poterne**
(petit écran), **Luxmeter** (smartphone + luxmètre physique jaune). Enseigne
lumineuse et pegboard au-dessus.

### 4.4 Espace photographie (est, au-dessus du lit)
Grand cadre **« Ilan Varo — Photographe »** (collage de 5 tirages), fil de
polaroïds, appareil photo vintage sur la table de nuit.

### 4.5 Gaïa 🐈
La chatte siamoise de la maison, assise sur la couette : robe majoritairement
blanche, « points » marron foncé (masque, oreilles, pattes, queue), **yeux
bleus**, collier rouge avec médaille. Elle respire, cligne des yeux, regarde
autour d'elle et fouette doucement de la queue. Sa gamelle (sur un tapis à son
nom) est posée au pied du mur est.

### 4.6 Affiches de films
Hommages graphiques originaux (pas des reproductions des affiches officielles) :
**The Shining** et **Paranormal Activity** (coin horreur au-dessus du bureau),
**Rubber** et **Le Daim** de Quentin Dupieux, **Las Vegas Parano** près de la
porte, **Cars** en format paysage au-dessus de la porte.

### 4.7 Les passions d'Esteban
Des objets qui racontent ses goûts, sans logos ni marques :
- **Japon** : vue sur le mont Fuji, maneki-neko sur le rebord de fenêtre,
  daruma sur l'étagère du bureau, affiche hommage à la Grande Vague (Hokusai,
  domaine public) ;
- **Thaïlande** : tuk-tuk miniature et éléphant en bois dans la bibliothèque ;
- **Cuisine** : plateau de sushis sur la table basse, boîte à pizza au pied du
  pouf, croissant sur la table de nuit ;
- **Glisse** : planche de surf au-dessus de la bibliothèque, wakeboard au-dessus
  de l'espace software, snowboard et skate près de la porte ;
- **Sport auto** : maquette de F1 sur le buffet, casque de course sur la
  bibliothèque, affiche « Grand Prix », affiche Cars ;
- **Jeux vidéo** : jeu de course sur l'écran droit du bureau, manette, console
  portable sur le lit.

### 4.8 Vue extérieure
Paysage japonais en 3D derrière la fenêtre, composé en plans successifs pour
la profondeur : ciel dégradé et soleil (shader), mont Fuji enneigé (profil
concave, neige peinte en couleurs de sommets), collines en strates de plus en
plus bleutées avec la distance, lac rosé, village (torii, pagode à cinq
étages, maisons, lanternes de pierre) et cerisiers en fleurs au premier plan,
avec des pétales qui volent.

### 4.9 Repos & détente
Lit double en bois, couette moutarde, coussins, plaid rayé ; deux tables de
nuit + lampe ; tapis rond central ; pouf poire ; table basse avec manette ;
bibliothèque haute ; lampadaire ; plantes (monstera, sansevieria, cactus) ;
skateboard mural ; horloge ; posters.

---

## 5. Matériaux

| Famille   | Réglages (MeshStandardMaterial)                   | Texture procédurale          |
| --------- | ------------------------------------------------- | ---------------------------- |
| Parquet   | roughness 0.62, teintes variées par lame          | lames + veinage + joints     |
| Bois      | roughness 0.55–0.7                                | veinage niveaux de gris teinté |
| Murs      | roughness 0.95                                    | enduit légèrement nuagé      |
| Tissus    | roughness 1                                       | trame fine                   |
| Céramique | roughness 0.35                                    | —                            |
| Métal     | metalness 0.6, roughness 0.35                     | —                            |
| Écrans    | emissive (intensité > 1 → bloom)                  | UI peintes                   |

Un seul matériau partagé par usage (`src/materials/library.ts`) : moins de
programmes shader, moins de mémoire.

---

## 6. Identité des projets (cadres)

Chaque affiche reprend le sujet du vrai site (liens dans `src/config/projects.ts`).

| Projet     | Mur          | Format     | Concept graphique                                         | Couleurs              |
| ---------- | ------------ | ---------- | --------------------------------------------------------- | --------------------- |
| SUMMIT     | projets      | paysage XL | chaînes de montagnes au couchant, drapeau au sommet       | orange, rose, navy    |
| AUTOMATA   | projets      | portrait   | machine en vue éclatée façon plan technique, engrenages   | anthracite, orange    |
| VOID       | projets      | carré      | sphère de chrome liquide aux reflets irisés               | noir, violet, cyan    |
| ORBITAL    | projets      | portrait   | casque audio en contre-jour, anneaux lumineux             | bleu nuit, orange     |
| NEXUS      | projets      | paysage    | univers de planètes reliées par une trajectoire de caméra | bleu nuit, vert, rose |
| ILAN VARO  | photographie | paysage XL | collage de cinq tirages                                   | tons chauds           |

Les projets software sont présentés par les appareils de l'espace software :
**Yumi** (tablette), **Poterne** (moniteur + maquette de poterne), **Luxmeter**
(smartphone + luxmètre jaune), avec des écrans fidèles à chaque logiciel.

Les neuf projets sont interactifs : viser + E → la caméra s'approche, l'objet
s'agrandit et la fiche du projet s'ouvre.

## 7. Éclairage — « golden hour »

1. **Soleil** (DirectionalLight, ombres 2048²) bas sur l'horizon, orangé,
   entrant par la fenêtre → tache de lumière découpée au sol.
2. **Ciel** (HemisphereLight) : bleu doux en haut, bois chaud en bas.
3. **Environnement local** (Lightformers, aucune HDR téléchargée) pour des
   reflets doux sur les vernis.
4. **Sources pratiques** (PointLights sans ombre) : lampe de bureau,
   lampe de chevet, lampadaire, suspension papier.
5. **Faisceau volumétrique simulé** + poussières en suspension dans le rayon.
6. **Post-process** : SSAO (N8AO) pour ancrer les objets, bloom sélectif
   (écrans, guirlande, lampes), tone mapping ACES, vignette légère.

---

## 8. Performance

- Géométries simples arrondies, `InstancedMesh` pour les éléments répétés
  (touches du clavier, ailettes du radiateur, ampoules, livres).
- Textures générées une seule fois au chargement, mises en cache.
- Collisions Rapier : **boîtes simples** par meuble (jamais de trimesh).
- Une seule lumière à ombres (le soleil).
- `dpr` plafonné à 1,75.
