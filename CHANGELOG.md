# Journal du jeu

Historique reconstitué à partir de la version 4.3.87. Les dates correspondent aux commits. Le détail des versions antérieures reste dans Git. Voir [la reprise](CHANTIER_A_FAIRE.md) pour les sujets en attente.

## Consignes Claude · 22 décembre 2026

- Ajout de [.claude/CLAUDE.md](.claude/CLAUDE.md), qui charge [AGENTS.md](AGENTS.md), boucle d’amélioration comprise. Documentation seule : aucune modification du jeu, version inchangée, tests non relancés en local.

## Boucle d’amélioration · 22 décembre 2026

- Ajout dans [AGENTS.md](AGENTS.md) de la boucle d’amélioration après toute modification visible, avec les grandes idées à proposer une par une. Documentation seule, en local, sans commit ni déploiement. Aucun test lancé.

## 4.3.95 · 22 décembre 2026 · publiée

- Boucle d’amélioration sur les versions 4.3.93 et 4.3.94. Les boutons de notification gardent le focus au clavier et leurs changements d’état sont annoncés au lecteur d’écran.
- Français : libellé Safari « Sur l’écran d’accueil » identique dans la fenêtre d’installation et le guide, guillemets insécables. Mes défis n’affiche plus deux fois « Aucun défi suivi ». Liens de fin de partie alignés.
- Décision de Carole : sur iPhone, « Continuer sans notifications » est retenu sur l’appareil. Le guide ne revient plus avant chaque défi et reste dans Mes défis. Android inchangé.
- Contrôle quotidien gratuit du site, des défis et du classement par GitHub, en lecture seule. [Premier passage](https://github.com/carossst/pickleballgame/actions/runs/51189180428) réussi. Voir [la mémoire technique](IMPLEMENTATION_MEMORY.md#daily-live-check).
- Un test navigateur ajouté, un test complété. 265 tests unitaires et 56 tests navigateur réussis en local, puis [tests GitHub](https://github.com/carossst/pickleballgame/actions/runs/51188918597) réussis. Livraison `c3f24ce`. Guide iPhone vérifié sur le site publié avec Chromium et WebKit simulés. Lecteur d’écran et téléphones réels non testés.

## Documentation du projet · 20 décembre 2026

- Budget permanent de 0 € par mois pour Cloudflare. Ajout de la [règle de décision](AGENTS.md) et des [contrôles de capacité et de reprise](IMPLEMENTATION_MEMORY.md#cloudflare-free-budget), y compris pour le futur paiement Stripe. Aucun changement de forfait, de service ou de version du jeu.

- Règle permanente dans [AGENTS.md](AGENTS.md) pour synchroniser le KM avec le jeu lors de chaque déploiement autorisé, conserver les changements en local sans autorisation de déployer et laisser les fichiers intacts lors d’une simple analyse.

- Documentation de reprise et consignes Codex mises en place. Aucune modification de l’application, du stockage ou des services. Version inchangée. Le dépôt inclut désormais les garde-fous UX et les consignes propres au jeu. Les préférences globales de Codex restent sur le Mac.

- Contrôle des liens locaux et de neuf références Git. Les 265 tests unitaires, le format et la syntaxe passent. La suite navigateur de la livraison précédente n’a pas été relancée pour les seuls fichiers Markdown.

## 4.3.94 · 20 décembre 2026 · publiée

- `b1a6830` — Menus Safari illustrés, aide « Modifier les actions », confirmation avec l’icône du jeu. Français et anglais.
- [Publication Pages](https://github.com/carossst/pickleballgame/actions/runs/50637061979) et [tests](https://github.com/carossst/pickleballgame/actions/runs/50637063996) réussis. Référence de cette livraison de l’application, 265 tests unitaires et 55 tests navigateur. WebKit simulé sur le site publié. Essais sur téléphones physiques encore à faire.

## 4.3.93 · 20 décembre 2026 · publiée

- `99a4120` — Guide iPhone, rappel après installation, choix adapté à Android. Suppression des émojis, icônes vectorielles et partage quotidien chiffré. Vérification des trois configurations mobiles simulées.

## 4.3.92 · 20 décembre 2026 · publiée

- `ce42e83` — Test de notification sans défi dans Mes défis. Alarme Cloudflare après passage en arrière-plan. Déploiement distinct de `prq-duels`, version observée à cette livraison `fbf54a5f-8196-4dd0-b151-e540369d4ff3`.
- Chrome sur ordinateur, onglet fermé, réception mesurée en 31,2 secondes. Aucun résultat ajouté.

## 4.3.91 · 19 décembre 2026 · publiée

- `ee41fa3` — Web Push facultatif, résultat bilingue et ouverture du défi concerné.
- `88bea91` — Correctif serveur de redirection Cloudflare sans changement de version du client. Premier résultat reçu sur Chrome après fermeture de l’onglet. Données de test retirées.

## Versions précédentes

| Date | Version | Commit | Changement principal |
| --- | --- | --- | --- |
| 19 décembre 2026 | 4.3.90 | `a4c88bf` | Historique anonyme, réponses des amis et revanches |
| 19 décembre 2026 | 4.3.89 | `f30049d` | Défis sur les mêmes questions et dix badges de maîtrise |
| 19 décembre 2026 | 4.3.88 | `8933e50` | Protection des examens, reprise des leçons, jeu mobile et affichage des deux prix |
| 17 décembre 2026 | 4.3.87 | `1013276` | Certificat des trois niveaux et présentation de l’offre |
