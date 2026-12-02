# Outils (hors site)

Scripts Node qui pilotent un **Chrome séparé** (profil jetable) par le protocole DevTools.
Rien ici n'est publié avec le site, et aucun ne demande de mot de passe.

Prérequis : Chrome installé (`C:/Program Files/Google/Chrome/Application/chrome.exe`),
le site lancé en local (`npm run build` puis `npm run start`, port 3100).

## controles/ — vérifier le rendu du site

Un Chrome invisible qui utilise la vraie carte graphique (Direct3D 11) et émule la taille d'écran.

| Script | Ce qu'il vérifie |
|---|---|
| `check-fit.mjs` | Les fenêtres de projets tiennent sans défiler, à 4 tailles d'écran |
| `check-mcp.mjs` | Clic réel sur les étoiles MCP, zoom, fenêtre |
| `check-cs.mjs` | Clic réel sur la comète, fenêtre CometStudio, vidéo, liens |
| `check-logo.mjs` | Logo au-dessus de la comète, en animé et en fixe |
| `check-mobile.mjs` | Simulation téléphone (390×844, tactile) : mode animé, cadrage portrait |
| `check-labels.mjs` | Noms des projets dans la 3D : aucun chevauchement, à 8 tailles de téléphone |
| `check-landscape.mjs` | Téléphone couché : taille de la vidéo dans les fenêtres et en grand |
| `check-telephone.mjs` | Tour complet sur téléphone debout et couché : accueil, les 4 fenêtres, parcours |
| `check-player.mjs` | Lecteur vidéo : lecture, déplacement, pause, agrandir, Échap |
| `check-fixe-noms.mjs` | Image fixe à 4 tailles d'écran : position et lisibilité des noms des projets |
| `check-sun.mjs` | Rendu du soleil Luminaa de près |
| `check-journey.mjs` | Section Parcours : texte dans le HTML, ligne qui se trace |
| `check-chargement.mjs` | Écran de chargement à chaque visite, sans mémoire |
| `check-pilules.mjs`, `check-texte.mjs` | Captures des boutons, des fenêtres et de la page Contact |
| `poids.mjs` | Poids téléchargé à la première visite (un seul chargement, jamais en boucle sur le site en ligne) |

Lancer : `node outils/controles/check-fit.mjs`. Les captures vont dans `outils/controles/out/`.

## maquettes/ — propositions visuelles

Pages HTML autonomes (boutons, couleurs de la page Contact, icônes d'onglet) et `capture.mjs`
pour en faire une image : `node outils/maquettes/capture.mjs <page.html> <sortie.png> [largeur] [hauteur] [ancre]`.

## modeles/ — préparer les modèles 3D

`allege-noyau.mjs` allège le noyau rocheux fourni en `.glb` (garde la géométrie et l'image de
couleur, retire le dos jamais vu, sommets en entiers courts) :
`node outils/modeles/allege-noyau.mjs <source.glb> public/models/noyau-comete.glb`

## images/ — préparer les images du site

`image-fixe.mjs` fabrique l'image fixe « paysage » (mode sans animation) depuis l'original 4K :
réduite à 2000 × 1000, l'étoile dorée de la queue effacée (l'étoile du Skill-MCP SEO/GEO est
dessinée par le site, plus bas à droite), encodée en WebP :
`node outils/images/image-fixe.mjs <comete-4K.png> public/stills/comete-paysage.webp`
