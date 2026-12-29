# Consignes du jeu Pickleball Rules Quiz

Ce dossier est la racine du quiz bilingue de Carole. Répondre en français. Cette procédure s’applique aussi lorsqu’une conversation a commencé dans un autre dossier.

## Reprendre sans historique

1. Lire le début du [README](README.md), la synthèse de [reprise](CHANTIER_A_FAIRE.md) et les dernières entrées du [journal](CHANGELOG.md). Pour une simple question, consulter ensuite uniquement les références utiles.
2. Vérifier le dossier, la branche et les changements avec `git status -sb`, `git log -5 --oneline` et la version de `config.js`. Avant de modifier le dépôt, vérifier aussi les contributions distantes si accessibles avec `git fetch origin`, `git log origin/main -15 --oneline` et `gh pr list`. Préserver le travail local, y compris les fichiers ignorés. Ne pas assimiler une branche, une PR ou un commit à un déploiement.
3. Consulter [la mémoire technique](IMPLEMENTATION_MEMORY.md) pour les modules, données, services, tarifs et caches. Pour une décision produit ou visuelle, lire aussi [les garde-fous UX](REGRESSION_GUARDRAILS.md). Le dépôt contient les consignes du jeu. Les préférences globales de Carole restent sur sa machine. Pour l’indexation ou les pages de règles, lire le [guide SEO](SEO-PLAYBOOK.md).
4. Vérifier les affirmations dans les sources actuelles et le dernier déploiement connu. Les anciens audits décrivent leur époque. Une piste dans le chantier n’autorise ni sa réalisation ni une publication.

## Décisions de Carole à préserver

- Accueil léger, une action principale autour des trois niveaux. Garder le jeu rapide, les leçons offertes, la reprise par leçon et le certificat. Un entraînement ne remplace pas un résultat d’examen.
- Deux parties RUN gratuites sur cet appareil. Paiement unique de 4,99 USD pendant 15 minutes à partir du premier affichage de l’offre, puis 6,99 USD. Préserver le minuteur, les deux parcours de paiement, les droits premium et leur restauration. Ne jamais effacer la progression, les achats ou les abonnements pour une mise à jour.
- Quatre réponses justes consécutives arment le doublement dès la cinquième en RUN. Maintenir l’accord avec le classement. Préserver les jetons Rapid Fire et les paramètres de chute 10 / 20 / 0,4 / 0,86, sans ralentissement.
- Conserver les défis sans compte, les cinq mêmes questions dans le même ordre, le premier score par ami et par défi, les dix badges et le suivi. Aucune demande de permission automatique. Guide Safari facultatif, installation facultative sur Android, test indépendant du score. Toujours permettre de jouer sans alertes.
- Textes français et anglais cohérents, sans émojis, y compris les partages. En français, écrire en « vous » ou avec des mots neutres (« la personne au service »), sans masculin générique ni point médian. Utiliser les icônes vectorielles et des libellés accessibles. Vérifier la lisibilité sur petit écran.
- Les 218 questions restent fondées sur les références exactes du règlement officiel 2027. Garder les thèmes « Changements 2026 » et « Changements 2027 » séparés, avec un seul badge commun, pour ne perdre ni leçon ni badge. SEO anglais sur le .com, français sur Bonjour Pickleball. Garder `fr.html` jouable en `noindex,follow`.

## Budget Cloudflare permanent de Carole

- Maintenir toute l’infrastructure Cloudflare du jeu sur l’offre gratuite, avec un budget de **0 € par mois**. Cette règle couvre le classement, les défis, les notifications, les bases, les tâches planifiées et tout futur service de paiement ou de restauration.
- Avant de proposer ou de déployer une évolution Cloudflare, vérifier sa disponibilité sur Free, les quotas en vigueur et la consommation cumulée du compte. Estimer aussi les pointes, les tentatives répétées et la croissance du stockage. Si une donnée manque, signaler cette limite sans garantir la capacité.
- Ne jamais activer une offre, une option, une facturation à l’usage ou un dépassement payant sans autorisation explicite et préalable de Carole pour cette dépense. Une autorisation de déploiement seule ne vaut jamais accord de dépense.
- En cas de risque, optimiser ou proposer une solution gratuite. Si aucune solution gratuite ne convient, suspendre uniquement la partie concernée et prévenir Carole avant tout engagement. Prévoir la reprise après épuisement des quotas et préserver les achats légitimes. Voir [le contrôle du budget](IMPLEMENTATION_MEMORY.md#cloudflare-free-budget).

## Modifier et vérifier

- Modifier les sources, jamais les sorties `ui.js`, `app.bundle.js`, `style.css` à la main. Voir [les fichiers générés](README.md#production-assets). Pour une livraison de l’application, ajuster `WT_CONFIG.version` puis lancer `npm run build:assets`. Aucun changement de version pour de la documentation seule.
- Vérifier [les sources communes](shared-files.json) avant toute modification. Ne pas écrire dans Word Traps sans mandat. Si la banque de questions change, vérifier le client et les deux Workers. Ne jamais copier de secrets, abonnements Web Push ou données de joueurs dans la documentation ou les tests.
- Pour le code, lancer `npm test`, `npm run format:check`, `npm run test:syntax` et les contrôles navigateur pertinents. Avant publication du jeu, exécuter la suite Playwright complète et vérifier la CI du bon commit. Pour une intervention documentaire, contrôler liens, chemins, cohérence des versions et diff. Indiquer les vérifications impossibles.
- Ne fusionner une PR que sur demande de Carole avec CI verte. Pas de déploiement sans autorisation pour l’intervention concernée. Pousser sur `main` lance GitHub Pages. Les Workers Cloudflare sont distincts. Contrôler le site et les parcours concernés après publication. Ne pas mentionner le modèle dans les commits ou les PR.

## Synchroniser le jeu et sa documentation (KM)

Appliquer cette règle à chaque intervention, sans attendre un rappel de Carole.

- **Déploiement autorisé.** Mettre à jour le KM concerné et le [journal](CHANGELOG.md) dans le même tour. Après les vérifications, inclure le code et sa documentation dans le même commit et les pousser ensemble sur GitHub, sans demander d’autorisation supplémentaire pour le KM. Vérifier la publication et signaler tout échec ou décalage.
- **Modification sans autorisation de déployer.** Mettre à jour le KM et le journal localement avec le code. Garder le tout en attente, sans commit, push ni déploiement, sauf demande explicite de Carole. Lors d’une demande de publication ultérieure, inclure la documentation correspondante. Si la demande vise uniquement la documentation, exclure tout changement du jeu en attente.
- **Simple avis, analyse ou consultation.** Répondre sans modifier de fichier, sans commit, sans push et sans déploiement.

## Transmettre le travail

- Relire les fichiers concernés avant écriture pour conserver les contributions des autres conversations. Pour chaque modification, actualiser dans le même tour les références touchées et [le journal](CHANGELOG.md). Ne qualifier une livraison de publiée qu’après vérification. Dater, préciser le périmètre, les tests, les limites et les points ouverts.
- Mettre l’état courant dans le README, les règles techniques dans la mémoire, les décisions UX dans les garde-fous du dépôt et leur résumé portable ici, la suite dans le chantier, le SEO dans son guide. Ne pas recopier un historique complet dans chaque document.
- Terminer par l’état local et le déploiement réel, puis la liste exhaustive des fichiers de cette intervention par catégorie, avec statut, utilité et liens absolus vers les fichiers existants.

## Passation sans Claude (état au 22 décembre 2026)

Version 4.3.95, `main` `7040815`, tests GitHub, contrôle du service worker et contrôle quotidien du jeu en ligne verts.

- **Lancer** : `python3 -m http.server 8080`, puis http://localhost:8080.
- **Ce qui tourne sans IA** : le site (GitHub Pages), le contrôle quotidien (`.github/workflows/check-live.yml`), les Workers Cloudflare, les tests à chaque pull request.
- **Ouvert** : PR 31 (paiement Stripe côté serveur, brouillon, reportée), PR 51 (consignes Claude), révision des questions sur le règlement 2027 en vigueur le 1er janvier, essais sur de vrais téléphones. Détail dans `CHANTIER_A_FAIRE.md`.
- **Avec un agent moins fort** : lui donner une seule petite tâche à la fois. Sources à modifier, jamais `ui.js`, `app.bundle.js` ni `style.css` ; lancer `npm run build:assets` puis `npm test`. Les questions viennent du règlement officiel, jamais de mémoire. La propriétaire fusionne.
