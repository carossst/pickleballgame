# Reprise du jeu Pickleball Rules Quiz

## État vérifié le 24 décembre 2026

- [Jeu en français](https://www.pickleballrulesquiz.com/fr.html) et [version anglaise](https://www.pickleballrulesquiz.com/). Version publique et locale **4.3.97** sur `main`. Recontrôler la branche et le site à la reprise.
- Lire [les consignes](AGENTS.md), [le README](README.md), [le journal des versions](CHANGELOG.md) et les rubriques utiles de [la mémoire technique](IMPLEMENTATION_MEMORY.md). Les évolutions récentes couvrent les examens, les prix, les dix badges, les défis sans compte, les notifications et le guide Safari.
- La documentation et les garde-fous sont versionnés avec le jeu. La règle de reprise depuis un autre dossier reste dans la configuration globale de Codex sur le Mac de Carole.
- Une [PR Stripe nº 31](https://github.com/carossst/pickleballgame/pull/31) était encore ouverte lors du contrôle. Ce chantier de serveur est reporté. Vérifier son état avant toute reprise pour éviter un développement en double.


- Contrôle quotidien du jeu actif. Vérifier dans les réglages GitHub que les e-mails d’échec sont activés. Voir [le fonctionnement](IMPLEMENTATION_MEMORY.md#daily-live-check).

## Contrainte pour les prochains chantiers

**Cloudflare doit rester gratuit, y compris pour la [PR Stripe nº 31](https://github.com/carossst/pickleballgame/pull/31).** Avant de reprendre sa mise en œuvre, contrôler le forfait, les quotas partagés et la consommation réelle selon [la procédure technique](IMPLEMENTATION_MEMORY.md#cloudflare-free-budget). La synchronisation de cette branche avec `main` ne valide ni sa fusion ni sa mise en production. Tout coût Cloudflare nécessite un accord spécifique préalable de Carole.

## Prochaines vérifications

1. **Téléphones réels.** La réception après fermeture a été vérifiée dans Chrome sur ordinateur. Les mises en page iPhone et Android ont été simulées. Sur iPhone installé et Chrome Android, tester le verrouillage dans les deux minutes, l’alerte environ 30 secondes plus tard, l’ouverture, puis une vraie réponse d’ami depuis un autre profil. Contrôler la désactivation et le maintien des résultats. Voir [le protocole](IMPLEMENTATION_MEMORY.md#notification-test-and-troubleshooting).
2. **Paiement.** Conserver les deux prix, le compte à rebours et les accès existants. Revoir la validation côté serveur avec Carole avant toute promotion payante. Aucune migration ni fusion autorisée par cette liste.
3. **Mesure.** Relever des chiffres récents avant toute conclusion sur le trafic, les ventes ou la rétention. Les données de novembre sont historiques.
4. **Règles 2027.** Texte officiel paru, en vigueur le 1er janvier 2027 : [règlement](https://usapickleball.org/wp-content/uploads/usa-pickleball-official-rulebook-2027.pdf) et [liste des changements](https://usapickleball.org/docs/rules/USAP-Rulebook-Change-Document.pdf). Chantier demandé par Carole le 22 décembre 2026. [Comparaison des 200 questions](drafts/regles-2027-comparaison.md) faite. Les 200 questions, le pied de page et l’année de référence sont corrigés et en ligne ([suivi avant et après](drafts/regles-2027-differences.md)). Les [18 questions sur les différences](drafts/questions-differences-2027.json) sont ajoutées, total 218, choix de Carole. Pages de règles et `llms.txt` corrigés, page `/quiz/2027-rule-changes/` créée, version 4.3.96 publiée le 23 décembre 2026, Worker du classement mis à jour le même jour. `prq-duels` n’avait pas besoin de l’être : ses questions faciles n’ont pas changé. Relecture jouée par Carole terminée. Version 4.3.97 publiée le 24 décembre : questions plus claires et français inclusif. Restent au masculin : les 14 questions de la newsletter et « un ami » dans les défis. Les 14 questions de `NEWSLETTER_CONTENU.md` sont alignées sur 2027 : ne pas les envoyer avant le 1er janvier. Les deux Workers dépendent des réponses. Voir les détails en fin de fichier.

## Décisions de la propriétaire (ne pas rouvrir sans son accord)

- **Seuil du ×2 : 4 bonnes réponses d'affilée.** Le Worker du classement (`leaderboard-worker/src/index.js`, `computeServerScore`) recalcule les scores avec cette règle et est déployé à part (Cloudflare) : changer le client seul casserait la validation des scores.
- **Vitesse de chute du Rapid Fire intouchable** (`config.js` → `secretBonus.fall` : `initialSpeed: 10`, `maxSpeed: 20`, `speedIncrement: 0.4`, `dangerThreshold: 0.86`). Réglage long et soigné de la propriétaire. Une erreur passée l'avait modifié : ne jamais y retoucher, ni par un ralentissement bonus.
- **Paiement reporté.** Le code de déverrouillage est accepté s'il a le format `PRQ-xxxx-xxxx` et `success.html` en fabrique un : contournable. À corriger avant de promouvoir le jeu (codes émis par le serveur après un paiement Stripe), mais la propriétaire a dit « on verra plus tard ».
- **Prix et compte à rebours :** deux prix (4,99 puis 6,99) avec compte à rebours de 15 minutes. Gardés.
- **Témoignages du paywall :** réels (seuls les prénoms ont été changés).
- **Noms :** titre anglais « Pickleball Rules Quiz » (l'accroche est « Can you get 5 tricky pickleball calls right? ») ; nom français « Défi des règles du pickleball ».
- **Pas de pages SEO en français**, pour ne pas concurrencer bonjourpickleball.fr.
- **Les questions viennent du règlement officiel USA Pickleball 2026, jamais d'une rédaction de mémoire.** Chaque question cite la règle exacte (forme existante : « 2026 USA Pickleball Official Rulebook, Rule 11.A. »).
- **Fusions :** ne fusionner une PR que lorsque la propriétaire dit « fusionne la N » (CI verte). Réponses en français, courtes, économes en jetons ; ne jamais annoncer « fait » sans l'avoir vérifié.
- **`fr.html` : jouable mais `noindex,follow`** (18 nov. 2026). Le .com est le jeu, bonjourpickleball.fr porte tout le SEO français. Pas de hreflang entre `/` et `/fr.html`, absente du sitemap, non bloquée dans robots.txt. Ne pas la réindexer sans l'accord de la propriétaire. Les liens de la version française vers bonjourpickleball.fr existent (`rules-link.js`, adresses dans `config.js` → `rulesLinks` : `/regles/` à l'écran de fin et dans le pied de page, `/regles/questions/` sous l'explication, avec `utm_source=pickleballrulesquiz`). Vérifier les liens publiés quand ils changent. Ne jamais ajouter d'adresse non vérifiée ; une page précise par question n'est à lier que si la correspondance est vérifiée.
- **L'accueil doit rester léger** (décision de la propriétaire, 18 nov. 2026). Un visiteur doit comprendre quoi faire en une seconde : **une action principale** centrée sur les trois niveaux, puis au plus un ou deux éléments secondaires discrets. Retirés volontairement, à ne pas remettre sans accord : le bouton « Installer l'application » et sa ligne d'aide sur l'accueil, la carte « niveau » quand une carte défi ou meilleur score est affichée, les lignes « Sans crédit de partie » sous la question du jour, le titre « Best score » répété, la carte e-mail en grand (remplacée par un simple lien « Recevoir de nouvelles questions pièges par e-mail »). **Avant d'ajouter un bloc à l'accueil**, se demander : quel bloc faut-il retirer en échange ? Où est le code : `ui-screen-landing.js` (méthode `render`), cartes `renderLandingStatsCard`, variable `postCompletionHtml`. Les écrans de fin ont leur propre règle : voir `end-fx.js` et `ui-screen-end.js`.
- **Point ouvert : le défi du jour dès le premier jour.** Codex (17 nov.) a retiré la condition « retour un autre jour » : la carte « Défi du jour » apparaît dès la première partie terminée et, si le joueur ne peut pas la jouer, propose « Débloquer pour jouer ». Deux avis : garder la carte (c'est la prochaine raison de jouer, bon pour le retour) ou rétablir la condition (accueil plus léger le premier jour). **Compromis recommandé : la garder à ces conditions** : secondaire par rapport à « Commencer » ou « Rejouer », compacte (objectif et récompense, sans ligne de compte à rebours tant que le défi n'est pas réussi), **un seul bouton** (fait le 18 nov. 2026 : la carte n'est plus cliquable, version 4.3.63), sans répéter le score ou le niveau ailleurs. Règle : une action principale, puis un seul bloc Défi du jour compact. Décision finale à la propriétaire, avec les chiffres GoatCounter (`daily_challenge_start`, `daily_challenge_complete`, retours). Code : `ui-screen-landing.js` (`isReturnDay` retirée au commit `500d681`).

## Règles de travail techniques

- Site statique avec des fichiers générés. Modifier les sources et régénérer les sorties concernées.
  - après un changement de JS (y compris l'ajout d'un fichier à `scripts/generate-app-bundle.mjs`) : `npm run generate:bundle` (le bundle est minifié avec `esbuild` : faire `npm ci` une fois avant)
  - après un changement dans `styles/*.css` : `npm run generate:css`
  - après un changement de `seo-pages.json` : `npm run publish:seo`
- Changer un fichier de l'app ou `sw.js` : passer `version` dans `config.js` au numéro suivant (voir la valeur actuelle dans `config.js`), sinon le cache du service worker garde l'ancienne version. La CI régénère le bundle et le CSS et échoue s'ils diffèrent.
- Avant de pousser : `npm test`, `npm run format:check` (Prettier ne couvre que `tests/`, `logic/` et quelques fichiers de config : `npx prettier --write tests e2e` si besoin), puis les tests Playwright.
- Lancer `npx playwright test` depuis le dépôt avec la configuration du projet. Garder les résultats temporaires hors Git.
- Le texte visible vient de `wording-en.js` et `wording-fr.js` (toujours les deux). `tests/wording-contract.test.js` vérifie des textes exacts.
- Vérifier la branche active. Ne pas réinitialiser une branche avec des changements ou des commits non fusionnés.
- Fusion : l'outil demande le SHA complet de 40 caractères ; vérifier que la CI porte bien sur le dernier commit de la PR (les notifications de CI peuvent concerner un commit plus ancien).
- **Plusieurs outils travaillent sur ce dépôt** (Claude et Codex, tous deux committent au nom de la propriétaire). Avant de commencer : `git fetch` puis `git log origin/main --oneline -15` pour voir ce qui a changé, et ne jamais écraser un travail récent. Codex a notamment découpé `ui.js` et ajouté le kit de partage Instagram (voir plus bas).
- **`ui.js` est un fichier GÉNÉRÉ** à partir de `ui/01-foundation.js`, `02-lifecycle.js`, `03-gameplay.js`, `04-growth-actions.js`, `05-rendering.js` (`npm run generate:ui`, déjà inclus dans `npm run generate:bundle`). Modifier les fichiers de `ui/`, jamais `ui.js`. Le répartiteur des actions (`switch (action)`) et la liste `trackedEndActions` sont dans `ui/02-lifecycle.js`.
- **Fichiers partagés avec Word Traps** (`carossst/wordtraps`) : les fichiers listés dans `shared-files.json` sont identiques dans les deux jeux. Le quiz garde la version de référence : les modifier **ici**, puis, si la synchronisation des deux dépôts est autorisée, `npm run shared:sync -- --to "<dossier wordtraps-github>"`, ce qui met à jour les empreintes et recopie les fichiers dans Word Traps (et refuse si un fichier a été changé côté Word Traps seulement). Ouvrir ensuite une PR dans chaque dépôt. `tests/shared-files.test.js`, présent dans les deux jeux, échoue si un fichier partagé a changé d'un seul côté. Pour ajouter un fichier au partage : le rendre identique, l'ajouter à `shared-files.json`, relancer la commande.
- Ne jamais mettre le nom du modèle dans les commits ni les PR.
- **Leçon des trois derniers défauts visuels : tout état ajouté en JS après un rendu (classe, élément) est perdu au rendu suivant.** Soit le recréer depuis l'état à chaque rendu (voir `rapidfire-fx.js` `sync()`), soit le déduire du DOM stable en CSS (`:has(.wt-feedback--ok)`). Les tests e2e vérifient couleurs et dimensions, pas les pixels.

## Repères historiques des versions précédentes

Cette section conserve les détails des anciens parcours. Le [journal](CHANGELOG.md) et les sources font foi pour les versions récentes.

Corrections de l'audit (14 déc. 2026, version 4.3.68) : après une mauvaise réponse, l'explication reste affichée jusqu'à « Continuer » (plus de minuterie, `scheduleFeedbackAutoAdvance` dans `ui/03-gameplay.js`) ; compteur « Question n sur N » quand la partie a une longueur connue, « Question n » sinon, rien en Rapid Fire (`questionHeadingTemplate` et `questionHeadingOfTemplate`, `fixedDeck` dans `getState()`) ; la 2e partie gratuite va jusqu'aux 10 questions (`noEliminationRuns: [1, 2]`) ; annonce lecteur d'écran avec le verdict et la bonne réponse ; pas de schéma de terrain pour les questions sur le geste du service (`"diagram": false` dans `content.json`) ; explication de la question 105 précisée (exception du service sur la ligne de la zone de non-volée, règle 7.E.2) ; jeton Rapid Fire du jour comparé à la même journée UTC que le défi.

Parcours : accroche et accueil « terrain », première partie de 5 questions sans élimination, deuxième de 10 sans élimination non plus (depuis la 4.3.68), paywall allégé (3 avantages, prix, compte à rebours), écran de fin allégé, lien de partage avec le score, carte de score en image, défi du jour visible dès la première partie terminée, classement masqué tant qu'il a moins de 3 scores.
Jeu : habillage terrain (question bleue, Vrai vert, Faux rouge), couleur du verdict conservée pendant le feedback, schémas de terrain dans les explications (8 thèmes), son et vibration (son coupé par défaut, bouton en note de musique en haut à droite).
Rapid Fire : look « terrain de nuit », raquette, bannière de vague toutes les 5 questions, capsule +1 vie après 8 bonnes réponses d'affilée, question « boss » en dernier. Les points et la vitesse sont inchangés.
Clubs et coachs : page `/clubs/` et poster personnalisé (`/poster/?club=Nom` ou `?coach=Nom`), liens étiquetés `club-<nom>` / `coach-<nom>` qui apparaissent dans GoatCounter sous `src-club-<nom>`. Un lien vers une page `/quiz/<thème>/` perd l'étiquette (son bouton Play met `wt-source=seo`) : utiliser le lien direct de `/clubs/`. Cette page propose une partie générale de cinq questions. Le lien, le message et le QR gardent la même étiquette. Les huit raccourcis par thème sont retirés car la première partie suit la même séquence. Tout thème ajouté dans `seo-pages.json` doit l'être aussi dans `THEMES` de `club-link.js` (un test compare).
SEO : l'accueil et chaque page ont des liens vers les 8 thèmes ; les 5 pages de réponses courtes sont publiées (statut `live`, relues contre le règlement 2026) ; il reste à resoumettre le plan du site dans Search Console.
Kit de partage Instagram (Codex) : pages `share.html`, `share.js`, `share.css` et lien « Prepare an Instagram post » sur l'écran de fin. Serveur du classement : écritures rendues atomiques (Codex). Mise à jour du service worker corrigée (Codex).
Écran de fin refait (17 nov. 2026) : titre selon le résultat (`end-fx.js`, `WT_EndFx.tier`), une pastille par réponse (`lastRun.outcomes`, non envoyé au classement), compteur de score, confettis, son de victoire (`WT_SFX.play('win')`), rangée de boutons de partage (Défier un ami, Carte de score, Instagram ; les deux derniers seulement à partir de la 2e partie ou d'un score de 3), encadré e-mail, pastille d'objectif du ticket Rapid Fire. Accueil : un simple lien e-mail à la place des textes de liste d'attente répétés, bloc « niveau » masqué quand une carte défi ou meilleur score s'affiche, bouton « Installer l'application » retiré de l'accueil (18 nov.). Newsletter : formulaires Kit français et anglais branchés.
Animations (18 nov. 2026, `play-fx.js` et styles) : +N qui s'envole, badge de série (flamme et nombre, sans « × » depuis la 4.3.68) à 3, 5, 8, 12 et 20 bonnes réponses, balle qui traverse la carte (ou tombe au filet), tremblement des vies, glissement de chaque nouvelle question ; sur tous les écrans de fin, les blocs montent un par un et le bouton principal brille une fois. Titre, confettis et son de victoire aussi en Rapid Fire (nouveau record de 3+ ou score de 5+) et en pratique (toutes les erreurs corrigées) ; seuils dans `end-fx.js` (`bonusTier`, `practiceTier`), à ajuster avec les chiffres réels. Tout est coupé en mode « réduire les animations » et ne change ni les scores ni les délais. Pas fait : battement de tension sur la dernière question (aucun compteur de question accessible dans l'interface).
Événements GoatCounter déjà envoyés : `landing_view`, `run_start`, `run_complete`, `paywall_view`, `paywall_dismiss`, `checkout_start`, `unlock_success`, `end_action_click` (dont le partage), `combo_unlocked`, `daily_challenge_start`, `daily_challenge_complete`, `rapid_fire_start`, `rapid_fire_complete`. Le classement conserve aussi le rang hebdomadaire connu pour afficher un objectif de progression.

## Archive de l’audit du 17 novembre 2026

Le diagnostic, les anciennes pistes et les chiffres de cette section ne sont pas des tâches validées. La série quotidienne a depuis été mise en place.

### Verdict

Le jeu possède maintenant une boucle complète : découvrir, jouer, comprendre ses erreurs, rejouer, relever le défi du jour, gagner un jeton, essayer le Mode Rapide et viser un meilleur score. Le principal enjeu n'est plus d'ajouter des modes, mais de rendre les boucles existantes lisibles et de mesurer leur rendement.

### Gaming

- Forces : parties gratuites courtes, explication après chaque réponse, Mode Erreurs, Mode Rapide, progression, meilleur score, défi quotidien et classement.
- Risque : une partie normale peut aussi faire progresser l'objectif du défi quotidien. Il faut conserver une copy claire pour distinguer « partie » et « défi du jour ».
- Décision : ne pas ajouter de nouveau mode avant d'avoir observé l'usage du défi quotidien et du Mode Rapide.

### Sales

- L'offre reste lisible : 2 parties gratuites, sans inscription, paiement unique, 218 questions, Mode Erreurs et parties illimitées.
- Le paiement côté navigateur reste contournable. C'est le premier risque avant toute campagne payante réelle.
- Mesurer avant de modifier le prix : visites, parties commencées, parties terminées, paywall vu, checkout commencé et achat.

### Marketing

- Promesse commune recommandée : « Un nouveau défi chaque jour. Des explications après chaque réponse. Deux parties gratuites, sans inscription. »
- Conserver « pickleball » dans le SEO et le nom officiel, et employer « pickle » dans les messages courts destinés aux joueurs français.
- Vérifier que les témoignages diffusés sont réels et autorisés.

### Technique

- Les nouveaux événements suivent maintenant la boucle défi quotidien → jeton → Mode Rapide.
- La progression reste locale, sans compte : effacer les données ou changer d'appareil efface la progression locale.
- Le renouvellement quotidien utilise une journée commune UTC et un compte à rebours visible. À surveiller avec des joueurs français et américains.
- Le rendu mobile Android Chrome et la capture noire doivent encore être vérifiés sur appareil réel.

### Pistes restantes, dans l'ordre

1. Comparer dans GoatCounter les quatre événements `daily_challenge_start`, `daily_challenge_complete`, `rapid_fire_start` et `rapid_fire_complete`.
2. Vérifier le parcours mobile réel et la capture d'écran Android Chrome.
3. Sécuriser l'activation premium côté serveur avant les premières ventes significatives.
4. Ajouter une série de jours consécutifs uniquement si les retours montrent que le défi quotidien génère déjà des retours.
5. Renforcer le classement avec des objectifs de proximité, par exemple « encore 2 points pour dépasser le joueur précédent ».

- **Ne pas commiter `test-results/`** (sorties de Playwright, désormais dans `.gitignore`).

## Pistes et travaux à reprendre sur demande

Le dernier état contrôlé figure en tête de fichier. Les anciens délais de mesure ne constituent pas un calendrier actif.

1. **Mesurer avant de construire.** Consulter les données GoatCounter accessibles ou les chiffres transmis par Carole : `landing_view`, `run_start`, `run_complete`, `daily_challenge_start`, `daily_challenge_complete`, `rapid_fire_start`, `rapid_fire_complete`, `paywall_view`, `checkout_start`, `newsletter_submit`, et les sources `src-email-...`, `src-club-...`. Regarder : combien finissent une partie, combien reviennent, combien utilisent le jeton, combien s'inscrivent à l'e-mail, d'où viennent les visites. Le vrai frein est probablement encore le trafic et le retour, pas le moteur du jeu.
2. **Paiement (à traiter avant ou dès les premières ventes réelles).** Le code d'accès `PRQ-xxxx-xxxx` est accepté côté navigateur et `success.html` en génère un : contournable. Reporté sur décision de la propriétaire ; passe en premier dès qu'il y a des ventes.
3. **Règlement 2027 : refonte globale des questions.** Fait le 22 décembre 2026, publié le 23, avec 218 questions, choix de Carole. Voir le point 4 en tête de fichier. Texte d’origine : Décision de la propriétaire : ne pas ajouter de questions au jeu avant (pas de « 211 questions »). Quand le règlement 2027 sortira : revoir les 200 questions, en ajouter (kitchen en priorité, 8 sur 200 aujourd'hui), choisir un nombre rond, mettre à jour tous les « 200 questions » (accueil, wording, poster, JSON-LD de `index.html`, pages SEO, `llms.txt`), lancer `npm run generate:leaderboard-key` et **redéployer le Worker du classement avant la mise en ligne** (il valide les réponses avec sa propre copie du contenu), vérifier aussi le Worker `prq-duels` qui importe la banque et coordonner sa mise à jour, puis `npm run publish:seo` et tous les tests. Ne rien rédiger de mémoire : tout doit venir du règlement.
4. **Contenu de la newsletter.** `NEWSLETTER_CONTENU.md` contient 14 questions (zone de non-volée et position au service) alignées sur le règlement 2027 (aussi dans `drafts/kitchen-questions-draft.json`, non lues par le jeu), le format d'e-mail et un rythme (un e-mail par semaine au maximum). Les utiliser aussi en posts.
5. **Rapid Fire, pistes non faites** : une vraie capsule à attraper, un boss à points doublés (le Worker ne valide pas les scores du Rapid Fire aujourd'hui, à revérifier avant), un son pour les vagues. Ne pas toucher à la vitesse.
6. **Écran d'accueil : encore chargé ?** Après l'allègement, voir avec les chiffres s'il faut retirer d'autres blocs (défi du jour, classement, installation).
7. ~~**Minification du bundle**~~ : fait le 15/12/2026 (version 4.3.77). `scripts/generate-app-bundle.mjs` minifie avec `esbuild` (espaces, commentaires, code mort ; noms de variables gardés). Les fichiers sources restent lisibles.
8. **Poursuivre le découpage de `ui.js`** (5 fichiers sous `ui/`, de 1 200 à 3 000 lignes). Une extraction par PR, sans changement de comportement. Non prioritaire.

## Hors code (pour la propriétaire)

- **Avant chaque envoi d'e-mails :** vérifier que `https://www.pickleballrulesquiz.com/config.js` affiche la version courante indiquée dans `config.js`, puis faire une inscription de test avec sa propre adresse en navigation privée (e-mail de confirmation, page de confirmation, e-mail de bienvenue). Mettre dans chaque envoi un lien étiqueté, par exemple `https://www.pickleballrulesquiz.com/fr.html?wt-source=email-lancement` (visible dans GoatCounter en `src-email-lancement`) ; changer la fin pour chaque envoi.
- **Search Console :** resoumettre `https://www.pickleballrulesquiz.com/sitemap.xml` (33 adresses au 20 décembre 2026) et demander l'indexation de 2 ou 3 pages `/rules/` ; vérifier que seules les pages voulues restent `noindex` (404, `success`, `confirmation`, `clubs`) ; regarder dans 2 à 3 semaines les requêtes dans « Performances ».
- **Kit :** formulaire français `10204850` et anglais `10205105` (reCAPTCHA désactivé, double confirmation, e-mail de bienvenue en séquence). Vérifier que la séquence de bienvenue anglaise est activée. Page de confirmation : `https://www.pickleballrulesquiz.com/confirmation/` (`?lang=en` pour l'anglais) ; ses visites dans GoatCounter comptent les inscriptions confirmées. Si les noms de champs d'un futur formulaire diffèrent, les adapter dans `config.js` → `newsletter.fieldNames`. S'engager sur ce que le formulaire promet (nouvelles questions, nouveautés).
- **Distribution :** encart quiz dans les articles de bonjourpickleball.fr, groupes Facebook et Reddit pickleball (54 % de l'audience est américaine), poster QR dans les clubs, liens `/clubs/` pour chaque club ou coach.
- **Travail partagé.** Consulter les changements en cours et les PR ouvertes selon [AGENTS.md](AGENTS.md).
- Jouer une manche de Rapid Fire sur téléphone et dire si l'ensemble paraît juste.

## Pièges connus

- `config.js` contient `seedScores` (faux scores du classement) uniquement sur `localhost`.
- Conserver [les garde-fous UX](REGRESSION_GUARDRAILS.md) dans le dépôt et maintenir leur résumé dans [AGENTS.md](AGENTS.md).
- Consulter le [workflow de tests](.github/workflows/test.yml) et les scripts de `package.json` pour connaître le périmètre des contrôles, dont la couverture, les ressources générées et Playwright.
