# Journal du jeu

Historique reconstitué à partir de la version 4.3.87. Les dates correspondent aux commits. Le détail des versions antérieures reste dans Git. Voir [la reprise](CHANTIER_A_FAIRE.md) pour les sujets en attente.

## 4.4.0 · Défi entre amis plus visible et textes plus clairs · 27 décembre 2026 (en attente de fusion)

- Après une leçon, bouton « Défi entre amis (5 questions) ». Le bouton secondaire de l'accueil devient « Défi entre amis, niveaux et plus ». À l'arrivée par un défi, « Relever le défi » reste le seul bouton principal.
- Accueil : niveau, mention Gratuit et avancement écrits sous les pastilles. Le compte à rebours ne s'affiche plus sur l'accueil ; minuteur de 15 minutes et prix inchangés, visibles sur l'offre.
- Offre gratuite dite correctement : page anglaise, panneau des niveaux (la leçon offerte d'Intermédiaire demande l'examen Débutant ; Avancé indique l'accès complet) et offre.
- Tableau de score seulement pour les questions sur le score, avec des libellés plus grands. Thème « Annoncer le score et se préparer ».
- Titre de l'offre dégagé du bouton de langue, lien « Voir mon erreur » souligné, focus clavier conservé pendant le compte à rebours.
- Vérifié sur GitHub : 272 tests unitaires et 56 tests navigateur, écrans anglais et français à 390 px de large. Aucun Worker ni question modifié.

## 4.3.99 · Accueil à un seul bouton et affiche économe en encre · 26 décembre 2026

- Accueil des niveaux : un seul gros bouton, les dix leçons du niveau en pastilles, puis « Autres choix » ouvre un panneau avec tout le reste (partie rapide, défis, badges, question du jour, niveaux, offre, classement). Demande de Carole.
- Célébration sobre : « Une leçon de plus. Bien joué. » et pastille qui rebondit au retour après une nouvelle leçon (clé locale `wt-home-lessons-seen`, rien d'autre ne change dans les données).
- Le panneau se ferme avant l'ouverture d'une fenêtre. Un point rouge signale une nouveauté de défi ou un rappel.
- Fichiers : `ui-screen-landing.js`, `ui/02-lifecycle.js`, `wording-en.js`, `wording-fr.js`, `styles/screens.css`, sorties régénérées, tests navigateur adaptés.
- Vérifié : 271 tests unitaires et 56 tests navigateur.

## 4.3.99 · Affiche économe en encre · 26 décembre 2026

- [Affiche](poster.html) et sa copie `poster/index.html` : question 202 de la banque en accroche, terrain tracé en lignes fines sur fond blanc, réponse imprimée à l'envers. Aucun aplat, pour économiser l'encre (demande de Carole).
- [Textes](poster.js) et [styles](poster.css) revus. Logo et surtitre retirés ; le nom du club reste affiché.
- [Test ajouté](tests/poster.test.js) : la question et la règle suivent `content.json`, et les deux pages restent identiques.

## 4.3.98 · Affiche : règlement 2027 et trois niveaux · 26 décembre 2026

- [Textes de l'affiche](poster.js), anglais et français : mention du règlement 2027, des trois niveaux avec examens et certificat (accès complet) et du défi sans compte. Le prix et la liste des thèmes sont retirés.
- Vérifié : tests unitaires (269), suite Playwright complète, rendu sur une page A4. Aucun Worker modifié.

## Documentation alignée avec 4.3.97 · 25 décembre 2026

- `CHANTIER_A_FAIRE.md` actualisé pour refléter le règlement 2027, les 218 questions, le nom actuel du poster et la publication déjà effectuée. Les anciennes consignes préalables à la sortie du règlement ont été remplacées par l'état réalisé.
- Aucun fichier de l'application, Worker, test ou déploiement n'a été modifié pendant cette intervention. La version publique 4.3.97 a été contrôlée séparément dans `config.js`.

## Newsletter en français inclusif · textes publiés sur GitHub le 25 décembre 2026

- Les 14 questions de [la newsletter](NEWSLETTER_CONTENU.md) relues : 11 questions et 7 explications réécrites avec « vous » et des mots neutres. Réponses, règles et anglais inchangés. Aucun envoi, aucun changement du jeu.

## 4.3.97 · Questions plus claires et français inclusif · publiée le 24 décembre 2026

- Question 32 réécrite en français et en anglais après la relecture jouée de Carole : « lâcher de balle » n’était pas clair. Même changement dans l’explication de la 212. Réponses et règle 7.B.3.a inchangées, donc aucun Worker à redéployer.
- 14 autres questions réécrites dans les deux langues, accord de Carole, après relecture des 218 : 42, 47, 108, 117, 118, 130, 137, 160, 188, 197, 207, 213, 214 et 215. Moins de jargon, une scène concrète. Huit explications simplifiées aussi. Réponses et règles inchangées. Les pages anglaises qui citent ces questions sont régénérées.
- Français plus inclusif, choix de Carole : 118 fiches réécrites avec « vous » et des mots neutres (« la personne au service », « l’équipe qui reçoit »), sans point médian. Réponses, règles, thèmes et anglais inchangés. Même travail sur quelques textes d’écran, la légende du tableau de score et l’affiche. Règle notée dans [les garde-fous](REGRESSION_GUARDRAILS.md).
- Relecture complète des textes réécrits : 9 retouches. La 124 précise « sans arbitre », en français et en anglais, car la 216 dit l’inverse en match arbitré.
- [Textes avant et après](drafts/francais-inclusif-avant-apres.md), relus avant publication.
- Tests : 269 unitaires et 56 parcours navigateur réussis, format et syntaxe corrects. Encart 2027 joué en français et en anglais, questions les plus longues lisibles à 320 px sans débordement. Téléphones réels et vrai lecteur d’écran non testés.

## 4.3.96 · Règles 2027 · publiée le 23 décembre 2026

- 218 questions : les 200 alignées sur le règlement 2027 et 18 nouvelles sur les différences 2026 et 2027 (numéros 201 à 218). Aucune réponse existante ne change. [Suivi avant et après](drafts/regles-2027-differences.md).
- Thème « Changements 2027 » avec trois leçons. Les 30 leçons déjà en ligne gardent leur identifiant. Un seul badge pour les changements de 2026 et 2027 : les badges gagnés restent gagnés. Seule une leçon « Changements 2026 (2/2) » laissée en cours reprend au début.
- Encart « Nouveautés 2027 » au-dessus des trois niveaux, demandé par Carole. La première leçon (7 questions) est gratuite et ouverte sans examen. Les 12 autres questions sont dans l’accès complet, sans examen non plus. Une ligne reste une fois les trois leçons réussies. Accueil inchangé.
- 14 questions de matériel vérifiées dans le manuel d’équipement de janvier 2025, seule édition en ligne.
- Accueil, pied de page, affiche, `llms.txt` et pages en anglais : 218 questions, règlement 2027. Nouvelle page `/quiz/2027-rule-changes/`. Bouton « Play » des pages corrigé sur mobile.
- Question 218, accord de Carole : appel à l’arbitre sur un « out » de l’équipe adverse (19.D.1, 19.F).
- Deuxième tag de sujet pour les 19 questions « Changements 2027 », par exemple « Annonces de ligne ». Leçons, badges et dessins inchangés. Le bilan de fin de partie compte aussi le sujet.
- Newsletter : 14 questions vérifiées dans le règlement 2027. La 6 passe de Faux à Vrai (annoncer la faute de son partenaire est obligatoire), la 7 suit la nouvelle limite, les 8, 10 et 14 sont précisées. Aucun envoi.
- Jeu publié le 23 décembre 2026 à 16 h 08 (heure de Hawaï), livraison `474714f`, commit « 2027 ». [Tests GitHub](https://github.com/carossst/pickleballgame/actions/runs/51488755144) réussis, questions en ligne identiques au dépôt.
- Worker `prq-leaderboard` déployé après le jeu, le même jour vers 19 h, version `af7508d9`, avec l’accord de Carole. Seul changement : les 18 réponses 201 à 218. Entre les deux, ce Worker ne connaissait que 200 réponses : d’après son code, une partie RUN contenant une question 201 à 218 était refusée. Code en ligne et lecture du classement contrôlés, aucun score d’essai envoyé.
- Worker `prq-duels` non redéployé : les questions faciles, seules utilisées par les défis, et leurs réponses n’ont pas changé.
- Tests : 269 unitaires et 56 parcours navigateur réussis. Encart joué en français et en anglais, clair et sombre, à 320, 390 et 1 280 px, avec et sans accès complet. Téléphones réels et vrai lecteur d’écran non testés.
- Cette section, effacée par une autre conversation le 22 décembre, a été reconstituée le 23.

## Boucle d’amélioration · 22 décembre 2026

- Ajout dans [AGENTS.md](AGENTS.md) de la boucle d’amélioration après toute modification visible, avec les grandes idées à proposer une par une. Documentation seule, en local, sans commit ni déploiement. Aucun test lancé.

- Retirée ensuite de AGENTS.md le même jour : la boucle est désormais dans la consigne globale de Carole, sur son Mac. Retrait local, sans commit ni déploiement.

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
