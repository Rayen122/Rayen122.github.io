# Portfolio — Rayen Borgi

Landing page one-page : hero piloté par le scroll (deux mots qui se croisent, un ruban 3D de
projets, puis une grille), logos, section à propos, services, pile de cartes projets et contact.

Stack : Vite + React 19 + TypeScript + Tailwind CSS 3 + Framer Motion + Lucide.
Typo Hanken Grotesk (Google Fonts), fond `#0C0C0C`, texte `#D7E2EA`, accent violet `#9C4FE2`.

## Lancer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production -> dist/
npm run preview  # sert le build
```

## Où changer quoi

| Quoi | Fichier |
| --- | --- |
| Projets mis en avant + autres réalisations | `src/data/projects.ts` |
| Textes du hero, rythme du scroll, ordre des projets sur le ruban | `src/components/HeroSection.tsx` |
| Nav et menu mobile | `src/components/SiteHeader.tsx` |
| Trajectoire du ruban 3D (`PATH`) | `src/lib/ribbon.ts` |
| Photo du hero | `public/brand/portrait.webp` |
| Texte « à propos » | `src/components/AboutSection.tsx` |
| Liste des services | `src/components/ServicesSection.tsx` |
| Email, GitHub, ville | `src/components/ContactSection.tsx` |
| Photo de profil | `public/avatar.png` |

## Captures d'écran des projets

Les aperçus dans `public/shots/` sont générés automatiquement : chaque projet est
servi en local (python `http.server`, ou `php -S` pour Hydro), puis Chrome headless
prend trois captures à trois hauteurs de scroll.

```bash
npm run shots                       # regénère tout
node scripts/shoot-one.mjs isp      # un seul projet
```

Les cibles (dossier, port, positions de scroll) sont listées en haut de
[`scripts/shoot.mjs`](scripts/shoot.mjs) ; Calyrox a sa propre passe ([`scripts/shoot-calyrox.mjs`](scripts/shoot-calyrox.mjs)) parce qu’il faut franchir sa porte d’entrée avant de scroller. Rais Store aussi ([`scripts/shoot-rais.mjs`](scripts/shoot-rais.mjs)) : il est capturé en production sur raisstore.tn, puisque le catalogue vient de son API. Son back-office a une passe à part ([`scripts/shoot-rais-admin.mjs`](scripts/shoot-rais-admin.mjs)) : capturé sur la stack locale (`./start.sh` dans le dépôt de la boutique) avec l’admin de seed, jamais en production où sont les vrais clients. Le mot de passe passe par `RAIS_ADMIN_PASSWORD`. Après la capture, convertir en WebP :

```bash
python3 -c "
from PIL import Image; import pathlib
for p in pathlib.Path('public/shots').glob('*.png'):
    im = Image.open(p).convert('RGB')
    if im.width > 1600: im = im.resize((1600, round(im.height*1600/im.width)), Image.LANCZOS)
    im.save(p.with_suffix('.webp'), 'WEBP', quality=80, method=6); p.unlink()
"
```

Le ruban et la grille du hero utilisent des vignettes 1024×640 dans `public/ribbon/`, une par projet
(`<id>.webp`). Pour un nouveau projet, ajouter sa ligne dans
[`scripts/ribbon-tiles.sh`](scripts/ribbon-tiles.sh) et son `id` dans `RIBBON_ORDER`, puis :

```bash
npm run tiles   # demande ImageMagick et cwebp
```

`npm run review` rejoue la page complète en 1440px et en 390px et écrit les
captures dans le dossier temporaire — utile pour vérifier une modif sans ouvrir
le navigateur.

## Composants réutilisables

- `FadeIn` — apparition au scroll (`whileInView`, joué une seule fois).
- `Magnet` — l'élément suit la souris quand le curseur entre dans son rayon.
- `AnimatedText` — révélation caractère par caractère pilotée par le scroll.
- `ContactButton` / `LiveProjectButton` — les deux boutons de la page.

## Déploiement

Build statique, rien côté serveur : `dist/` se pose tel quel sur Vercel, Netlify,
GitHub Pages ou un hébergement mutualisé.

## Hébergement

Le site est publié sur GitHub Pages : <https://rayen122.github.io>

- Branche `main` : le code source.
- Branche `gh-pages` : le contenu de `dist/` servi par Pages.

Pour redéployer après des modifications :

```bash
npm run deploy
```

Le script construit le projet, copie `dist/` sur la branche `gh-pages`
et la force-push. Pages se reconstruit tout seul en une minute environ.
