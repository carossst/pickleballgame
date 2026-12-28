// wording-fr.js — French wording bank
// Loaded BEFORE i18n.js. Registers itself into window.WT_WORDING_ALL.fr.
// Translation rules (see GLOSSARY_FR.md):
//   - Vouvoiement (vous), apostrophe droite ', concision mobile-first
//   - Template variables {var} preserved
//   - Glossary terms: service / retour de service / échange / faute / balle morte /
//     zone de non-volée / simple / double / Mode Erreurs / Mode Rapide / etc.
(() => {
  'use strict';
  window.WT_WORDING_ALL = window.WT_WORDING_ALL || {};
  window.WT_WORDING_ALL.fr = {
    brand: {
      appName: 'Défi des règles du pickleball',
      creatorLine: 'Un jeu indépendant créé par Carole',
      creatorLineHtml:
        'Un jeu indépendant créé par <a href="./press.html">Carole</a><br><a href="https://bonjourpickleball.fr/" target="_blank" rel="noopener">Bonjour Pickleball</a>'
    },

    common: {
      skipToMain: 'Aller au contenu principal',
      home: 'Accueil',
      homeAria: 'Accueil de Quiz Pickleball',
      homeHref: './fr.html',
      gameContentAria: 'Contenu du jeu Quiz Pickleball',
      contactUs: 'Nous contacter',
      copyrightLine: '© 2027 Bonjour Pickleball',
      tagLabels: {
        '2027 Changes': 'les changements de règles de 2027',
        '2026 Changes': 'les changements de règles de 2026',
        'The Net': 'le jeu au filet',
        'Score & Readiness': 'annoncer le score et se préparer',
        'Serving Rules': 'les règles du service',
        'Line Calls': 'les annonces de ligne',
        'Faults & Dead Ball': 'les fautes et balles mortes',
        'Non-Volley Zone': 'la zone de non-volée',
        'Player Conduct & Apparel': 'la conduite et la tenue',
        'Rally Situations': "les situations d'échange",
        'Court & Equipment': "le terrain et l'équipement"
      }
    },

    meta: {
      indexTitle: 'Défi des règles du pickleball : testez vos connaissances',
      indexDescription:
        'Saurez-vous trancher 5 situations pièges au pickleball ? Testez des situations réelles, apprenez la règle et jouez avec confiance.',
      successTitle: 'Accès complet activé - Quiz Pickleball',
      successDescription:
        'Paiement réussi. Votre code de déverrouillage Quiz Pickleball est prêt.',
      pressTitle: 'Presse - Quiz Pickleball',
      pressDescription: 'Dossier de presse de Quiz Pickleball.',
      privacyTitle: 'Politique de confidentialité - Quiz Pickleball',
      privacyDescription: 'Politique de confidentialité de Quiz Pickleball.',
      termsTitle: "Conditions d'utilisation - Quiz Pickleball",
      termsDescription: "Conditions d'utilisation de Quiz Pickleball.",
      notFoundTitle: 'Page introuvable - Quiz Pickleball',
      notFoundDescription: 'Page introuvable. Retournez à Quiz Pickleball.'
    },

    i18nToggle: {
      switchToTemplate: 'Passer en {locale}',
      selectorLabel: 'Choix de langue',
      languageNames: {
        en: 'anglais',
        fr: 'français'
      }
    },

    system: {
      close: 'Fermer',
      home: 'Accueil',
      versionPrefix: '',
      localeChangedTemplate: 'Langue changée en {locale}',

      loadingTitle: 'Chargement de Quiz Pickleball...',
      loadingIcon: '',
      loadingHint: 'Préparation de votre quiz sur les règles du pickleball',
      loadingSlowHint:
        'Toujours en cours... Vérifiez votre connexion si ça dure.',
      loadingSlowHints: [
        'Vérification de la zone de non-volée...',
        "Vérification d'annonces de ligne très serrées...",
        "Préparation d'un Erne pas indispensable..."
      ],
      updateAvailable: 'Nouvelle version disponible.',
      updateNow: "Recharger l'application",
      updateLater: 'Plus tard',

      offlinePayment: 'Le paiement nécessite une connexion Internet.',
      copied: 'Copié',
      copyFailed: 'Échec de la copie',
      downloaded: 'Téléchargé',
      more: 'Comment jouer',
      open: 'Ouvrir',
      speakQuestion: 'Lire la question',
      replayQuestion: 'Relire la question',
      stopQuestion: 'Arrêter la lecture',
      speakQuestionAria: 'Lire la question actuelle à voix haute',
      replayQuestionAria: 'Relire la question actuelle à voix haute',
      stopQuestionAria: 'Arrêter la lecture de la question actuelle',
      notNow: 'Plus tard',
      continue: 'Suivant',
      readLonger: 'Lire encore',
      reviewLastFeedback: 'Revoir la dernière réponse',
      tapToContinue: '',

      playAria: 'Lancer une nouvelle partie',
      shareAria: 'Partager le jeu',
      resultGridAria: 'Grille de résultats',
      scoreAria: 'Score',
      endActionsAria: 'Actions de fin de partie',
      shareCardAria: 'Partager le jeu',
      premiumUnlockedToast: 'Accès complet débloqué',
      storageSaveFailedToast:
        "L'enregistrement est désactivé dans ce mode de navigation. Votre progression peut être perdue si vous actualisez la page.",
      confirmLeaveRun:
        'Quitter la partie en cours ? Votre progression sera perdue.',
      fatalReload: 'Recharger',
      fatalLoadFailed: 'Impossible de charger le jeu. Actualisez la page.',
      fatalUnexpected: 'Un problème inattendu est survenu. Actualisez la page.',
      fatalJavascriptPrefix: 'Erreur JavaScript : {message}',
      fatalPromisePrefix: 'Erreur de promesse : {message}',
      fatalConfigMissing:
        "Erreur de configuration : les paramètres de l'application n'ont pas été chargés.",
      fatalWordingMissing:
        "Erreur de configuration : les textes de l'interface n'ont pas été chargés.",
      fatalStorageUnsupported:
        'Votre navigateur ne prend pas en charge le stockage local. Utilisez un navigateur récent.',
      fatalAppContainerMissing:
        "Erreur critique : conteneur d'application introuvable.",
      fatalComponentsMissing:
        'Impossible de charger les composants du jeu : {components}. Actualisez la page.',
      fatalIconsMissing:
        'Impossible de charger les composants du jeu : WT_ICONS.renderIcon. Actualisez la page.',
      fatalContentUnavailable:
        'Contenu indisponible. Vérifiez votre connexion et rechargez la page.',
      fatalDataLoadFailed:
        'Impossible de charger les données du jeu. Vérifiez votre connexion puis actualisez la page.',
      momentumAria: 'Progression vers les points doubles {filled}/{segments}',
      doublePoints: 'Points doubles actifs jusqu’à la prochaine erreur',
      momentumHint: '{n} bonnes réponses de suite = points doubles',
      comboSummary: '{correct} bonnes réponses · {bonus} points bonus',
      comboRule: '4 bonnes réponses de suite activent les points doubles jusqu’à la prochaine erreur.'
    },

    footer: {
      rulebookNote: 'Selon le règlement officiel USA Pickleball 2027',
      copyNotice: 'Contenu original, merci de ne pas le copier.',
      contact: 'Contact',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      press: 'Presse',
      poster: 'Affiche',
      instagramChallenge: 'Défi Instagram',

      links: {
        bonjourPickleball: {
          label: 'Bonjour Pickleball',
          href: 'https://bonjourpickleball.fr/'
        },
        poster: {
          href: './poster/?lang=fr'
        },
        instagramChallenge: {
          href: './share.html?lang=fr'
        }
      }
    },

    success: {
      title: 'Paiement réussi',
      subtitle:
        "Votre code de déverrouillage est prêt. Utilisez-le dans le jeu pour activer l'accès complet sur cet appareil.",
      deviceBadge: 'UN APPAREIL',

      codeLabel: 'Votre code de déverrouillage',
      clearDataWarning:
        "Ce déverrouillage est enregistré sur cet appareil. Gardez le code au cas où vous effaceriez vos données ou changeriez d'appareil.",

      howToActivateTitle: 'Comment activer',
      howToActivateStep1: 'Retournez dans le jeu.',
      howToActivateStep2Prefix: 'Appuyez sur',
      howToPlayLabel: 'Comment jouer',
      activateWithCodeLabel: 'Utiliser un code de déverrouillage',
      howToActivateStep3Prefix: 'Collez votre code et appuyez sur',
      activateLabel: 'Activer',

      whatYouGetTitle: "Ce que l'accès complet inclut",
      benefitFullAccessPrefix: 'Accès complet à toutes les',
      benefitFullAccessStrongSuffix: ' questions',
      benefitFullAccessSuffix: ' de ce jeu.',
      benefitUnlimited: 'Parties illimitées sur cet appareil après activation.',

      ctaBackToGame: 'Ouvrir le jeu',
      ctaDownload: 'Télécharger le code (.txt)',
      shortcutHint:
        'Dans le jeu : Comment jouer -> Utiliser un code de déverrouillage.',

      thankYouLine: 'Merci de soutenir Quiz Pickleball. Votre code est prêt.',
      supportLabel: "Besoin d'aide ?",

      copyCta: 'Copier le code',
      copyAgainCta: 'Copier le code à nouveau',
      tipNoRecover:
        'Astuce : gardez ce code en lieu sûr comme sauvegarde de votre déverrouillage.',
      txtTitle: 'Votre code de déverrouillage Quiz Pickleball',
      txtSaveLine:
        'Astuce : gardez ce code en lieu sûr si vous voulez une sauvegarde.',
      txtNoRecoverLine:
        "Vous n'en aurez besoin à nouveau que si vous effacez vos données ou changez d'appareil.",

      cheatSheetTitle: '',
      cheatSheetBody: ''
    },

    landing: {
      moreChoices: 'Défi entre amis, niveaux et plus',
      homeCheer: 'Une leçon de plus. Bien joué.',
      homeTitle: 'Maîtrisez les règles en 3 niveaux',
      homeLead: '5 à 10 questions par leçon. Chaque réponse expliquée selon le règlement 2027.',
      homeStartTemplate: 'Commencer le niveau {level}',
      homeContinueTemplate: 'Continuer le niveau {level}',
      homeNextLessonTemplate: 'Leçon suivante : {lesson}',
      homeExamTemplate: 'Passer l’examen {level}',
      homePaidTemplate: 'Débloquer le niveau {level}',
      homeDoneCta: 'Jouer une partie rapide',
      quickGameCta: 'Partie rapide',
      roadAria: 'Vos 3 niveaux',
      roadPassedTemplate: 'Réussi · {correct}/{total}',
      roadPassed: 'Réussi',
      roadLessonsTemplate: '{done}/{total} leçons',
      roadFree: 'Gratuit',
      roadFullAccess: 'Accès complet',
      roadLockedTemplate: 'Après l’examen {level}',
      roadFirstLessonFree: '1re leçon offerte',
      roadFirstLessonFreeLocked: '1 leçon offerte après l’examen {level}',
      firstOffer: 'Dès l’ouverture de l’offre, {early} $ US pendant {minutes} min, puis {standard} $ US.',
      progressLabel: 'Leçons réussies',
      offerLine: 'Tous les cours, les examens et le certificat final.',
      offerCta: 'Voir l’accès complet',
      offerCtaPriceTemplate: 'Débloquer les 3 niveaux · {amountComma} $ US',
      pathCta: 'Apprendre les règles en 3 niveaux',
      pathContinueCta: 'Continuer le parcours',
      dailyQuestionCta: 'Question du jour gratuite',
      dailyQuestionReady: 'Une question et son explication. Sans utiliser de partie.',
      dailyQuestionDone: 'Revenez demain pour une nouvelle question.',
      dailyQuestionCorrect: 'Bonne réponse !',
      dailyCardTitle: 'Question du jour',
      dailyCardBody: 'Une question par jour, la même pour tout le monde. Gratuite.',
      dailyCardStreakTemplate: "Série de {n} jour{s}. Répondez aujourd'hui pour la garder.",
      dailyCardDoneTemplate: "Fait aujourd'hui. Série de {n} jour{s}. Nouvelle question demain.",
      dailyCardStreakBadge: '{n} j',
      dailyCardStreakAria: 'Série de {n} jour{s}',
      dailyCardCta: 'Répondre',
      dailyCardReviewCta: 'Revoir la réponse',
      dailyCardForgiveNote: 'Un jour manqué par semaine ne casse pas la série.',
      dailyReminderCta: 'Rappel chaque jour dans mon agenda',
      dailyReminderFile: 'reminder-fr.ics',
      dailyQuestionIncorrect: 'À retenir pour la prochaine fois.',
      title: 'Défi des règles du pickleball',
      tagline: '**Saurez-vous répondre juste à 5 questions pièges sur les règles du pickle ?**',
      subtitle:
        'Testez-vous sur de vraies situations de jeu, découvrez la règle et voyez où vous en êtes.\nService, fautes, score, annonces de ligne et changements de règles.',
      microFun: '2 parties gratuites · Sans inscription · Commencez en 30 secondes',
      proofLine: '218 questions · Une explication après chaque réponse',
      microTrust: 'Installez-la après votre première partie.',
      seoBridgeTitleQuestionTemplate: 'Depuis le guide : {label}',
      seoBridgeTitleThemeTemplate: 'Depuis le thème : {label}',
      seoBridgeBodyQuestion:
        'Vous êtes venu pour une règle précise. Le quiz complet garde le même niveau d’exactitude officielle sur le service, les fautes, le score, les annonces de ligne et plus encore.',
      seoBridgeBodyTheme:
        'Vous êtes venu pour ce thème de règles. Le quiz complet garde le même niveau d’exactitude officielle sur tout le jeu.',
      seoBridgeTrust: 'Parties courtes · Sans inscription · Essai gratuit',
      seoBridgeCta: 'Lancer le quiz complet',

      runsLabel: '',
      runsFreeMode: '',

      ctaPlay: 'Commencer',
      ctaPlayAfterFirstRun: 'Rejouer',
      ctaHow: 'Comment jouer',
      statsSeenLabel: 'Questions vues',

      statsSeenSummaryTemplate: 'Questions vues : {seen}',
      statsPhaseBadgeDiscovery: 'Phase 1/3 : Premier passage',
      statsPhaseBadgeCorrection: 'Phase 2/3 : Corriger les erreurs',
      statsPhaseBadgeConsolidation: 'Phase 3/3 : Test sous pression',

      statsSeenCompleteLabel: 'Progression du quiz',
      statsMistakesLabel: 'Erreurs',
      statsMistakesSummaryTemplate: '{mistakes}',
      statsMasterySummaryTemplate: 'Bonnes réponses : {mastered}',
      personalBestBadge: 'MEILLEUR SCORE',
      personalBestTitleTemplate: 'Meilleur score',
      personalBestSubTemplate:
        'Meilleur score : {best}. Prochain palier à {nextTarget}+.',
      personalBestTopTierTemplate:
        'Meilleur score : {best}. Vous avez atteint le plus haut palier.',
      personalBestFirstTitle: 'Enregistrez votre score',
      personalBestFirstSubTemplate:
        'Marquez {nextTarget}+ pour débloquer votre premier palier.',
      personalBestLockedTitle: 'Enregistrez votre score',
      personalBestLockedSub:
        "Débloquez l'accès complet pour enregistrer votre score et faire progresser votre meilleur résultat.",
      dailyChallengeBadge: 'DÉFI DU JOUR',
      dailyChallengeTitleTemplate: 'Nouveau défi chaque jour · Visez {targetScore}+',
      dailyChallengeProgressTemplate:
        'Score du jour : {score}/{targetScore}',
      dailyChallengeResetTemplate: 'Nouveau défi dans {resetTime}.',
      dailyChallengeCompletedTemplate:
        "Défi du jour réussi.\nNouveau défi dans {resetTime}.",
      dailyChallengeRewardTemplate:
        'Réussissez-le pour gagner 1 jeton Mode Rapide.',
      dailyChallengeRewardCappedTemplate:
        'Les jetons sont plafonnés à {cap}. Dépensez-en un pour en regagner.',
      dailyChallengeRewardPendingTemplate:
        "Vous l'avez déjà réussi une fois. Réussissez-le à nouveau aujourd'hui sur votre dernière partie gratuite pour gagner 1 jeton Mode Rapide.",
      dailyChallengeCta: 'Commencer',
      dailyChallengeLockedCta: 'Débloquer pour jouer',

      postPaywallTitle: 'Votre aperçu gratuit est terminé.',
      postPaywallBody:
        "Débloquez des parties illimitées, les 218 questions, les explications après chaque réponse et le Mode Erreurs pour continuer à progresser.",
      practiceCtaTemplate: 'Revoir vos {count} question{pluralS} ratée{pluralS}',
      postPaywallCta: "Débloquer l'accès complet",

      postPaywallSbTitle: 'Le défi du jour est actif',
      postPaywallSbBody:
        "Débloquez l'accès complet pour revenir chaque jour sur le défi du jour et gagner des jetons Mode Rapide."
    },

    shareBonus: {
      title: 'Une partie offerte',
      body: 'Défiez un ami au quiz des règles du pickle et gagnez une partie supplémentaire. Une seule fois.',
      ctaShare: 'Partager et jouer',
      ctaLater: 'Plus tard',
      toastUnlocked: 'Une partie débloquée.',
      toastAlready: 'Déjà reçue.',
      toastShareFailed: "Le partage n'a pas abouti. Réessayez."
    },

    leaderboard: {
      cardTitle: 'CETTE SEMAINE',
      cardSubDefault: 'Voyez où votre score se situe cette semaine.',
      cardSubJoined: 'Voyez votre classement cette semaine.',
      cardRankLine: 'Vous êtes #{rank} cette semaine. Encore une partie pour progresser.',
      cardCtaJoin: 'Rejoindre le classement',
      cardCtaView: 'Voir le classement',
      cardCtaShare: 'Partager le classement',
      cardCtaEdit: 'Modifier mon pseudo',
      shareText: 'Voir le classement Quiz Pickleball de cette semaine : {url}',
      lastUpdatedTemplate: '',
      nextRefreshTemplate: '',
      weeklyResetLine: 'Remise à zéro : {localTime}',
      loading: 'Chargement du classement...',
      empty: 'Aucun score public pour le moment.',
      modalTitle: 'Classement',
      modalBodyDefault: 'Remise à zéro : {localTime}',
      modalBodyJoined: 'Remise à zéro : {localTime}',
      rankingTab: 'Classement',
      profileTab: 'Mon pseudo',
      weeklyTitle: 'Cette semaine',
      allTitle: 'Classement général',
      nicknameLabel: 'Pseudo',
      nicknamePlaceholder: 'Choisissez un pseudo',
      joinCta: 'Rejoindre le classement',
      endJoinTitle: 'Ajouter ce score au classement',
      endJoinBody:
        'Choisissez un pseudo pour voir où se place ce score cette semaine.',
      updateCta: 'Mettre à jour le pseudo',
      editProfileCta: 'Modifier mon pseudo',
      leaveCta: 'Quitter le classement',
      nicknameRequiredToast: "Ajoutez d'abord un pseudo.",
      nicknameTooShortToast: 'Le pseudo doit contenir au moins 3 caractères.',
      nicknameInvalidCharsToast:
        'Utilisez seulement des lettres, chiffres, espaces, tirets ou traits de soulignement.',
      saveOkToast: 'Pseudo enregistré.',
      leftToast: 'Vous avez quitté le classement sur cet appareil.',
      remoteSaveErrorToast:
        'Votre pseudo n’a pas pu être enregistré en ligne. Réessayez.',
      remoteSaveRateLimitedToast:
        'Trop de tentatives. Attendez un moment puis réessayez.',
      rankToastWeekly: 'Cette semaine : #{rank}.',
      scoreRejectedToast:
        "Cette partie n'a pas été ajoutée au classement public cette fois."
    },

    firstRun: {
      titleRun1: 'Comment jouer',
      titleRun2: 'Petit rappel',
      titleRun3: 'Dernier conseil avant de jouer',

      run1Lines: [
        'Vous voyez les règles du pickle une par une.\nDécidez si chacune est vraie ou fausse.',
        'Bonne réponse : +1 point.',
        '4 bonnes réponses de suite activent les points doubles jusqu’à la prochaine erreur.',
        'Mauvaise réponse : +1 erreur.',
        'Après {maxChances} erreurs, la partie est terminée.',
        "L'objectif ici, c'est d'apprendre les règles une par une."
      ],

      run2Lines: [
        'Il vous reste 1 dernière partie gratuite.',
        'Le défi du jour est actif sur cette partie.',
        'Réussissez-le pour gagner 1 jeton Mode Rapide.',
        'Après {maxChances} erreurs, la partie est terminée.',
        'Lisez attentivement.'
      ],

      run3Lines: [
        'La partie se termine après {maxChances} erreurs.',
        'Lisez attentivement.',
        'Répondez avec ce que vous savez.',
        'Mieux connaître les règles, c’est mieux jouer.'
      ],

      ctaLabel: 'Jouer'
    },

    milestones: {
      quarter: {
        title: 'Premier quart terminé.',
        bodyLines: [
          'Vous avez vu le premier quart des questions.',
          'Vous construisez votre premier passage dans les règles.',
          'Continuez. Vous parcourez les règles une première fois.'
        ],
        cta: 'Suivant'
      },
      halfway: {
        title: 'Moitié atteinte.',
        bodyLines: [
          'Vous avez vu la moitié des questions.',
          'Vous construisez votre couverture des règles pas à pas.',
          "Finissez d'abord le tour complet. Vous corrigerez ensuite ce qui vous piège encore."
        ],
        cta: 'Suivant'
      },
      threeQuarters: {
        title: 'Trois quarts terminés.',
        bodyLines: [
          'Vous avez vu trois quarts des questions.',
          'Vous approchez de la fin de la phase 1.',
          'Encore un effort, puis vous saurez exactement quoi retravailler.'
        ],
        cta: 'Suivant'
      }
    },

    phaseJourney: {
      discovery: {
        badge: 'Phase 1/3 : Premier passage',
        landingSummaryTemplate: 'Vous avez déjà vu {seen} questions.',
        landingDetailTemplate:
          'Il vous en reste {remaining} pour terminer ce premier passage.',
        endLens:
          "Vous faites votre premier passage. L'objectif est maintenant de voir plus de questions.",
        micropics: {
          streakStart: "3 d'affilée. Bonne lecture.",
          streakBuilding: "6 d'affilée. Bonne lecture.",
          streakStrong: "10 d'affilée. Des bases plus claires.",
          streakElite: "15 d'affilée. Vous les connaissez.",
          streakLegendary: "20 d'affilée. Belle série.",
          streakAgainTemplate: '{streak} encore.',
          recovery: "Voilà, c'est ça."
        }
      },
      correction: {
        badge: 'Phase 2/3 : Corriger les erreurs',
        landingSummaryTemplate: 'Erreurs restantes : {mistakes}',
        landingDetail:
          'Vous avez vu toutes les questions. Corrigez maintenant les règles qui vous piègent encore.',
        endLens:
          'Vous avez vu toutes les questions. Corrigez maintenant les règles qui vous piègent encore.',
        micropics: {
          streakStart: "3 d'affilée. C'est mieux.",
          streakBuilding: "6 d'affilée. Ça s'éclaircit.",
          streakStrong: "10 d'affilée. Mieux maintenant.",
          streakElite: "15 d'affilée. Erreurs en baisse.",
          streakLegendary: "20 d'affilée. Belle correction.",
          streakAgainTemplate: '{streak} encore.',
          recovery: 'Vous repartez.'
        }
      },
      consolidation: {
        badge: 'Phase 3/3 : Test sous pression',
        landingSummaryTemplate: 'Aucune erreur active',
        landingDetail:
          'Vos erreurs sont corrigées. Testez votre score en Mode Rapide.',
        endLens:
          'Vos erreurs sont corrigées. Testez votre score en Mode Rapide.',
        micropics: {
          streakStart: "3 d'affilée. Toujours clair.",
          streakBuilding: "6 d'affilée. Toujours clair.",
          streakStrong: "10 d'affilée. Ça tient.",
          streakElite: "15 d'affilée. Très clair.",
          streakLegendary: "20 d'affilée. Des bases solides.",
          streakAgainTemplate: '{streak} encore.',
          recovery: 'Vous repartez.'
        }
      }
    },

    levels: {
      modalTitle: 'Niveaux',
      placeholder: '',
      openDetailsAria: 'Ouvrir les détails des niveaux',
      unlockKicker: 'Nouveau niveau',
      reachedTemplate: '',
      currentLabel: 'Niveau actuel',
      unlockedByLabel: '',
      nextLabel: '',
      reachItLabel: '',
      progressionLabel: 'Parcours',
      noLevelTitle: 'Verrouillé',
      noLevelBody: 'Terminez une partie pour débloquer votre premier niveau.',
      maxLevelBody: 'Vous avez atteint le plus haut niveau.',
      currentPill: 'Vous êtes ici',
      unlockedPill: 'Débloqué',
      lockedPill: 'Verrouillé',
      byLevel: {
        1: {
          label: 'BRONZE',
          unlock: 'Terminer une partie.',
          sheetBody: 'Vous avez décroché votre premier rang.'
        },
        2: {
          label: 'ARGENT',
          unlock: 'Voir 25 questions.',
          sheetBody: 'Votre lecture des règles devient plus solide.'
        },
        3: {
          label: 'OR',
          unlock: 'Voir 75 questions ou marquer 20+.',
          sheetBody: 'Vous passez du repère au vrai niveau de jeu.'
        },
        4: {
          label: 'PLATINE',
          unlock: 'Voir 200 questions différentes.',
          sheetBody: 'Vous avez vu tout le jeu de questions une fois.'
        },
        5: {
          label: 'DIAMANT',
          unlock: 'Corriger les erreurs actives et réussir 70%+ en Mode Rapide avec une sélection de 16+ questions.',
          sheetBody: 'Vous avez prouvé vos règles sous pression.'
        },
        6: {
          label: 'LÉGENDE',
          unlock: 'Réussir 85%+ en Mode Rapide avec une sélection de 50+ questions.',
          sheetBody: 'Vous avez atteint le plus haut rang. Gardez vos règles à jour.'
        }
      }
    },

    ui: {
      chancesLabel: 'Erreurs',
      mistakesLabel: 'Erreurs',
      scoreLabel: 'Score',
      scoreAriaTemplate: 'Score : {score} {fpShort}',
      fpShort: '',
      fpLong: '',
      trueLabel: 'Vrai',
      falseLabel: 'Faux',
      gameOverTitle: 'Partie terminée',

      contentLoadingToast: 'Chargement des questions...',
      poolReshuffledToast: 'Questions mélangées à nouveau. Nouvel ordre.',
      seenProgressTemplate: 'Vous avez vu {seen}/{poolSize} questions.',

      startRunTypeFree: 'Votre première partie gratuite : 5 questions',
      startRunTypeLastFree: 'Dernière partie gratuite : 10 questions. Donnez le meilleur',
      startRunTypeUnlimited: '',
      startRunTypePractice: 'Mode Erreurs',

      startRunChancesOverlay:
        'La partie se termine après {maxChances} erreurs.',
      startRunNoEliminationOverlay: 'Les erreurs ne mettent pas fin à cette partie.',
      startOverlayTapAnywhere: "Appuyez n'importe où pour commencer",
      dailyChallengeStartOverlayLabel: '',
      dailyChallengeStartOverlayLineTemplate: '',

      lastChanceOverlay: "Plus qu'une erreur autorisée.",
      gameOverOverlay: 'Partie terminée.',

      chanceLostDeltaText: '-1',
      mistakeGainedDeltaText: '+1',
      scoreGainedDeltaText: '+1',

      bestScoreLabel: 'Record',
      bestScoreAriaTemplate: 'Record : {best}'
    },

    secretBonus: {
      chestAria: 'Mode Rapide',
      ticketBadgeAriaTemplate: 'Jetons Mode Rapide : {tickets}/{cap}',
      chestHint: '',
      chestLabel: 'Mode Rapide',
      starterTicketToast:
        "1 jeton Mode Rapide ajouté. Vous pouvez l'utiliser maintenant.",
      noSeenWordsToast:
        "Le Mode Rapide est vide pour l'instant. Jouez quelques parties pour agrandir votre sélection.",
      badge: 'MODE RAPIDE',

      endTitle: '',
      scoreLine: 'Score : {score}',
      endStatsLine: '',
      endStatsLineOne: '',
      endDeckSizeLine: 'Sélection Mode Rapide : {count} questions.',
      endDeckSizeLineOne: 'Sélection Mode Rapide : 1 question.',
      endPoolProgressTemplate: '{cleared}/{shown} correctes sur ce tour.',
      endDeckExhaustedToast: 'Toutes les questions disponibles ont été jouées.',
      mistakesTitle: 'Questions à revoir',
      mistakesToggle: '{count} erreurs',
      mistakesNone: 'Aucune erreur.',

      newBest: 'NOUVEAU MEILLEUR SCORE.',
      celebrationPerfect: 'PARTIE PARFAITE',
      labelByTier: {
        perfect: 'RAPIDE ET PROPRE',
        high: 'MAINS RAPIDES',
        medium: 'TROUVEZ VOTRE RYTHME',
        low: 'VÉRIFIEZ VOTRE RYTHME'
      },

      endByTier: {
        perfect: [
          "Vous l'avez prouvé sous la pression.",
          'Vous avez répondu à ces questions instantanément.'
        ],
        high: [
          'Vous avez tenu sous la pression.',
          'Votre connaissance des règles a bien tenu.'
        ],
        medium: [
          'Vous avez trouvé votre rythme.',
          'Ce mode récompense un rappel solide des règles.'
        ],
        low: [
          'Le rythme vous a devancé.',
          'Ici il faut à la fois la mémoire et le contrôle.'
        ]
      },
      endLineZero: 'Le rythme vous a devancé cette fois.',

      endRecoByTier: {
        perfect_small:
          'Élargissez votre sélection pour débloquer plus de questions en Mode Rapide.',
        perfect_medium: 'Rejouez pour garder cet avantage.',
        perfect_large: 'Votre sélection Mode Rapide est solide : continuez.',
        high_small:
          'Élargissez votre sélection pour débloquer plus de questions en Mode Rapide.',
        high_medium: 'Réessayez pour ancrer celles que vous avez ratées.',
        high_large: "Restez en Mode Rapide : c'était une belle partie.",
        medium_small:
          "Élargissez d'abord votre sélection. Plus de questions vues = Mode Rapide plus solide.",
        medium_medium:
          'Refaites une partie en Mode Rapide pour renforcer votre rappel.',
        medium_large: "Continuez. La mémoire s'ancre avec la répétition.",
        low_small:
          "Élargissez d'abord votre sélection. Plus de questions vues = Mode Rapide plus solide.",
        low_medium:
          'Refaites une partie en Mode Rapide pour reprendre confiance.',
        low_large: 'Réessayez : la mémoire vient avec la pratique.'
      },

      ctaByTier: {
        perfect: 'Continuez à le prouver',
        high: 'Restez en Mode Rapide',
        medium: 'Réessayez le Mode Rapide',
        low: 'Réessayez le Mode Rapide'
      },
      ctaExpandDeck: 'Élargir la sélection',

      startOverlayLine1: 'Mode Rapide.',
      startOverlayLine2: 'Uniquement les questions déjà vues.',
      startOverlayLine3: '',

      startOverlayFreeRunsLimitLine: '',

      freeLimitReachedTitle: 'Aucun jeton Mode Rapide disponible.',
      freeLimitReachedBody:
        "Le Mode Rapide coûte {cost} jeton{costPluralS}.\nJouez le défi du jour pour en gagner un, ou débloquez l'accès complet pour continuer à jouer.",
      freeLimitReachedCta: 'Continuer à jouer',
      freeLimitReachedClose: 'Plus tard',
      startOverlayTapAnywhere: "Appuyez n'importe où pour commencer",

      title: 'Quiz Pickleball',
      subtitle: 'Mode Rapide',
      questionPrompt: 'Vrai ou faux ?',
      dangerLineLabel: 'LIGNE LIMITE',
      dangerLineAria:
        "Ligne limite. Si la carte atteint cette ligne, l'élément est perdu.",
      seenOnlyLine: '{count} questions dans votre sélection Mode Rapide.',

      modalTitle: 'Mode Rapide',
      modalBody:
        "Le Mode Rapide est plus rapide et plus exigeant.\nIl n'utilise que les questions que vous avez déjà vues.\nCoût : {cost} jeton{costPluralS}.\nDisponible maintenant : {tickets}.",
      modalCta: 'Jouer en Mode Rapide ({cost} jeton{costPluralS})',
      ticketRequiredTitle: 'Aucun jeton Mode Rapide disponible.',
      ticketRequiredBodyDaily:
        "Le Mode Rapide coûte {cost} jeton{costPluralS}.\nVous en avez {tickets} pour l'instant.\nJouez le défi du jour pour en gagner un.",
      ticketRequiredBodySpentToday:
        "Le Mode Rapide coûte {cost} jeton{costPluralS}.\nVous en avez {tickets} pour l'instant.\nLe gain du jour a déjà été réclamé. Revenez demain pour un nouveau défi et un nouveau jeton.",
      ticketRequiredBodyPremium:
        "Le Mode Rapide coûte {cost} jeton{costPluralS}.\nVous en avez {tickets} pour l'instant.\nJouez une partie et réussissez le défi du jour pour en gagner un.",
      ticketRequiredBodyLocked:
        "Le Mode Rapide coûte {cost} jeton{costPluralS}.\nVous en avez {tickets} pour l'instant.\nVos parties gratuites sont terminées. Débloquez l'accès complet pour continuer à jouer et gagner plus de jetons.",
      ticketRequiredCtaDaily: 'Jouer le défi du jour',
      ticketRequiredCtaRun: 'Jouer une partie',
      ticketRequiredCtaPaywall: "Débloquer l'accès complet",
      ticketRequiredClose: 'Plus tard'
    },

    practice: {
      title: 'Mode Erreurs',
      on: 'Activé',
      off: 'Désactivé',

      premiumOnly: 'Accès complet uniquement',
      descLocked: 'Rejouez les questions à retravailler.',
      valueLine: 'Concentrez-vous sur vos questions à retravailler.',
      descUnlocked: 'Uniquement les questions ratées précédemment.',

      freeLimitReachedTitle: 'Ça progresse.',
      freeLimitReachedBody:
        "Vous avez utilisé vos {limit} parties gratuites en Mode Erreurs.\n\nL'accès complet débloque le Mode Erreurs en illimité.\nContinuez à corriger ce qui vous manque.\nSans limite.",
      freeLimitReachedCta: 'Continuer à jouer',
      freeLimitReachedClose: 'Plus tard',

      endTitle: '',
      endLine: 'Continuez.',
      allFixedLine: 'Vous avez tout revu.',
      celebrationAllCleared: 'BELLE FINITION',
      labelByTier: {
        last: 'LA DERNIÈRE',
        light: 'BONNE RÉCUPÉRATION',
        firm: 'ÇA REVIENT',
        direct: 'TENEZ BON'
      },
      endLineAllFixed: 'Vous avez tout revu.',
      endLineZero: 'Ces règles méritent une nouvelle lecture.',
      endStatsLineAllFixed: 'Vous avez corrigé {fixed}.',
      endLineByTier: {
        last: 'Belle récupération.',
        light: 'Bonne récupération.',
        firm: "C'est du progrès.",
        direct: 'Vous progressez.'
      },
      endStatsLine: 'Vous avez corrigé {fixed}. Il vous en reste {remaining}.',

      endRepeatNoteByTier: {
        last: "Plus qu'une question. Bouclez-la maintenant.",
        light: '',
        firm: 'Quelques questions demandent un autre passage.',
        direct:
          'Restez en Mode Erreurs. Ce sont les questions qui demandent du travail.'
      },

      scoreLine: 'Score : {score}',
      playingProgressLine: '{current}/{total}',

      startRunChancesOverlayPractice:
        "Uniquement vos questions ratées.\nJusqu'à 10 par partie.\nRépondez juste et la question sort. Ratez-la et elle revient.",
      startOverlayTapAnywhere: "Appuyez n'importe où pour commencer",
      ctaPracticeAgain: 'Refaire le Mode Erreurs',

      ctaRepeatByTier: {
        last: 'Corrigez la dernière question',
        light: 'Corrigez vos erreurs encore une fois',
        firm: 'Rejouer le Mode Erreurs',
        direct: 'Restez en Mode Erreurs'
      },

      playing: {
        questionLabel: 'Question',
        assertion: 'Vrai ou faux\u202f?',
        answersAria: 'Choix de réponse',
        questionHeadingTemplate: 'Question {n}',
        questionHeadingOfTemplate: 'Question {n} sur {total}',
        liveCorrect: 'Bonne réponse',
        liveWrong: 'Mauvaise réponse',
        liveAnswerTemplate: 'La réponse est {answer}',
        feedbackTitleOk: '',
        feedbackTitleBad: '',
        feedbackTitleOkTemplate: 'Bonne réponse : {answer}',
        feedbackTitleBadTemplate: 'Raté : la réponse est {answer}',
        explanationMoreLabel: 'En savoir plus',
        explanationLessLabel: 'Masquer',
        explanationRef: { changes: 'Changements 2026', equipment: 'Équipement' },
        newBestScore: 'Nouveau meilleur score.',
        feedbackRelationSameTemplate: '{question}',
        feedbackRelationDifferentTemplate: '{question}'
      }
    },

    micropics: {
      runContinues: 'Bien joué. Continuez.',
      nearMiss: 'Tout près. Celle-là vous attendait.',
      repeatMistake: 'Celle-ci vous piège encore. Ralentissez et relisez.',
      streakStart: "3 d'affilée. Bon départ.",
      streakBuilding: "6 d'affilée. Vous les connaissez.",
      streakStrong: "10 d'affilée. Vous les connaissez.",
      streakElite: "15 d'affilée. Belle série.",
      streakLegendary: "20 d'affilée. Des bases solides.",
      streakAgainTemplate: "{streak} d'affilée encore.",
      recovery: "Voilà, c'est ça.",
      runEndedAllChancesUsed: ''
    },

    end: {
      title: '',

      poolCompleteTitle: 'Toutes les questions vues.',
      poolCompleteLine1:
        'Vous avez parcouru tout le quiz. Maintenant, rejouez, corrigez les erreurs et consolidez les règles.',
      poolCompleteLine2:
        'Revenez plus tard pour voir ce qui reste vraiment acquis.',
      directToConsolidationLine:
        "Vous avez terminé tout l'ensemble sans erreur active : vous passez directement en phase 3.",
      poolCompleteScoreLine: 'Cette partie : {score} {fpShort}',
      poolCompleteCtaPrimary: 'Rejouer dans un nouvel ordre',
      poolCompleteCtaPractice: 'Corriger vos erreurs',

      freeLimitReachedTitle: 'Belle partie.',
      freeLimitReachedBody:
        "Vous avez utilisé vos {limit} parties gratuites.\n\nL'accès complet débloque des parties illimitées, les 218 questions du jeu sur les règles du pickleball, les explications après chaque réponse, le Mode Erreurs illimité et le retour quotidien du défi du jour.",
      freeLimitReachedCta: 'Continuer à jouer',
      freeLimitReachedClose: 'Plus tard',

      endLine: '',
      endStatsLine: '',

      identityByVerdict: {
        none: 'Quelques questions vous échappent encore.',
        start: 'Vous prenez vos repères.',
        building: 'Vous commencez à comprendre ces règles.',
        strong: 'Vous connaissez maintenant davantage de règles.',
        elite: 'Vous connaissez bien ces règles.',
        legendary: 'Vous connaissez vraiment ces règles.'
      },
      identityZero: 'Ces règles demandent un autre passage.',

      ctaByVerdict: {
        none: 'Rejouer',
        start: 'Rejouer : visez 6+',
        building: 'Rejouer : visez 10+',
        strong: 'Rejouer : visez plus haut',
        elite: 'Rejouer : consolidez les questions restantes',
        legendary: 'Rejouer'
      },

      strongestTagLine: 'Votre meilleure catégorie : {tag}.',
      weakestTagLine: 'Catégorie à retravailler : {tag}.',

      endTagHighlights: {
        '2027 Changes':
          'Les changements de règles de 2027 ont été votre catégorie la plus difficile sur cette partie.',
        '2026 Changes':
          'Les changements de règles de 2026 ont été votre catégorie la plus difficile sur cette partie.'
      },

      scoreLine: 'Score : {score} {fpLong}',
      personalBestLine: 'Meilleur score : {best} {fpLong}',
      nearBestLine: '{delta} {fpLong} du meilleur score.',
      streakLine: '',
      scoreTierLine: '',
      scoreTierNextLine: '',
      dailyChallengeCleared: 'Défi du jour réussi.',
      dailyChallengeClearedFreeRun:
        'Défi du jour réussi. Le jeton Mode Rapide se gagne sur votre dernière partie gratuite.',
      dailyChallengeTicketWon: 'Défi du jour réussi. +1 jeton Mode Rapide.',
      dailyChallengeTicketCapped:
        'Défi du jour réussi. Les jetons sont plafonnés à {cap}. Dépensez-en un pour en regagner.',
      dailyChallengeMiss: 'Pas encore. Retentez ou revenez demain pour un nouveau défi.',
      dailyChallengeMissLastFree:
        'Pas cette fois. Défi du jour manqué.',
      dailyChallengeCtaRetry: 'Retenter le défi du jour',
      dailyChallengeToast: 'Défi du jour réussi. +1 jeton Mode Rapide.',
      modeMissingFallback: 'Le récapitulatif de votre partie reste disponible.',
      beatBestLine:
        'Prochain objectif : dépasser votre meilleur score avec {target}+.',
      beatBestFirstLine: '',
      freeRunLeft:
        'Il vous reste {remaining} partie{pluralS} gratuite{pluralS}.',

      mistakesTitle: 'Questions à revoir',
      mistakesNone: 'Aucune erreur.',
      mistakesToggle: '{count} erreurs',

      newBest: 'NOUVEAU MEILLEUR SCORE',
      labelByVerdict: {
        none: 'PREMIERS ÉCHANGES',
        start: 'PREMIER PASSAGE',
        building: 'EN PROGRÈS',
        strong: 'BONNE PARTIE',
        elite: 'BASES ACQUISES',
        legendary: 'TRÈS SOLIDE'
      },
      houseAdSummaryLabel: 'Enchaînez avec une autre partie',
      playAgain: 'Rejouer',
      nextChallengeCta: 'Défi suivant',
      secondFreeGameCta: 'Jouer ma 2ᵉ partie gratuite',
      correctAnswersLine: '{correct}/{total} bonnes réponses',
      tierPerfect: 'Partie parfaite !',
      tierGood: 'Beau jeu !',
      tierKeep: 'On continue !',
      tierRecord: 'Nouveau record !',
      tierPracticeAll: 'Toutes corrigées !',
      bonusChip: '+{bonus} bonus de série',
      shareChallenge: 'Défier un ami',
      shareDailyResult: 'Partager mon résultat du jour',
      nextGameTicketLine: 'Marquez {target} points pour gagner un jeton Mode Rapide.',

      practiceCta: 'Revoir mes erreurs',
      practiceCtaTemplate: 'Revoir vos {count} question{pluralS} ratée{pluralS}',
      focusedRunPracticeLine:
        'Vous avez fait {count} erreur{pluralS} dans ce défi. Révisez avant la prochaine partie. Prochain objectif : {target}+.',
      focusedRunPaywallLine:
        'Vous avez fait {count} erreur{pluralS} dans ce défi. Le plein accès débloque l’entraînement et les défis illimités. Prochain objectif : {target}+.',
      mistakePracticePromptTitle:
        'Vous avez raté {count} question{pluralS}.',
      mistakePracticePromptBody:
        'Le Mode Erreurs les transforme en courte révision avant de rejouer.',
      mistakePracticePromptCta: 'Revoir mes erreurs',
      mistakePracticePromptUnlockCta: 'Débloquer le Mode Erreurs',

      bonusCtaPrimary: 'Jouer en Mode Rapide (1 jeton)',

      practiceCtaCountPremium: 'Revoir mes erreurs',
      shareTitle: 'Partager le jeu',
      shareCardCta: 'Partager ma carte de score',
      shareCardShort: 'Carte de score'
    },

    paywall: {
      headline: 'Continuez à jouer. Jouez en confiance.',
      headlineLastFree: 'Vos parties gratuites sont terminées. Continuez avec le jeu complet.',
      pathHeadline: 'Allez au bout des 3 niveaux.',
      pathLine:
        'La première leçon de chaque niveau est offerte. L’accès complet ouvre toutes les leçons, les examens et le certificat.',
      mistakeHeadlineTemplate:
        'Revoyez les {mistakes} question{pluralS} ratée{pluralS}.',

      progressLine1:
        'Vous avez vu {seen} {questionWord}. Il en reste {remaining} dans le quiz complet.',
      mistakeLineTemplate:
        'Vous avez raté {mistakes} question{pluralS}. Le Mode Erreurs les transforme en révision ciblée.',
      progressLine2: '',

      payOnceLine: "Payez une fois. Pas d'abonnement.",

      valueTitle: '',
      trustTitle: '',
      compactTitle: 'Ce qui se débloque',
      compactBullets: [
        '**Les 3 niveaux en entier, examens et certificat compris**',
        '**Les 218 questions et le Mode Erreurs**',
        '**Parties illimitées**'
      ],

      lockedPreviewTitle: '',
      lockedPreviewItems: [],

      valueBullets: [],

      bridgeTitle: 'Continuez à jouer. Prenez confiance.',
      bridgeBody:
        'Débloquez des parties illimitées, les 218 questions, les explications après chaque réponse et le Mode Erreurs pour continuer à progresser.',
      bridgeBodyLastFreeMiss:
        'Vous avez vu comment fonctionne le jeu. Débloquez le plein accès pour continuer, revoir vos erreurs et revenir pour le défi du jour.',

      trustLine: '',
      trustBullets: [],
      reassuranceTitle: '',
      reassuranceItems: [],

      socialProofTitle: 'Ce que vous allez découvrir',
      socialProofItems: [
        'Repérez les pièges à partir de vraies situations de jeu.',
        'Obtenez une explication claire après chaque réponse.',
        'Revoyez les erreurs les plus utiles pour votre jeu.'
      ],

      savingsLineTemplate: 'Économisez {saveAmount} avec le prix de lancement.',
      checkoutNote:
        'Paiement traité en toute sécurité par Stripe. En général, cela prend environ 30 secondes.',
      checkoutRedirecting: 'Redirection vers le paiement sécurisé...',
      notReadyLine: "Pas aujourd'hui ?",
      notReadyCta: 'Recevoir les nouveautés',

      ctaEarly: "Débloquer l'accès complet pour 4,99 $ US",
      ctaStandard: "Débloquer l'accès complet pour 6,99 $ US",
      cta: "Obtenir l'accès complet",

      alreadyHaveCode:
        'Vous avez déjà un code de déverrouillage ? Utilisez-le ici.',
      deviceNote:
        'Sans compte. Gardez votre code pour réactiver le jeu sur un autre appareil.',

      earlyBadgeLabel: 'Prix de lancement',
      earlyLabel: 'Prix de lancement',
      standardLabel: 'Prix standard',
      timerLabel: 'Le prix augmente dans :',

      postEarlyLine1: 'Le prix de lancement est terminé.',
      postEarlyLine2:
        '{standardPrice}. Payez une fois. Gardez votre code comme sauvegarde.'
    },

    howto: {
      title: 'Comment jouer',
      howToPlayLine1:
        'Vous voyez une affirmation sur les règles du pickle.',
      howToPlayLine2: 'Décidez si elle est vraie ou fausse.',
      howToPlayLine3: 'Choisissez Vrai ou Faux.',
      audioTitle: 'Audio des questions',
      autoReadLabel: 'Lire automatiquement les questions',
      autoReadHelp:
        'Lit automatiquement chaque nouvelle question à voix haute. Vous pouvez toujours la relire ou arrêter la lecture pendant la partie.',
      autoReadOn: 'Activé',
      autoReadOff: 'Désactivé',

      modesTitle: 'Modes de jeu',
      modesBullets: [
        'Partie classique : découvrez toutes les questions et apprenez les règles.',
        "Mode Rapide : plus rapide et plus exigeant. N'utilise que les questions déjà vues.",
        "Mode Erreurs : rejouez ce que vous avez raté (jusqu'à 10 questions)."
      ],

      ruleTitle: 'Règle de base',
      ruleSentence:
        'Chaque bonne réponse ajoute 1 point. Une mauvaise réponse ajoute 1 erreur. Après {maxChances} erreurs, la partie est terminée.',
      premiumTitle: 'Accès complet',
      alreadyPremium: "L'accès complet est déjà activé sur cet appareil.",
      activateTitle: 'Utiliser un code de déverrouillage',
      activateLine1:
        'Vous avez déjà un code de déverrouillage ? Utilisez-le ici.',
      activateLine2:
        'Pas besoin de compte. Gardez votre code comme sauvegarde.',
      activationCodeLabel: 'Code de déverrouillage',
      activationCodePlaceholder: 'PRQ-0000-0000',
      enterCode: 'Entrez un code.',
      codeRejected: 'Code refusé.',
      codeChecking: 'Vérification du code...',
      activateCta: 'Activer',
      codeInvalid: 'Format de code invalide.',
      codeUsed: 'Cet appareil a déjà utilisé un code.',
      codeOk: 'Accès complet activé sur cet appareil.',

      autoActivateTitle: 'Code de déverrouillage prêt',
      autoActivateLine1:
        'Votre code de déverrouillage est déjà enregistré ici.',
      autoActivateLine2:
        "Activer l'accès complet sur cet appareil maintenant ?",
      autoActivateCta: 'Débloquer maintenant',
      autoActivateLater: 'Plus tard'
    },

    postCompletion: {
      title: 'Vous avez tout vu.',
      body: 'Continuez à progresser. Travaillez vos erreurs, explorez le Mode Rapide ou rejouez des parties complètes.',

      masteredTitle:
        'Bravo ! Vous avez répondu correctement à toutes les questions.',
      masteredLine1:
        'Zéro erreur restante. Chaque question répondue correctement.',
      masteredLine2:
        'Maintenant, mettez votre connaissance des règles sous pression. Puis revenez dans quelques semaines voir si ça tient encore.',
      masteredCtaBonus: 'Vous tester en Mode Rapide',
      masteredCtaReplay: 'Rejouer dans un nouvel ordre',

      waitlistTitle: 'Recevoir les nouveautés',
      waitlistBody1:
        'Recevez un message quand de nouvelles questions ou fonctionnalités sont ajoutées.',
      waitlistBody2:
        'Pas de spam. Pas de compte. Désinscription à tout moment.',
      waitlistCta: 'Être prévenu',
      waitlistDisclaimer:
        'Adresse e-mail uniquement. Désinscription à tout moment.',
      houseAdCta: 'Explorer Bonjour Pickleball'
    },

    houseAd: {
      eyebrow: 'Après {poolSize} questions',
      title: 'Vous connaissez les règles. Prochaine étape : la France.',
      bodyLine1:
        'Carole, la créatrice de Quiz Pickleball, partage son temps entre les États-Unis et la France.',
      bodyLine2:
        'Rejoignez la liste Bonjour Pickleball pour de futurs voyages, stages et expériences en petit groupe en France.',
      ctaPrimary: 'Voir les voyages en France',
      ctaRemindLater: 'Me le rappeler plus tard',

      landingTitle: 'Vous connaissez les règles. Prochaine étape : la France.',
      landingBodyLine1:
        'Carole, la créatrice de Quiz Pickleball, partage son temps entre les États-Unis et la France.',
      landingBodyLine2:
        'Rejoignez la liste Bonjour Pickleball pour de futurs voyages, stages et expériences en petit groupe en France.',
      landingCtaPrimary: 'Voir les voyages en France',
      landingCtaRemindLater: 'Me le rappeler plus tard'
    },

    waitlist: {
      ctaLabel: 'Recevoir les futurs produits ou fonctionnalités.',
      disclaimer: 'Pas de spam. Pas de compte. Désinscription à tout moment.',
      title: 'Recevoir les futurs produits ou fonctionnalités.',
      bodyLine1: 'Pas de spam. Pas de compte. Désinscription à tout moment.',
      bodyLine2: 'Facultatif : ajoutez une idée.',
      inputPlaceholder: 'Facultatif : partagez une idée.',
      cta: "Préparer l'e-mail",

      emailSubjectSuffix: "Liste d'attente",
      emailBodyTemplate: `Bonjour !

J'aimerais rejoindre la liste d'attente de Quiz Pickleball.

Idée optionnelle :
{idea}

Merci !`
    },

    share: {
      ctaLabel: 'Copier le message',
      nativeLabel: 'Partager le défi',
      emailLabel: "Préparer l'e-mail",
      instagramLabel: 'Préparer un post Instagram',
      emailSubject: 'Essaie Quiz Pickleball',
      previewLabel: 'Aperçu du message',
      toastCopied: 'Copié.',
      toastShared: 'Partagé.',
      template: `Je viens de découvrir Quiz Pickleball.
Essayez celle-ci :
{funFact}

{scoreChallenge}
{url}`,
      scoreChallengeWithBest: 'J’ai fait {score}. Tu fais mieux ?',
      scoreChallengeWithoutBest: 'Tu veux essayer ?',

      // Daily challenge result: no question or answer in it, so it can go in a club group.
      dailyTemplate: `Défi du jour Quiz Pickleball, {date}
{result}
Bonnes réponses : {correct}/{total}

Mêmes questions pour toi :
{url}`,
      dailyCleared: 'Défi réussi : {points} (objectif {target}).',
      dailyPointOne: '{score} point',
      dailyPointMany: '{score} points',
      dailyMissed: '{points}, objectif {target}. Tu fais mieux ?',

      teaserTrap: "Ça paraît évident... jusqu'à ce que non.",
      teaserTrue: 'Parfois la réponse évidente est la bonne.',
      funFactTemplatesTrap: [`"{question}" Vrai ou faux ?`],
      funFactTemplatesTrue: [`"{question}" Vrai ou faux ?`]
    },

    rulesLinks: {
      endLabel: 'Guide des règles',
      explainLabel: 'Comprendre la règle en détail',
      footerLabel: 'Guide des règles'
    },

    newsletter: {
      link: 'Recevoir de nouvelles questions pièges par e-mail',
      endLink: 'Questions pièges par e-mail',
      landingLine: 'De temps en temps, une nouvelle question piège. Gratuit, désinscription en un clic.',
      landingCta: 'Recevoir les nouvelles questions',
      title: 'De nouvelles questions pièges par e-mail',
      intro: 'Recevez de nouvelles questions sur les règles et les nouveautés du jeu par e-mail, avec la réponse et la référence du règlement.',
      emailLabel: 'E-mail',
      firstNameLabel: 'Prénom (facultatif)',
      consent:
        'Vous recevrez d’abord un e-mail de confirmation. En vous inscrivant, vous acceptez de recevoir des e-mails de Bonjour Pickleball. Vous pouvez vous désinscrire en un clic depuis n’importe quel e-mail.',
      privacyLink: 'Politique de confidentialité',
      cta: 'S’inscrire',
      thanks: 'Presque terminé : consultez votre boîte mail et confirmez votre adresse.',
      errorEmail: 'Veuillez saisir une adresse e-mail valide.',
      errorNetwork: 'Une erreur est survenue. Réessayez dans un instant.'
    },

    installPrompt: {
      title: 'Installer Quiz Pickleball',
      body: "Ajoutez-la à votre écran d'accueil et ouvrez-la comme une application.\nPas d'App Store. Pas de compte. Un geste pour jouer.",
      bodyIOS:
        'Sur iPhone, appuyez sur Partager, puis Sur l’écran d’accueil.',
      ctaPrimary: "Installer l'application",
      ctaPrimaryIOS: 'Voir les étapes iPhone',
      ctaSecondary: 'Plus tard'
    },

    statsSharing: {
      sectionTitle: 'Retour anonyme (optionnel)',
      buttonLabel: 'Partager des statistiques de jeu anonymes',

      promptTitle: 'Aidez à améliorer les questions',
      promptBodyTemplate:
        "Vous avez maintenant vu {thresholdPct}% de l'ensemble des questions. Partagez des statistiques de jeu anonymes pour aider à améliorer la difficulté, les formulations et l'ordre des questions. Vous pouvez tout relire avant d'envoyer.",
      promptBodyLastFree:
        "C'était votre dernière partie gratuite. Partagez des statistiques de jeu anonymes pour aider à améliorer la difficulté, les formulations et l'ordre des questions. Vous pouvez tout relire avant d'envoyer.",
      promptBodyPowerUser:
        "Vous avez assez joué pour que vos statistiques soient utiles. Partagez des statistiques de jeu anonymes pour aider à améliorer la difficulté, les formulations et l'ordre des questions. Vous pouvez tout relire avant d'envoyer.",
      promptCtaPrimary: "Voir avant d'envoyer",
      promptCtaSecondary: 'Plus tard',

      modalTitle: 'Vérifier les statistiques anonymes',
      modalDescription:
        "Cet e-mail contient votre résumé de jeu, les questions que vous ratez le plus, et des totaux d'usage anonymes.\nAucune donnée personnelle n'est incluse.\nVous pouvez vérifier exactement ce qui sera envoyé ci-dessous.",
      previewLabel: 'Ce qui sera envoyé :',
      ctaSend: "Préparer l'e-mail",
      ctaCancel: 'Annuler',
      ctaLater: 'Plus tard',
      ctaCopy: 'Copier les statistiques',
      noStatsToast: 'Pas encore de statistiques à partager.',
      successToast:
        "Brouillon d'e-mail ouvert. Envoyez-le si vous voulez partager vos statistiques.",
      copyToast: 'Statistiques copiées dans le presse-papier.',
      mailtoFallbackToast:
        "Statistiques copiées dans le presse-papier. Collez-les dans le brouillon d'e-mail."
    },

    support: {
      label: 'Contact',
      modalTitle: 'Écrivez-nous',
      modalBodyLine1: "L'e-mail est le moyen le plus rapide de nous joindre.",
      modalBodyLine2: "Choisissez une raison ci-dessous ou copiez l'adresse.",
      emailSubjectSuffix: 'Retour',
      ctaCopy: "Copier l'e-mail",
      ctaOpen: "Ouvrir l'application e-mail",
      emailUnavailableToast: "L'e-mail n'est pas disponible pour le moment.",
      ctaBug: 'Signaler un problème',
      ctaQuestion: 'Question',
      ctaIdea: 'Idée',
      bugSubjectSuffix: 'Signalement de problème',
      questionSubjectSuffix: 'Question',
      ideaSubjectSuffix: 'Idée',

      emailBodyTemplate: `Bonjour !

Je vous écris au sujet de Quiz Pickleball.

Message :




Merci !`,
      bugBodyTemplate: `Bonjour !

Je vous écris au sujet de Quiz Pickleball.

Signalement de problème :

Ce qui s'est passé :

Ce à quoi je m'attendais :

Appareil / navigateur :


Merci !`,
      questionBodyTemplate: `Bonjour !

Je vous écris au sujet de Quiz Pickleball.

Question :



Merci !`,
      ideaBodyTemplate: `Bonjour !

Je vous écris au sujet de Quiz Pickleball.

Idée :



Merci !`
    },

    // Parcours d'apprentissage (3 niveaux). Leçons, examens et test de placement.
    path: {
      title: 'Apprendre les règles en 3 niveaux',
      intro:
        'Des leçons courtes, avec la règle expliquée après chaque réponse. Réussissez l’examen d’un niveau pour ouvrir le suivant.',
      duel: 'Défi entre amis',
      backResult: 'Retour au résultat',
      pushSettings: 'Notifications de défis',
      pushBefore: 'Sur iPhone, ouvrez le jeu depuis son icône d’écran d’accueil avant de lancer un défi pour recevoir les alertes.',
      pushUpdate: 'Appliquez la mise à jour du jeu, puis réessayez.',
      guideTitle: "Un ami a joué ? Recevez son score.",
      guideIntro: "Pour recevoir les résultats même quand le jeu est fermé, ajoutez le jeu à l’écran d’accueil avant de lancer votre défi.",
      guideOpen: "Voir le guide illustré",
      guideMenu: {
        hint: "Les zones en bleu montrent où toucher dans Safari. Les menus varient selon iOS.",
        share: "Partager", copy: "Copier", home: "Sur l’écran d’accueil",
        cancel: "Annuler", add: "Ajouter", web: "Ouvrir comme app web", name: "Quiz Pickleball",
        missing: "Cette option manque ?",
        edit: "En bas de la liste, touchez « Modifier les actions », puis le signe plus à côté de « Sur l’écran d’accueil »."
      },
      guideSteps: [
        ["Ouvrez le jeu dans Safari", "Touchez les trois points, puis « Partager ». Si vous voyez déjà le carré avec la flèche, touchez-le directement."],
        ["Ajoutez le jeu à l’accueil", "Faites défiler le menu de partage et touchez « Sur l’écran d’accueil »."],
        ["Confirmez avec « Ajouter »", "Activez « Ouvrir comme app web » si ce réglage apparaît, puis touchez « Ajouter » en haut à droite."],
        ["Ouvrez le jeu depuis son icône", "Dans « Mes défis », activez et testez les notifications. Lancez vos défis depuis cette icône pour conserver le même historique."]
      ],
      guideNote: "iOS ou iPadOS 16.4 minimum. Gratuit, sans compte et sans publicité.",
      guideSkip: "Continuer sans notifications",
      guidePlay: "Commencer le défi",
      guideAndroidBlocked: "Notifications bloquées. Autorisez-les dans les réglages du site et de Chrome sur Android. Vous pouvez jouer sans installer le jeu.",
      guideAndroid: "Sur Android, autorisez les notifications dans Chrome pour recevoir les scores même quand le jeu est fermé. L’installation du jeu est facultative.",
      guideReminder: "Activez les alertes de défis, touchez « Tester les notifications », puis verrouillez l’écran.",
      guideSetup: "Configurer les notifications",
      pushTest: "Tester les notifications",
      pushTestCancel: "Annuler le test",
      pushTestReady: "Fermez le jeu ou verrouillez l’écran dans les 2 minutes. Une notification de test arrivera environ 30 secondes après.",
      pushTestExpired: "Le test a expiré. Relancez-le quand vous voulez.",
      pushTestSent: "Test programmé pour 30 secondes après avoir quitté le jeu.",
      pushTestPending: "Un test est déjà en cours.",
      pushTitle: "Résultats de mes défis",
      pushExplain: "Recevez le pseudo et le score de chaque ami sur ce téléphone, même quand le jeu est fermé. Une alerte par ami et par défi, sans publicité.",
      pushInstall: "Sur iPhone ou iPad, ouvrez le jeu dans Safari. Touchez Partager, puis Sur l’écran d’accueil et Ajouter. Ouvrez ensuite le jeu depuis son icône et activez les notifications dans Mes défis. Lancez vos défis depuis cette icône, car Safari peut avoir un historique séparé. iOS ou iPadOS 16.4 minimum.",
      pushMissing: "Ce navigateur ne permet pas les notifications. Vos résultats restent disponibles ici.",
      pushBlocked: "Notifications bloquées. Pour les autoriser, ouvrez les réglages de notification du site ou de l’application.",
      pushOn: "Alertes activées sur cet appareil pour les défis que vous partagez ici.",
      pushEnable: "Activer les notifications",
      pushDisable: "Désactiver les notifications",
      pushLater: "Plus tard",
      pushBusy: "Un instant…",
      pushNotGranted: "Notifications non activées.",
      pushSuccess: "Vous recevrez les prochains résultats.",
      pushOff: "Notifications désactivées.",
      pushPending: "Alertes coupées ici. Désinscription en attente de connexion.",
      pushError: "Impossible de terminer. Vérifiez votre connexion et réessayez.",
      friendHistory: "Mes défis",
      friendAlias: "Pseudo facultatif",
      friendNotice: "À la fin, votre pseudo et votre premier score seront visibles par la personne qui vous a invité.",
      friendSharing: "Si vous partagez ce défi, vos amis verront votre pseudo et votre score.",
      friendUpdates: "Mes défis · Nouveaux résultats ({n})",
      friendSent: "Premier score transmis à votre ami · {score}/5",
      friendReady: "Suivi activé dans Mes défis.",
      friendSelf: "Vous avez ouvert votre propre lien. Aucun résultat ajouté.",
      friendPending: "Synchronisation en attente. Réessayez en ligne.",
      friendUnavailable: "Suivi indisponible pour ce défi.",
      friendHelp: "Historique de ce navigateur sur 90 jours. Partagez le même lien avec plusieurs amis. Pour une revanche, jouez une nouvelle série et envoyez le nouveau lien.",
      friendWaiting: "En attente d’une réponse",
      friendRefresh: "Actualiser",
      friendRematch: "Prendre ma revanche",
      friendWin: "Victoires",
      friendLoss: "Défaites",
      friendTie: "Égalités",
      friendVictory: "Victoire",
      friendDraw: "Égalité",
      friendDefeat: "Défaite",
      friendOutgoing: "Défi envoyé",
      friendIncoming: "Défi reçu",
      friendAnon: "Joueur anonyme",
      friendEmpty: "Aucun défi suivi. Jouez puis partagez votre premier lien.",
      friendSync: "Synchronisation…",
      friendUpdated: "Résultats actualisés",
      duelIntro: 'Partagez votre score. Vos amis joueront les 5 mêmes questions dans le même ordre.',
      duelTarget: 'Score à battre · {score}/5',
      duelAccept: 'Relever le défi',
      duelInvalid: 'Ce défi n’est plus disponible. Vous pouvez en créer un autre.',
      duelShare: 'Partager mon défi',
      duelCopy: 'Copier le lien',
      duelCopied: 'Lien copié !',
      duelManual: 'Copiez ce lien pour inviter vos amis.',
      duelMessage: 'J’ai fait {score}/5 au quiz de pickleball. À vous de jouer sur les mêmes questions !',
      duelNew: 'Nouveau défi',
      duelWon: 'Vous avez gagné !',
      duelTie: 'Égalité !',
      duelLost: 'Votre ami a gagné',
      duelScores: 'Vous {mine}/5 · Votre ami {other}/5',
      badges: 'Mes badges',
      badgesIntro: 'Réussissez 5 questions différentes par thème pour gagner un badge. Vos réponses passées sur cet appareil comptent aussi.',
      badgeEarned: 'Badge obtenu',
      badgeThemes: { '2026 Changes': 'Les changements de règles' },
      badgeNew: 'Nouveau badge',
      badgesView: 'Voir mes badges',
      duelStart: '5 questions à partager',
      duelScore: 'Votre score · {score}/5',
      duelHint: '5 questions du niveau Débutant, dans le même ordre. C’est gratuit.',
      newsTitle: 'Nouveautés 2027',
      newsLine: '{count} questions sur les règles qui changent.',
      newsPaidLine: 'Les {count} autres questions sont dans l’accès complet.',
      newsStart: 'Découvrir les nouveautés',
      newsContinue: 'Continuer les nouveautés',
      placementCta: 'Passer directement l’examen Débutant',
      breakdown: 'Bilan par thème',
      reviewCta: 'Rejouer mes erreurs',
      reviewTitleShort: 'Révision',
      perfectTopic: 'Sans faute',
      placement:
        'Vous connaissez déjà les bases ? Réussissez l’examen pour accéder au niveau Intermédiaire.',
      backHome: 'Accueil',
      backToLevels: 'Retour aux niveaux',
      passedBadge: 'Réussi',
      lessonsLabel: 'Leçons',
      lessonSizeTemplate: '{count} questions',
      lessonDoneTemplate: '{correct}/{total}',
      lessonRedoTemplate: 'À refaire · {correct}/{total}',
      lessonPaidLabel: 'Accès complet',
      progressTemplate: 'Leçons réussies : {done} sur {total}',
      nextBadge: 'À suivre',
      resumeTemplate: 'Reprendre · {n}/{total}',
      starsLabelTemplate: 'Étoiles : {stars} sur 3',
      examTitle: 'Examen du niveau',
      examLineTemplate:
        '{size} questions, réussi avec {needed} bonnes réponses. Sans chrono, sans vies.',
      examBestTemplate: 'Meilleur score : {correct}/{total}',
      examCta: 'Passer l’examen',
      lockedTemplate: 'Réussissez l’examen {level} pour ouvrir ce niveau.',
      fullAccessLine:
        'La première leçon est offerte. Les autres leçons et l’examen du niveau sont inclus dans l’accès complet.',
      fullAccessCta: 'Voir l’accès complet',
      levels: {
        beginner: {
          name: 'Débutant',
          line: 'Le score, le service, les fautes et les annonces de ligne.'
        },
        intermediate: {
          name: 'Intermédiaire',
          line: 'Le score et le service en détail, puis le terrain, l’échange, le filet et la conduite.'
        },
        advanced: {
          name: 'Avancé',
          line: 'Les détails de tournoi et les changements de règles de 2026 et 2027.'
        }
      },
      themes: {
        'Score & Readiness': 'Annoncer le score et se préparer',
        'Serving Rules': 'Les règles du service',
        'Faults & Dead Ball': 'Les fautes et balles mortes',
        'Line Calls': 'Les annonces de ligne',
        'Court & Equipment': 'Le terrain et l’équipement',
        'Rally Situations': 'Les situations d’échange',
        'The Net': 'Le jeu au filet',
        'Non-Volley Zone': 'La zone de non-volée',
        'Player Conduct & Apparel': 'La conduite et la tenue',
        '2027 Changes': 'Les changements de 2027',
        '2026 Changes': 'Les changements de 2026',
        Mixed: 'Révision variée'
      },
      partTemplate: '{theme} ({part}/{parts})',
      lessonContextTemplate: '{level} · {lesson}',
      examContextTemplate: '{level} · Examen du niveau',
      counterTemplate: 'Question {n} sur {total}',
      trueLabel: 'Vrai',
      falseLabel: 'Faux',
      correctTitle: 'Bonne réponse',
      wrongTitle: 'Pas tout à fait',
      answerTemplate: 'La bonne réponse est {answer}.',
      ruleLabel: 'Règle',
      next: 'Suivant',
      seeResult: 'Voir mon résultat',
      leaveConfirm: "Quitter l'examen maintenant ? Il ne comptera pas.",
      lessonPerfectTitle: 'Leçon parfaite',
      lessonPassTitle: 'Leçon réussie',
      lessonRedoTitle: 'Presque',
      lessonDoneLineTemplate: 'Vous avez {correct} bonnes réponses sur {total}.',
      lessonRedoLineTemplate:
        'Vous avez {correct} bonnes réponses sur {total}. Refaites-la et visez {needed} pour la réussir.',
      nextLessonCta: 'Leçon suivante',
      lessonDuelCta: 'Défi entre amis (5 questions)',
      retryLessonCta: 'Refaire cette leçon',
      examPassTitleTemplate: 'Niveau {level} réussi',
      examPassLineTemplate: '{correct}/{total} bonnes réponses. Le niveau {next} est ouvert.',
      examPassTryLineTemplate:
        '{correct}/{total} bonnes réponses. Le niveau {next} est ouvert, et sa première leçon est offerte.',
      startLevelCtaTemplate: 'Commencer le niveau {level}',
      examPassLastLineTemplate:
        '{correct}/{total} bonnes réponses. Vous avez terminé les trois niveaux.',
      examFailTitle: 'Pas encore',
      examFailLineTemplate:
        '{correct}/{total} bonnes réponses. Il en faut {needed} pour réussir.',
      retakeExamCta: 'Repasser l’examen',
      reviewTitle: 'Vos erreurs',
      reviewToggleTemplate: 'Voir mes {count} erreurs',
      reviewToggleOne: 'Voir mon erreur',
      reviewNone: 'Aucune erreur. Bravo.',
      yourAnswerTemplate: 'Votre réponse : {answer}',
      certificateCta: 'Voir mon certificat',
      certificateReadyLine: 'Les 3 niveaux sont réussis. Votre certificat est prêt.',
      certificateNameLabel: 'Votre nom sur le certificat',
      certificateNamePlaceholder: 'Prénom Nom',
      certificateNameNote: 'Il reste sur cet appareil.',
      certificateKicker: 'Certificat',
      certificateHeading: 'Règles du pickleball',
      certificateLevelsLine: 'a réussi les 3 niveaux : Débutant, Intermédiaire et Avancé.',
      certificateScoreTemplate: 'Examen Avancé : {correct}/{total}',
      certificateDateTemplate: 'Le {date}',
      certificateBy: 'Défi des règles du pickleball',
      certificateDisclaimer: 'Certificat de jeu, sans valeur officielle.',
      certificateShareCta: 'Partager',
      certificatePrintCta: 'Imprimer ou PDF',
      certificateShareTemplate:
        'J’ai réussi les 3 niveaux du Défi des règles du pickleball ({correct}/{total} à l’examen Avancé). À vous : {url}',
      certificateCopied: 'Texte copié, prêt à coller.',
      certificateShareFailed: 'Le partage ne marche pas sur cet appareil.'
    },

    notFound: {
      title: 'Hors limites.',
      line1: 'Cette page a atterri en dehors du terrain.',
      line2: 'Bonne nouvelle : Quiz Pickleball est toujours prêt à jouer.',
      cta: 'Retour au jeu'
    }
  };
})();
