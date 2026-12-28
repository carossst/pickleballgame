// wording-en.js — English wording bank
// Loaded BEFORE i18n.js. Registers itself into window.WT_WORDING_ALL.en.
// To add a new locale: copy this file to wording-<loc>.js, translate strings,
// register under WT_WORDING_ALL[<loc>], and add <loc> to WT_CONFIG.i18n.supportedLocales.
(() => {
  'use strict';
  window.WT_WORDING_ALL = window.WT_WORDING_ALL || {};
  window.WT_WORDING_ALL.en = {
    brand: {
      appName: 'Pickleball Rules Quiz',
      creatorLine: 'An indie game by Carole',
      creatorLineHtml:
        'An indie game by <a href="./press.html">Carole</a><br><a href="https://www.bonjourpickleball.fr/pickleball-france-trip/" target="_blank" rel="noopener">Bonjour Pickleball</a>'
    },

    // Cross-cutting strings used by all pages (skip link, page-level meta, etc.)
    common: {
      skipToMain: 'Skip to main content',
      home: 'Home',
      homeAria: 'Pickleball Rules Quiz home',
      homeHref: './',
      gameContentAria: 'Pickleball Rules Quiz game content',
      contactUs: 'Contact us',
      copyrightLine: '© 2027 Bonjour Pickleball',
      tagLabels: {
        '2027 Changes': '2027 rule changes',
        '2026 Changes': '2026 rule changes',
        'The Net': 'net play',
        'Score & Readiness': 'score calls and getting ready',
        'Serving Rules': 'serving rules',
        'Line Calls': 'line calls',
        'Faults & Dead Ball': 'faults and dead balls',
        'Non-Volley Zone': 'the kitchen',
        'Player Conduct & Apparel': 'player conduct',
        'Rally Situations': 'rally situations',
        'Court & Equipment': 'court and equipment'
      }
    },

    // Page-level meta (title + description) for static pages.
    // Hydrated via <title data-wt-wording="..."> and <meta data-wt-meta-description="...">.
    meta: {
      indexTitle: 'Pickleball Rules Quiz (2027): Free True or False Rules Test',
      indexDescription:
        'Pickleball rules quiz: 218 true-or-false questions from the 2027 USA Pickleball rulebook. Kitchen, serving, scoring, line calls. Free to try, no signup.',
      successTitle: 'Full Access Ready - Pickleball Rules Quiz',
      successDescription:
        'Payment successful. Your Pickleball Rules Quiz device unlock code is ready.',
      pressTitle: 'Press - Pickleball Rules Quiz',
      pressDescription: 'Press information for Pickleball Rules Quiz.',
      privacyTitle: 'Privacy Policy - Pickleball Rules Quiz',
      privacyDescription: 'Privacy Policy for Pickleball Rules Quiz.',
      termsTitle: 'Terms of Service - Pickleball Rules Quiz',
      termsDescription: 'Terms of Service for Pickleball Rules Quiz.',
      notFoundTitle: 'Page not found - Pickleball Rules Quiz',
      notFoundDescription: 'Page not found. Return to Pickleball Rules Quiz.'
    },

    // Locale toggle UI labels (aria only — pill text "EN"/"FR" is hardcoded in i18n-toggle.js)
    i18nToggle: {
      switchToTemplate: 'Switch to {locale}',
      selectorLabel: 'Language selector',
      languageNames: {
        en: 'English',
        fr: 'French'
      }
    },

    system: {
      close: 'Close',
      home: 'Home',
      versionPrefix: '',
      localeChangedTemplate: 'Language changed to {locale}',

      loadingTitle: 'Loading Pickleball Rules Quiz...',
      loadingIcon: '',
      loadingHint: 'Preparing your pickleball rules quiz',
      loadingSlowHint:
        'Still loading... Check your connection if this takes too long.',
      loadingSlowHints: [
        'Arguing politely about the kitchen...',
        'Reviewing highly suspicious line calls...',
        'Preparing an unnecessary Erne...'
      ],
      updateAvailable: 'New version available.',
      updateNow: 'Refresh app',
      updateLater: 'Later',

      offlinePayment: 'Payment requires an internet connection.',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      downloaded: 'Downloaded',
      more: 'How to play',
      open: 'Open',
      speakQuestion: 'Read question aloud',
      replayQuestion: 'Replay question',
      stopQuestion: 'Stop reading',
      speakQuestionAria: 'Read the current question aloud',
      replayQuestionAria: 'Replay the current question aloud',
      stopQuestionAria: 'Stop reading the current question aloud',
      notNow: 'Not now',
      continue: 'Next',
      readLonger: 'Keep reading',
      reviewLastFeedback: 'Review last answer',
      tapToContinue: '',

      playAria: 'Play a new game',
      shareAria: 'Share the game',
      resultGridAria: 'Result grid',
      scoreAria: 'Score',
      endActionsAria: 'End screen actions',
      shareCardAria: 'Share the game',
      premiumUnlockedToast: 'Full access unlocked',
      storageSaveFailedToast:
        'Saving is disabled in this browser mode. Your progress may be lost if you refresh.',
      confirmLeaveRun: 'Leave the current game? Your progress will be lost.',
      fatalReload: 'Reload',
      fatalLoadFailed: 'Unable to load the game. Please refresh the page.',
      fatalUnexpected: 'An unexpected issue occurred. Please refresh the page.',
      fatalJavascriptPrefix: 'JavaScript Error: {message}',
      fatalPromisePrefix: 'Promise Error: {message}',
      fatalConfigMissing:
        'Configuration error: application settings not loaded.',
      fatalWordingMissing: 'Configuration error: UI wording not loaded.',
      fatalStorageUnsupported:
        'Your browser does not support local storage. Please use a modern browser.',
      fatalAppContainerMissing: 'Critical error: app container not found.',
      fatalComponentsMissing:
        'Unable to load game components: {components}. Please refresh the page.',
      fatalIconsMissing:
        'Unable to load game components: WT_ICONS.renderIcon. Please refresh the page.',
      fatalContentUnavailable:
        'Content not available. Please check your connection and reload.',
      fatalDataLoadFailed:
        'Unable to load game data. Please check your connection and refresh.',
      momentumAria: 'Double points progress {filled}/{segments}',
      doublePoints: 'Double points active until your next mistake',
      momentumHint: '{n} right in a row = double points',
      comboSummary: '{correct} correct answers · {bonus} bonus points',
      comboRule: '4 correct answers in a row unlock double points until your next mistake.'
    },

    footer: {
      rulebookNote: 'Based on the 2027 USA Pickleball rulebook',
      copyNotice: 'Original content, please don’t copy it.',
      contact: 'Contact',
      privacy: 'Privacy',
      terms: 'Terms',
      press: 'Press',
      poster: 'Poster',
      instagramChallenge: 'Instagram challenge',

      // Locale-aware links (consumed via data-wt-href in markup if needed).
      links: {
        bonjourPickleball: {
          label: 'Bonjour Pickleball',
          href: 'https://www.bonjourpickleball.fr/pickleball-france-trip/'
        },
        poster: {
          href: './poster/'
        },
        instagramChallenge: {
          href: './share.html'
        }
      }
    },

    success: {
      title: 'Payment successful',
      subtitle:
        'Your device unlock code is ready. Use it in the game to enable full access here in a few seconds.',
      deviceBadge: 'ONE DEVICE',

      codeLabel: 'Your device unlock code',
      clearDataWarning:
        'This unlock is saved on this device. Keep the code if you may clear browser data or switch device later.',

      howToActivateTitle: 'How to activate',
      howToActivateStep1: 'Return to the game.',
      howToActivateStep2Prefix: 'Tap',
      howToPlayLabel: 'How to play',
      activateWithCodeLabel: 'Use a device unlock code',
      howToActivateStep3Prefix: 'Paste your code and tap',
      activateLabel: 'Activate',

      whatYouGetTitle: 'What full access includes',
      benefitFullAccessPrefix: 'Full access to all',
      benefitFullAccessStrongSuffix: ' questions',
      benefitFullAccessSuffix: ' in this game.',
      benefitUnlimited: 'Unlimited play on this device after activation.',

      ctaBackToGame: 'Open the game',
      ctaDownload: 'Download code (.txt)',
      shortcutHint: 'In the game: How to play -> Use a device unlock code.',

      thankYouLine:
        'Thank you for supporting Pickleball Rules Quiz. Your code is ready when you are.',
      supportLabel: 'Need help?',

      copyCta: 'Copy code',
      copyAgainCta: 'Copy code again',
      tipNoRecover:
        'Tip: keep this code somewhere safe as a backup for this device unlock.',
      txtTitle: 'Your Pickleball Rules Quiz device unlock code',
      txtSaveLine: 'Tip: keep this code somewhere safe if you want a backup.',
      txtNoRecoverLine:
        'You only need it again if you clear browser data or move to another device.',

      cheatSheetTitle: '',
      cheatSheetBody: ''
    },

    landing: {
      moreChoices: 'Friend challenge, levels and more',
      homeCheer: 'One more lesson done. Nice work.',
      homeTitle: 'Master the rules in 3 levels',
      homeLead: '5 to 10 questions per lesson. Each answer explained with the 2027 rules.',
      homeStartTemplate: 'Start the {level} level',
      homeContinueTemplate: 'Continue the {level} level',
      homeNextLessonTemplate: 'Next lesson: {lesson}',
      homeExamTemplate: 'Take the {level} exam',
      homePaidTemplate: 'Unlock the {level} level',
      homeDoneCta: 'Play a quick game',
      quickGameCta: 'Quick game',
      roadAria: 'Your 3 levels',
      roadPassedTemplate: 'Passed · {correct}/{total}',
      roadPassed: 'Passed',
      roadLessonsTemplate: '{done}/{total} lessons',
      roadFree: 'Free',
      roadFullAccess: 'Full access',
      roadLockedTemplate: 'After the {level} exam',
      roadFirstLessonFree: 'First lesson free',
      roadFirstLessonFreeLocked: '1 free lesson after the {level} exam',
      firstOffer: 'When you open the offer, ${early} for {minutes} min, then ${standard}.',
      progressLabel: 'Lessons passed',
      offerLine: 'All lessons, exams and your final certificate.',
      offerCta: 'See full access',
      offerCtaPriceTemplate: 'Unlock all 3 levels · ${amount}',
      pathCta: 'Learn the rules in 3 levels',
      pathContinueCta: 'Continue the path',
      dailyQuestionCta: 'Free question of the day',
      dailyQuestionReady: 'One question and its explanation. No game credit needed.',
      dailyQuestionDone: 'Come back tomorrow for a new question.',
      dailyQuestionCorrect: 'Correct!',
      dailyCardTitle: 'Question of the day',
      dailyCardBody: 'One question a day, the same for everyone. Free.',
      dailyCardStreakTemplate: '{n}-day streak. Answer today to keep it.',
      dailyCardDoneTemplate: 'Done for today. {n}-day streak. New question tomorrow.',
      dailyCardStreakBadge: '{n} d',
      dailyCardStreakAria: '{n}-day streak',
      dailyCardCta: 'Answer',
      dailyCardReviewCta: 'See the answer again',
      dailyCardForgiveNote: 'Missing one day a week keeps your streak.',
      dailyReminderCta: 'Daily reminder in my calendar',
      dailyReminderFile: 'reminder-en.ics',
      dailyQuestionIncorrect: 'One to remember next time.',
      title: 'Pickleball Rules Quiz',
      tagline: '**Can you get 5 tricky pickleball calls right?**',
      subtitle:
        'Test real game situations, learn the rule, and see where you stand.\nServing, faults, scoring, line calls, and rule changes.',
      microFun: '2 free games · No signup · 30 seconds to start',
      proofLine: '218 questions · An explanation after each answer',
      microTrust: 'Install it after your first game.',
      seoBridgeTitleQuestionTemplate: 'From the guide: {label}',
      seoBridgeTitleThemeTemplate: 'From the topic: {label}',
      seoBridgeBodyQuestion:
        'You came for one rule. The full quiz keeps the same official-rule standard across serving, faults, scoring, line calls, and more.',
      seoBridgeBodyTheme:
        'You came for this rule topic. The full quiz keeps the same official-rule standard across the whole game.',
      seoBridgeTrust: 'Quick games · No signup · Free to try',
      seoBridgeCta: 'Start the full rules quiz',

      runsLabel: '',
      runsFreeMode: '',

      ctaPlay: 'Start',
      ctaPlayAfterFirstRun: 'Play again',
      ctaHow: 'How to play',
      statsSeenLabel: 'Questions seen',

      statsSeenSummaryTemplate: 'Seen: {seen} questions',
      statsPhaseBadgeDiscovery: 'Phase 1/3: First pass',
      statsPhaseBadgeCorrection: 'Phase 2/3: Fix mistakes',
      statsPhaseBadgeConsolidation: 'Phase 3/3: Pressure test',

      statsSeenCompleteLabel: 'Quiz progress',
      statsMistakesLabel: 'Mistakes',
      statsMistakesSummaryTemplate: '{mistakes}',
      statsMasterySummaryTemplate: '{mastered} questions answered correctly',
      personalBestBadge: 'BEST SCORE',
      personalBestTitleTemplate: 'Best score',
      personalBestSubTemplate:
        'Best score: {best}. Next tier at {nextTarget}+.',
      personalBestTopTierTemplate: 'Best score: {best}. Top tier reached.',
      personalBestFirstTitle: 'Set your first score',
      personalBestFirstSubTemplate:
        'Score {nextTarget}+ to unlock your first tier.',
      personalBestLockedTitle: 'Record your score',
      personalBestLockedSub:
        'Unlock full access to record your score and keep building your best.',
      dailyChallengeBadge: "DAILY CHALLENGE",
      dailyChallengeTitleTemplate: 'A new challenge every day · Reach {targetScore}+',
      dailyChallengeProgressTemplate:
        'Today: {score}/{targetScore}.',
      dailyChallengeResetTemplate: 'New challenge in {resetTime}.',
      dailyChallengeCompletedTemplate:
        'Daily challenge complete.\nNew challenge in {resetTime}.',
      dailyChallengeRewardTemplate:
        'Complete it to earn 1 Rapid Fire ticket.',
      dailyChallengeRewardCappedTemplate:
        'Tickets are capped at {cap}. Spend one to earn another.',
      dailyChallengeRewardPendingTemplate:
        'Cleared once already.\nClear it again today on your last free run to earn 1 Rapid Fire ticket.',
      dailyChallengeCta: 'Start challenge',
      dailyChallengeLockedCta: 'Unlock to play',

      postPaywallTitle: 'Your free preview is complete.',
      postPaywallBody:
        'Unlock unlimited games, all 218 questions, explanations after every answer, and Mistakes Mode to keep improving.',
      practiceCtaTemplate: 'Practice your {count} mistake{pluralS}',
      postPaywallCta: 'Unlock full access',

      postPaywallSbTitle: "Today's challenge is on",
      postPaywallSbBody:
        "Unlock full access to come back for today's challenge and keep earning Rapid Fire tickets."
    },

    shareBonus: {
      title: 'One game on the house',
      body: 'Share Pickleball Rules Quiz with a friend and get one more free game. Just this once.',
      ctaShare: 'Share & play',
      ctaLater: 'Not now',
      toastUnlocked: 'One free game unlocked.',
      toastAlready: 'Already claimed.',
      toastShareFailed: "Couldn't share. Try again."
    },

    leaderboard: {
      cardTitle: 'THIS WEEK',
      cardSubDefault: 'See where your score lands this week.',
      cardSubJoined: 'See where your score ranks this week.',
      cardRankLine: 'You are #{rank} this week. Play again to move up.',
      cardCtaJoin: 'Join leaderboard',
      cardCtaView: 'View leaderboard',
      cardCtaShare: 'Share leaderboard',
      cardCtaEdit: 'Edit nickname',
      shareText: 'See this week’s Pickleball Rules Quiz leaderboard: {url}',
      lastUpdatedTemplate: '',
      nextRefreshTemplate: '',
      weeklyResetLine: 'Weekly reset: {localTime}.',
      loading: 'Loading leaderboard...',
      empty: 'No public scores yet.',
      modalTitle: 'Leaderboard',
      modalBodyDefault: 'Weekly reset: {localTime}.',
      modalBodyJoined: 'Weekly reset: {localTime}.',
      rankingTab: 'Leaderboard',
      profileTab: 'My nickname',
      weeklyTitle: 'This week',
      allTitle: 'All-time',
      nicknameLabel: 'Nickname',
      nicknamePlaceholder: 'Choose a nickname',
      joinCta: 'Join leaderboard',
      endJoinTitle: 'Put this score on the leaderboard',
      endJoinBody:
        'Choose a nickname to see where this score lands this week.',
      updateCta: 'Update nickname',
      editProfileCta: 'Edit my nickname',
      leaveCta: 'Leave leaderboard',
      nicknameRequiredToast: 'Add a nickname first.',
      nicknameTooShortToast: 'Nickname must be at least 3 characters.',
      nicknameInvalidCharsToast:
        'Use letters, numbers, spaces, hyphens, or underscores only.',
      saveOkToast: 'Nickname saved.',
      leftToast: 'You left the leaderboard on this device.',
      remoteSaveErrorToast:
        'Could not save your nickname online. Please try again.',
      remoteSaveRateLimitedToast:
        'Too many attempts. Please wait a moment and try again.',
      rankToastWeekly: 'This week: #{rank}.',
      scoreRejectedToast:
        'This score was not added to the public leaderboard this time.'
    },

    firstRun: {
      titleRun1: 'How to play',
      titleRun2: 'Quick reminder',
      titleRun3: 'Last tip before you play',

      run1Lines: [
        "You'll see pickleball rules one by one.\nDecide whether each one is true or false.",
        'Correct answer: +1 point.',
        '4 correct in a row unlock double points until your next mistake.',
        'Wrong answer: +1 mistake.',
        'After {maxChances} mistakes, the game ends.',
        'Think You Know Pickleball? Prove It.'
      ],

      run2Lines: [
        'One free run left.',
        "Today's challenge is active on this run.",
        'Clear it to earn 1 Rapid Fire ticket.',
        'After {maxChances} mistakes, the game ends.',
        'Read carefully.'
      ],

      run3Lines: [
        'Game ends after {maxChances} mistakes.',
        'Read carefully.',
        'Go with what you know.',
        'Think You Know Pickleball? Prove It.'
      ],

      ctaLabel: 'Play'
    },

    milestones: {
      quarter: {
        title: 'First quarter complete.',
        bodyLines: [
          "You've seen the first quarter of the question set.",
          'You are building your first pass through the rules.',
          "Keep going. You're building your first pass through the rules."
        ],
        cta: 'Next'
      },
      halfway: {
        title: 'Halfway there.',
        bodyLines: [
          "You've seen half of the question set.",
          "You're building rule coverage step by step.",
          "Finish the full set first. Then you'll fix what still catches you."
        ],
        cta: 'Next'
      },
      threeQuarters: {
        title: 'Three quarters complete.',
        bodyLines: [
          "You've seen three quarters of the question set.",
          "You're close to finishing phase 1.",
          "One more push, then you'll know exactly what still needs work."
        ],
        cta: 'Next'
      }
    },

    phaseJourney: {
      discovery: {
        badge: 'Phase 1/3: First pass',
        landingSummaryTemplate: "You've seen {seen} questions so far.",
        landingDetailTemplate: '{remaining} left in your first pass.',
        endLens:
          "You're still on your first pass. Right now the goal is to cover more of the set.",
        micropics: {
          streakStart: '3 in a row. Good read.',
          streakBuilding: '6 in a row. Good read.',
          streakStrong: '10 in a row. Clear rules.',
          streakElite: '15 in a row. You know these.',
          streakLegendary: '20 in a row. Strong run.',
          streakAgainTemplate: '{streak} again.',
          recovery: 'There you go.'
        }
      },
      correction: {
        badge: 'Phase 2/3: Fix mistakes',
        landingSummaryTemplate: 'Mistakes left: {mistakes}',
        landingDetail:
          "You've seen the full set. Now clear the rules that still catch you.",
        endLens:
          "You've seen the full set. Now clear the rules that still catch you.",
        micropics: {
          streakStart: '3 in a row. Better.',
          streakBuilding: '6 in a row. Clearing up.',
          streakStrong: '10 in a row. Better now.',
          streakElite: '15 in a row. Mistakes fading.',
          streakLegendary: '20 in a row. Strong correction.',
          streakAgainTemplate: '{streak} again.',
          recovery: 'Back on it.'
        }
      },
      consolidation: {
        badge: 'Phase 3/3: Pressure test',
        landingSummaryTemplate: 'No active mistakes',
        landingDetail: 'Your mistakes are clear. Build your Rapid Fire score.',
        endLens: 'Your mistakes are clear. Build your Rapid Fire score.',
        micropics: {
          streakStart: '3 in a row. Still clear.',
          streakBuilding: '6 in a row. Still clear.',
          streakStrong: '10 in a row. Holding up.',
          streakElite: '15 in a row. Very clear.',
          streakLegendary: '20 in a row. Rules clear.',
          streakAgainTemplate: '{streak} again.',
          recovery: 'Back on it.'
        }
      }
    },

    levels: {
      modalTitle: 'Levels',
      placeholder: '',
      openDetailsAria: 'Open level details',
      unlockKicker: 'New level',
      reachedTemplate: '',
      currentLabel: 'Current level',
      unlockedByLabel: '',
      nextLabel: '',
      reachItLabel: '',
      progressionLabel: 'Level path',
      noLevelTitle: 'Locked',
      noLevelBody: 'Finish one game to unlock your first level.',
      maxLevelBody: 'You reached the top level.',
      currentPill: 'You are here',
      unlockedPill: 'Unlocked',
      lockedPill: 'Locked',
      byLevel: {
        1: {
          label: 'COURT-READY',
          unlock: 'Finish one game.',
          sheetBody: 'You finished your first game.'
        },
        2: {
          label: 'RULE-READY',
          unlock: 'See 25 questions.',
          sheetBody: 'You have started building real rule coverage.'
        },
        3: {
          label: 'RALLY-READY',
          unlock: 'See 75 questions or score 20+.',
          sheetBody: 'You are no longer just testing the game. You are building rules reflexes.'
        },
        4: {
          label: 'CLUB-LEVEL',
          unlock: 'See 200 different questions.',
          sheetBody: 'You have seen the full question set once.'
        },
        5: {
          label: 'TOURNAMENT-LEVEL',
          unlock: 'Clear active mistakes and score 70%+ in Rapid Fire with a 16+ question pool.',
          sheetBody: 'You proved your rules under Rapid Fire pressure.'
        },
        6: {
          label: 'PRO-LEVEL',
          unlock: 'Score 85%+ in Rapid Fire with a 50+ question pool.',
          sheetBody: 'You reached the top level. Keep the rules sharp.'
        }
      }
    },

    ui: {
      chancesLabel: 'Mistakes',
      mistakesLabel: 'Mistakes',
      scoreLabel: 'Score',
      scoreAriaTemplate: 'Score: {score} {fpShort}',
      fpShort: '',
      fpLong: '',
      trueLabel: 'True',
      falseLabel: 'False',
      gameOverTitle: 'Game over',

      contentLoadingToast: 'Loading questions...',
      poolReshuffledToast: 'All questions reshuffled. New order.',
      seenProgressTemplate: 'You saw {seen}/{poolSize} questions.',

      startRunTypeFree: 'Your first free game: 5 questions',
      startRunTypeLastFree: 'Last free game: 10 questions. Make it count',
      startRunTypeUnlimited: '',
      startRunTypePractice: 'Mistakes Mode',

      startRunChancesOverlay:
        'Game ends after {maxChances} mistakes.',
      startRunNoEliminationOverlay: 'Mistakes do not end this game.',
      startOverlayTapAnywhere: 'Tap anywhere to start',
      dailyChallengeStartOverlayLabel: '',
      dailyChallengeStartOverlayLineTemplate: '',

      lastChanceOverlay: 'One mistake left.',
      gameOverOverlay: 'Game over.',

      chanceLostDeltaText: '-1',
      mistakeGainedDeltaText: '+1',
      scoreGainedDeltaText: '+1',

      bestScoreLabel: 'Best',
      bestScoreAriaTemplate: 'Best: {best}'
    },

    secretBonus: {
      chestAria: 'Rapid Fire Mode',
      ticketBadgeAriaTemplate: 'Rapid Fire tickets: {tickets}/{cap}',
      chestHint: '',
      chestLabel: 'Rapid Fire',
      starterTicketToast: '1 Rapid Fire ticket added. You can use it now.',
      noSeenWordsToast:
        'Rapid Fire is empty for now. Play a few games first and build your pool.',
      badge: 'RAPID FIRE',

      endTitle: '',
      scoreLine: 'Score: {score}',
      endStatsLine: '',
      endStatsLineOne: '',
      endDeckSizeLine: 'Rapid Fire pool: {count} questions.',
      endDeckSizeLineOne: 'Rapid Fire pool: 1 question.',
      endPoolProgressTemplate: '{cleared} out of {shown} correct this round.',
      endDeckExhaustedToast: 'All available questions played.',
      mistakesTitle: 'Questions to revisit',
      mistakesToggle: '{count} mistakes',
      mistakesNone: 'No mistakes.',

      newBest: 'NEW BEST SCORE.',
      celebrationPerfect: 'PERFECT RUN',
      labelByTier: {
        perfect: 'FAST AND CLEAN',
        high: 'QUICK HANDS',
        medium: 'FINDING PACE',
        low: 'PACE CHECK'
      },

      endByTier: {
        perfect: [
          'You proved it under pressure.',
          'You answered those questions instantly.'
        ],
        high: [
          'You held up under pressure.',
          'Your rule knowledge held up well.'
        ],
        medium: ['You settled in.', 'This mode rewards solid rule recall.'],
        low: [
          'The pace got ahead of you.',
          'You need both recall and control here.'
        ]
      },
      endLineZero: 'The pace got ahead of you this time.',

      endRecoByTier: {
        perfect_small: 'Expand your deck to unlock more Rapid Fire questions.',
        perfect_medium: 'Replay to keep that edge.',
        perfect_large: 'Your Rapid Fire pool is deep: keep going.',
        high_small: 'Expand your deck to unlock more Rapid Fire questions.',
        high_medium: 'Try again to lock in the ones you missed.',
        high_large: 'Stay in Rapid Fire: that was a strong game.',
        medium_small:
          'Expand your deck first. More seen questions will make Rapid Fire stronger.',
        medium_medium: 'Try another Rapid Fire game to build your recall.',
        medium_large: 'Keep going. Recall gets stronger with repetition.',
        low_small:
          'Expand your deck first. More seen questions will make Rapid Fire stronger.',
        low_medium: 'Try another Rapid Fire game to rebuild confidence.',
        low_large: 'Try again: recall comes with practice.'
      },

      ctaByTier: {
        perfect: 'Keep proving it',
        high: 'Stay in Rapid Fire',
        medium: 'Try Rapid Fire again',
        low: 'Try Rapid Fire again'
      },
      ctaExpandDeck: 'Expand your deck',

      startOverlayLine1: 'Rapid Fire Mode.',
      startOverlayLine2: "Only questions you've already seen.",
      startOverlayLine3: '',

      startOverlayFreeRunsLimitLine: '',

      freeLimitReachedTitle: 'No Rapid Fire ticket available.',
      freeLimitReachedBody:
        "Rapid Fire costs {cost} ticket{costPluralS}.\nPlay today's challenge to earn one, or unlock full access to keep your main game open.",
      freeLimitReachedCta: 'Keep playing',
      freeLimitReachedClose: 'Not now',
      startOverlayTapAnywhere: 'Tap anywhere to start',

      title: 'Pickleball Rules Quiz',
      subtitle: 'Rapid Fire',
      questionPrompt: 'True or false?',
      dangerLineLabel: 'TIMEOUT LINE',
      dangerLineAria:
        'Timeout line. If the card reaches this line, the item is lost.',
      seenOnlyLine: '{count} pickleball rules in your Rapid Fire pool.',

      modalTitle: 'Rapid Fire Mode',
      modalBody:
        "Rapid Fire Mode is faster and more demanding.\nIt uses only questions you've already seen in the game.\nCost: {cost} ticket{costPluralS}.\nAvailable now: {tickets}.",
      modalCta: 'Play Rapid Fire ({cost} ticket{costPluralS})',
      ticketRequiredTitle: 'No Rapid Fire ticket available.',
      ticketRequiredBodyDaily:
        "Rapid Fire costs {cost} ticket{costPluralS}.\nYou have {tickets} right now.\nPlay today's challenge to earn one.",
      ticketRequiredBodySpentToday:
        "Rapid Fire costs {cost} ticket{costPluralS}.\nYou have {tickets} right now.\nYou've already claimed today's ticket. Come back tomorrow for a new challenge and another ticket.",
      ticketRequiredBodyPremium:
        "Rapid Fire costs {cost} ticket{costPluralS}.\nYou have {tickets} right now.\nPlay a run and clear today's challenge to earn one.",
      ticketRequiredBodyLocked:
        'Rapid Fire costs {cost} ticket{costPluralS}.\nYou have {tickets} right now.\nYour free runs are finished. Unlock full access to keep playing and earn more tickets.',
      ticketRequiredCtaDaily: "Play today's challenge",
      ticketRequiredCtaRun: 'Play a run',
      ticketRequiredCtaPaywall: 'Unlock full access',
      ticketRequiredClose: 'Not now'
    },

    practice: {
      title: 'Mistakes Mode',
      on: 'On',
      off: 'Off',

      premiumOnly: 'Full access only',
      descLocked: 'Replay the questions that still need work.',
      valueLine: 'Focus on the questions that still need work.',
      descUnlocked: 'Only the questions you previously got wrong.',

      freeLimitReachedTitle: 'That helped.',
      freeLimitReachedBody:
        "You've used your {limit} free mistakes games.\n\nFull access unlocks unlimited Mistakes Mode.\nKeep fixing what you missed.\nNo limits.",
      freeLimitReachedCta: 'Keep playing',
      freeLimitReachedClose: 'Not now',

      endTitle: '',
      endLine: 'Keep going.',
      allFixedLine: 'You closed it out.',
      celebrationAllCleared: 'STRONG FINISH',
      labelByTier: {
        last: 'LAST ONE',
        light: 'GOOD RECOVERY',
        firm: 'WORKING BACK',
        direct: 'STAY WITH IT'
      },
      endLineAllFixed: 'You closed it out.',
      endLineZero: 'Those questions still need another pass.',
      endStatsLineAllFixed: 'You fixed {fixed}.',
      endLineByTier: {
        last: 'Nice recovery.',
        light: 'Good recovery.',
        firm: "That's progress.",
        direct: "You're making progress."
      },
      endStatsLine: 'You fixed {fixed}. You still have {remaining} left.',

      endRepeatNoteByTier: {
        last: 'One question left. Clear it now.',
        light: '',
        firm: 'A few questions still need another pass.',
        direct:
          'Stay in Mistakes Mode. These are the questions that need the work.'
      },

      scoreLine: 'Score: {score}',
      playingProgressLine: '{current}/{total}',

      startRunChancesOverlayPractice:
        'Only questions you missed.\nUp to 10 per game.\nFix it and it drops out. Miss it and it comes back.',
      startOverlayTapAnywhere: 'Tap anywhere to start',
      ctaPracticeAgain: 'Practice again',

      ctaRepeatByTier: {
        last: 'Clear the last question',
        light: 'Fix your mistakes one more time',
        firm: 'Play Mistakes Mode again',
        direct: 'Stay in Mistakes Mode'
      },

      playing: {
        questionLabel: 'Question',
        assertion: 'Is this statement true or false?',
        answersAria: 'Answer choices',
        questionHeadingTemplate: 'Question {n}',
        questionHeadingOfTemplate: 'Question {n} of {total}',
        liveCorrect: 'Correct',
        liveWrong: 'Wrong',
        liveAnswerTemplate: 'The answer is {answer}',
        feedbackTitleOk: '',
        feedbackTitleBad: '',
        feedbackTitleOkTemplate: 'Correct: {answer}',
        feedbackTitleBadTemplate: 'Missed: the answer is {answer}',
        explanationMoreLabel: 'Learn more',
        explanationLessLabel: 'Hide',
        explanationRef: { changes: '2026 changes', equipment: 'Equipment' },
        newBestScore: 'New best score.',
        feedbackRelationSameTemplate: '{question}',
        feedbackRelationDifferentTemplate: '{question}'
      }
    },

    micropics: {
      runContinues: 'You got it. Keep going.',
      nearMiss: 'Close call. That one was waiting for you.',
      repeatMistake:
        'This one keeps pulling you in. Slow down and read it again.',
      streakStart: '3 in a row. Good start.',
      streakBuilding: '6 in a row. You know these.',
      streakStrong: '10 in a row. You know these.',
      streakElite: '15 in a row. Strong run.',
      streakLegendary: '20 in a row. Rules locked in.',
      streakAgainTemplate: '{streak} in a row again.',
      recovery: 'There you go.',
      runEndedAllChancesUsed: ''
    },

    end: {
      secondFreeGameCta: 'Play my second free game',
      correctAnswersLine: '{correct}/{total} correct answers',
      tierPerfect: 'Perfect game!',
      tierGood: 'Nice rally!',
      tierKeep: 'Keep playing!',
      tierRecord: 'New record!',
      tierPracticeAll: 'All fixed!',
      bonusChip: '+{bonus} streak bonus',
      shareChallenge: 'Challenge a friend',
      shareDailyResult: 'Share my daily result',
      nextGameTicketLine: 'Score {target} points to earn one Rapid Fire ticket.',
      title: '',

      poolCompleteTitle: 'All questions complete.',
      poolCompleteLine1:
        'You made it through the full set. Now replay, fix mistakes, and know the rules better.',
      poolCompleteLine2: 'Come back later and see what you still remember.',
      directToConsolidationLine:
        'You finished the full set with no active mistakes, so you move straight to phase 3.',
      poolCompleteScoreLine: 'This game: {score} {fpShort}',
      poolCompleteCtaPrimary: 'Replay in a new order',
      poolCompleteCtaPractice: 'Fix your mistakes',

      freeLimitReachedTitle: 'Nice game.',
      freeLimitReachedBody:
        "You've used your {limit} free games.\n\nFull access unlocks unlimited games, the full pickleball rules question set, explanations after every answer, unlimited Mistakes Mode, and the daily challenge every day.",
      freeLimitReachedCta: 'Keep playing',
      freeLimitReachedClose: 'Not now',

      endLine: '',
      endStatsLine: '',

      identityByVerdict: {
        none: 'A few questions are still slipping past you.',
        start: "You're getting your bearings.",
        building: "You're starting to get the feel for these rules.",
        strong: 'You know more of these rules now.',
        elite: 'You know these rules well.',
        legendary: 'You really know these rules.'
      },
      identityZero: 'Those rules still need another pass.',

      ctaByVerdict: {
        none: 'Play again',
        start: 'Play again: aim for 6+',
        building: 'Play again: aim for 10+',
        strong: 'Play again: push your score higher',
        elite: 'Play again: master the remaining questions',
        legendary: 'Play again'
      },

      strongestTagLine: 'Category you handled best: {tag}.',
      weakestTagLine: 'Category that gave you the most trouble: {tag}.',

      endTagHighlights: {
        '2027 Changes':
          'The 2027 rule changes were the toughest part of this game.',
        '2026 Changes':
          'The 2026 rule changes were the toughest part of this game.'
      },

      scoreLine: 'Score: {score} {fpLong}',
      personalBestLine: 'Best score: {best} {fpLong}',
      nearBestLine: '{delta} {fpLong} away from your best score.',
      streakLine: '',
      scoreTierLine: '',
      scoreTierNextLine: '',
      dailyChallengeCleared: 'Daily challenge complete.',
      dailyChallengeClearedFreeRun:
        'Daily challenge complete. The Rapid Fire ticket unlocks on your last free run.',
      dailyChallengeTicketWon:
        'Daily challenge complete. +1 Rapid Fire ticket.',
      dailyChallengeTicketCapped:
        'Daily challenge complete. Tickets are capped at {cap}. Spend one to earn more.',
      dailyChallengeMiss: 'Not yet. Try again or come back tomorrow for a new challenge.',
      dailyChallengeMissLastFree:
        'Not this time. Daily challenge missed.',
      dailyChallengeCtaRetry: 'Try the challenge again',
      dailyChallengeToast: "Today's challenge complete. +1 Rapid Fire ticket.",
      modeMissingFallback: 'Your run summary is still available.',
      beatBestLine: 'Beat your best next run: {target}+.',
      beatBestFirstLine: '',
      freeRunLeft: '{remaining} free game{pluralS} left.',

      mistakesTitle: 'Questions to revisit',
      mistakesNone: 'No mistakes.',
      mistakesToggle: '{count} mistakes',

      newBest: 'NEW PERSONAL BEST',
      labelByVerdict: {
        none: 'EARLY RALLY',
        start: 'FIRST PASS',
        building: 'GETTING A READ',
        strong: 'SOLID GAME',
        elite: 'RULES READY',
        legendary: 'LOCKED IN'
      },
      houseAdSummaryLabel: 'Keep going with another game',
      playAgain: 'Play again',
      nextChallengeCta: 'Next challenge',

      practiceCta: 'Practice my mistakes',
      practiceCtaTemplate: 'Practice your {count} mistake{pluralS}',
      focusedRunPracticeLine:
        'You made {count} mistake{pluralS} in this challenge. Practice before your next game. Next goal: score {target}+.',
      focusedRunPaywallLine:
        'You made {count} mistake{pluralS} in this challenge. Full access unlocks unlimited practice and challenges. Next goal: score {target}+.',
      mistakePracticePromptTitle:
        'You missed {count} rule trap{pluralS}.',
      mistakePracticePromptBody:
        'Practice Mode turns them into a short review before you play again.',
      mistakePracticePromptCta: 'Practice my mistakes',
      mistakePracticePromptUnlockCta: 'Unlock Mistakes Mode',

      bonusCtaPrimary: 'Play Rapid Fire (1 ticket)',

      practiceCtaCountPremium: 'Practice my mistakes',
      shareTitle: 'Challenge a friend',
      shareCardCta: 'Share my score card',
      shareCardShort: 'Score card'
    },

    paywall: {
      headline: 'Keep playing. Know the rules with confidence.',
      headlineLastFree: 'Your free games are used. Keep playing with full access.',
      pathHeadline: 'Finish all 3 levels.',
      pathLine:
        'The Beginner level is free, and so is the first Intermediate lesson once you pass the Beginner exam. Full access opens every lesson, the exams and the certificate.',
      mistakeHeadlineTemplate: 'Fix the {mistakes} question{pluralS} you just missed.',

      progressLine1:
        "You've seen {seen} {questionWord}. {remaining} more are waiting in the full set.",
      mistakeLineTemplate:
        'You missed {mistakes} question{pluralS}. Mistakes Mode turns them into focused practice.',
      progressLine2: '',

      payOnceLine: 'Pay once. No subscription.',

      valueTitle: '',
      trustTitle: '',
      compactTitle: 'What unlocks',
      compactBullets: [
        '**All 3 levels, with exams and certificate**',
        '**All 218 questions and Mistakes Mode**',
        '**Unlimited games**'
      ],

      lockedPreviewTitle: '',
      lockedPreviewItems: [],

      valueBullets: [],

      bridgeTitle: 'Keep playing. Build confidence.',
      bridgeBody:
        'Unlock unlimited games, all 218 questions, explanations after every answer, and Mistakes Mode to keep improving.',
      bridgeBodyLastFreeMiss:
        "You've seen how the game works. Unlock full access to keep playing, review mistakes, and return for the daily challenge.",

      trustLine: '',
      trustBullets: [],
      reassuranceTitle: '',
      reassuranceItems: [],

      socialProofTitle: 'What players discover',
      socialProofItems: [
        'Spot tricky rule calls from real game situations.',
        'Get a clear explanation after every answer.',
        'Review the mistakes that matter most to your game.'
      ],

      savingsLineTemplate: 'Save {saveAmount} with the early price.',
      checkoutNote:
        'Payment handled securely by Stripe. Usually about 30 seconds.',
      checkoutRedirecting: 'Redirecting to secure checkout...',
      notReadyLine: 'Not ready today?',
      notReadyCta: 'Get updates instead',

      ctaEarly: 'Unlock full access for $4.99',
      ctaStandard: 'Unlock full access for $6.99',
      cta: 'Get full access',

      alreadyHaveCode: 'Already have a device unlock code? Use it here.',
      deviceNote:
        'No account needed. Save your code to activate the game on another device.',

      earlyBadgeLabel: 'Early bird',
      earlyLabel: 'Early price',
      standardLabel: 'Standard price',
      timerLabel: 'Price increases in:',

      postEarlyLine1: 'The early price has ended.',
      postEarlyLine2: '{standardPrice}. Pay once. Keep your code as a backup.'
    },

    howto: {
      title: 'How to play',
      howToPlayLine1: 'You see a statement about pickleball rules.',
      howToPlayLine2: 'Decide whether it is true or false.',
      howToPlayLine3: 'Choose True or False.',
      audioTitle: 'Question audio',
      autoReadLabel: 'Auto-read questions',
      autoReadHelp:
        'Read each new question aloud automatically. You can still replay or stop it during the game.',
      autoReadOn: 'On',
      autoReadOff: 'Off',

      modesTitle: 'Game modes',
      modesBullets: [
        'The game: discover the full set and learn the rules.',
        "Rapid Fire Mode: faster and more demanding. Uses only questions you've already seen.",
        'Mistakes Mode: replay what you missed (up to 10 questions).'
      ],

      ruleTitle: 'Rule',
      ruleSentence:
        'Each correct answer adds 1 point. A wrong answer adds 1 mistake. After {maxChances} mistakes, the game ends.',
      premiumTitle: 'Full access',
      alreadyPremium: 'Full access is already enabled on this device.',
      activateTitle: 'Use a device unlock code',
      activateLine1: 'Already have a device unlock code? Use it here.',
      activateLine2: 'No account needed. Keep your code as a backup.',
      activationCodeLabel: 'Device unlock code',
      activationCodePlaceholder: 'PRQ-0000-0000',
      enterCode: 'Enter a code.',
      codeRejected: 'Code rejected.',
      codeChecking: 'Checking code...',
      activateCta: 'Activate',
      codeInvalid: 'Invalid code format.',
      codeUsed: 'This device already used a code.',
      codeOk: 'Full access enabled on this device.',

      autoActivateTitle: 'Unlock code ready',
      autoActivateLine1: 'Your device unlock code is already saved here.',
      autoActivateLine2: 'Enable full access on this device now?',
      autoActivateCta: 'Unlock now',
      autoActivateLater: 'Not now'
    },

    postCompletion: {
      title: "You've seen everything.",
      body: 'Now keep improving. Practice your mistakes, explore Rapid Fire Mode, or replay full games.',

      masteredTitle: 'Bravo ! You answered the full question set correctly.',
      masteredLine1: 'Zero mistakes left. Every question answered correctly.',
      masteredLine2:
        'Now put your rule knowledge under pressure. Then come back in a few weeks and see if it still holds.',
      masteredCtaBonus: 'Challenge yourself in Rapid Fire Mode',
      masteredCtaReplay: 'Replay in a new order',

      waitlistTitle: 'Stay in the loop',
      waitlistBody1: 'Get notified when we add new questions or features.',
      waitlistBody2: 'No spam. No account. Leave anytime.',
      waitlistCta: 'Get notified',
      waitlistDisclaimer: 'Email only. Unsubscribe anytime.',
      houseAdCta: 'Explore Bonjour Pickleball'
    },

    houseAd: {
      eyebrow: 'After {poolSize} questions',
      title: 'You know the rules. Next stop: France.',
      bodyLine1:
        'Carole, the creator of Pickleball Rules Quiz, splits her time between the U.S. and France.',
      bodyLine2:
        'Join the Bonjour Pickleball list for future pickleball trips, camps, and small-group experiences in France.',
      ctaPrimary: 'See France trips',
      ctaRemindLater: 'Remind later',

      landingTitle: 'You know the rules. Next stop: France.',
      landingBodyLine1:
        'Carole, the creator of Pickleball Rules Quiz, splits her time between the U.S. and France.',
      landingBodyLine2:
        'Join the Bonjour Pickleball list for future pickleball trips, camps, and small-group experiences in France.',
      landingCtaPrimary: 'See France trips',
      landingCtaRemindLater: 'Remind later'
    },

    waitlist: {
      ctaLabel: 'Get notified about future products or features.',
      disclaimer: 'No spam. No account. You can leave anytime.',
      title: 'Get notified about future products or features.',
      bodyLine1: 'No spam. No account. Leave anytime.',
      bodyLine2: 'Optional: reply with one idea if you want.',
      inputPlaceholder: 'Optional: share an idea.',
      cta: 'Send email',

      emailSubjectSuffix: 'Waitlist',
      emailBodyTemplate: `Hi!

I'd like to join the Pickleball Rules Quiz waitlist.

Optional idea:
{idea}

Thanks!`
    },

    share: {
      ctaLabel: 'Copy challenge',
      nativeLabel: 'Share challenge',
      emailLabel: 'Email challenge',
      instagramLabel: 'Prepare an Instagram post',
      emailSubject: 'Try Pickleball Rules Quiz',
      previewLabel: 'Challenge preview',
      toastCopied: 'Copied.',
      toastShared: 'Shared.',
      template: `Think you know pickleball?
Try this one:
{funFact}

{scoreChallenge}
{url}`,
      scoreChallengeWithBest: 'I scored {score}. Can you beat me?',
      scoreChallengeWithoutBest: "What's your best score so far?",

      // Daily challenge result: no question or answer in it, so it can go in a club group.
      dailyTemplate: `Pickleball Rules Quiz daily challenge, {date}
{result}
Correct answers: {correct}/{total}

Same questions for you:
{url}`,
      dailyCleared: 'Challenge cleared: {points} (target {target}).',
      dailyPointOne: '{score} point',
      dailyPointMany: '{score} points',
      dailyMissed: '{points}, target {target}. Can you beat it?',

      teaserTrap: "Looks obvious... until it isn't.",
      teaserTrue: 'Sometimes the obvious answer is right.',
      funFactTemplatesTrap: [`"{question}" True or false?`],
      funFactTemplatesTrue: [`"{question}" True or false?`]
    },

    rulesLinks: {
      endLabel: 'Rules guide',
      explainLabel: 'Understand the rule in detail',
      footerLabel: 'Rules guide'
    },

    newsletter: {
      link: 'Get new tricky questions by email',
      endLink: 'Tricky questions by email',
      landingLine: 'Now and then, a new tricky question. Free, unsubscribe in one click.',
      landingCta: 'Get new questions by email',
      title: 'New tricky questions by email',
      intro: 'Get new rule questions and news about the game by email, with the answer and the rulebook reference.',
      emailLabel: 'Email',
      firstNameLabel: 'First name (optional)',
      consent:
        'You will receive a confirmation email first. By subscribing you agree to receive emails from Bonjour Pickleball. You can unsubscribe in one click from any email.',
      privacyLink: 'Privacy policy',
      cta: 'Subscribe',
      thanks: 'Almost done: check your inbox and confirm your email address.',
      errorEmail: 'Please enter a valid email address.',
      errorNetwork: 'Something went wrong. Please try again in a moment.'
    },

    installPrompt: {
      title: 'Install Pickleball Rules Quiz',
      body: 'Add it to your home screen and open it like an app.\nNo App Store. No account. One tap to play.',
      bodyIOS: 'On iPhone, tap Share, then Add to Home Screen.',
      ctaPrimary: 'Install the app',
      ctaPrimaryIOS: 'Show iPhone steps',
      ctaSecondary: 'Later'
    },

    statsSharing: {
      sectionTitle: 'Anonymous feedback (optional)',
      buttonLabel: 'Share anonymous gameplay stats',

      promptTitle: 'Help improve the questions',
      promptBodyTemplate:
        'You have now seen {thresholdPct}% of the question pool. Share anonymous gameplay stats to help improve difficulty, wording, and question order. You can review everything before sending.',
      promptBodyLastFree:
        'That was your last free game. Share anonymous gameplay stats to help improve difficulty, wording, and question order. You can review everything before sending.',
      promptBodyPowerUser:
        'You have played enough for your stats to be useful. Share anonymous gameplay stats to help improve difficulty, wording, and question order. You can review everything before sending.',
      promptCtaPrimary: 'Review & share',
      promptCtaSecondary: 'Not now',

      modalTitle: 'Review anonymous stats',
      modalDescription:
        'This email includes your gameplay summary, your most-missed questions, and anonymous usage totals.\nNo personal identity data is included.\nYou can review exactly what will be sent below.',
      previewLabel: 'What will be sent:',
      ctaSend: 'Open email draft',
      ctaCancel: 'Cancel',
      ctaLater: 'Show me later',
      ctaCopy: 'Copy stats',
      noStatsToast: 'No stats to share yet.',
      successToast:
        'Email draft opened. Send it if you want to share your stats.',
      copyToast: 'Stats copied to clipboard.',
      mailtoFallbackToast:
        'Stats copied to clipboard. Paste them into the email draft.'
    },

    support: {
      label: 'Contact',
      modalTitle: 'Write us',
      modalBodyLine1: 'Email is the fastest way to reach us.',
      modalBodyLine2: 'Pick a reason below or copy the address.',
      emailSubjectSuffix: 'Feedback',
      ctaCopy: 'Copy email',
      ctaOpen: 'Open email app',
      emailUnavailableToast: 'Email is not available right now.',
      ctaBug: 'Bug report',
      ctaQuestion: 'Question',
      ctaIdea: 'Idea',
      bugSubjectSuffix: 'Bug report',
      questionSubjectSuffix: 'Question',
      ideaSubjectSuffix: 'Idea',

      emailBodyTemplate: `Hi!

I'm writing about Pickleball Rules Quiz.

Message:




Thanks!`,
      bugBodyTemplate: `Hi!

I'm writing about Pickleball Rules Quiz.

Bug report:

What happened:

What I expected:

Device / browser:


Thanks!`,
      questionBodyTemplate: `Hi!

I'm writing about Pickleball Rules Quiz.

Question:



Thanks!`,
      ideaBodyTemplate: `Hi!

I'm writing about Pickleball Rules Quiz.

Idea:



Thanks!`
    },

    // Learning path (3 levels). Lessons, level exams and placement test.
    path: {
      title: 'Learn the rules in 3 levels',
      intro:
        'Short lessons with the rule explained after every answer. Pass a level exam to open the next level.',
      duel: 'Friend challenge',
      backResult: 'Back to results',
      pushSettings: 'Challenge notifications',
      pushBefore: 'On iPhone, start your challenge from the Home Screen app to receive alerts.',
      pushUpdate: 'Apply the game update, then try again.',
      guideTitle: "Get your friend’s score when they play",
      guideIntro: "To receive scores even when the game is closed, add it to your Home Screen before starting a challenge.",
      guideOpen: "See the illustrated guide",
      guideMenu: {
        hint: "Look for the options highlighted in blue in Safari. Menus may vary by iOS version.",
        share: "Share", copy: "Copy", home: "Add to Home Screen",
        cancel: "Cancel", add: "Add", web: "Open as Web App", name: "Pickleball Quiz",
        missing: "Can’t find this option?",
        edit: "Scroll to the bottom, tap Edit Actions, then tap the plus sign next to Add to Home Screen."
      },
      guideSteps: [
        ["Tap Share in Safari", "Open the game in Safari. Tap the three dots, then Share. If the square with an arrow is already visible, tap it directly."],
        ["Tap Add to Home Screen", "Scroll down the list of actions in the share sheet to find this row."],
        ["Confirm with Add", "Turn on Open as Web App if shown, then tap Add at the top right."],
        ["Open the game from its icon", "Enable and test notifications in My challenges. Start challenges from this icon to keep your history together."]
      ],
      guideNote: "Requires iOS or iPadOS 16.4 or later. Free, no account, no ads.",
      guideSkip: "Continue without notifications",
      guidePlay: "Start challenge",
      guideAndroidBlocked: "Notifications are blocked. Allow them in your site settings and Android’s Chrome settings. Installing the game is optional.",
      guideAndroid: "On Android, allow notifications in Chrome to get scores even when the game is closed. Installing the game is optional.",
      guideReminder: "Enable challenge alerts, tap Test notifications, then lock your screen.",
      guideSetup: "Set up notifications",
      pushTest: "Test notifications",
      pushTestCancel: "Cancel test",
      pushTestReady: "Close the game or lock your screen within 2 minutes. A test notification should arrive about 30 seconds later.",
      pushTestExpired: "Test expired. Try again when you’re ready.",
      pushTestSent: "Test scheduled for 30 seconds after leaving the game.",
      pushTestPending: "A test is already in progress.",
      pushTitle: "Challenge results",
      pushExplain: "See each friend’s nickname and score even when the game is closed. One alert per friend per challenge. No ads.",
      pushInstall: "On iPhone or iPad, open the game in Safari. Tap Share, Add to Home Screen, then Add. Open the new icon and enable notifications in My challenges. Start challenges from this icon as Safari may have separate history. Requires iOS or iPadOS 16.4 or later.",
      pushMissing: "Notifications are unavailable in this browser. You can still view results here.",
      pushBlocked: "Notifications are blocked. Allow them in your site or app notification settings.",
      pushOn: "Alerts are on for challenges you share from this device.",
      pushEnable: "Enable notifications",
      pushDisable: "Turn off notifications",
      pushLater: "Later",
      pushBusy: "One moment…",
      pushNotGranted: "Notifications were not enabled.",
      pushSuccess: "You’ll receive future results.",
      pushOff: "Notifications turned off.",
      pushPending: "Alerts stopped here. Unsubscription will sync when online.",
      pushError: "Could not complete the change. Check your connection and try again.",
      friendHistory: "My challenges",
      friendAlias: "Optional nickname",
      friendNotice: "Your challenger will see your nickname and first score when you finish.",
      friendSharing: "If you share, friends will see your nickname and score.",
      friendUpdates: "My challenges · New results ({n})",
      friendSent: "First score sent to your friend · {score}/5",
      friendReady: "Tracking started in My challenges.",
      friendSelf: "This is your own link. No result added.",
      friendPending: "Sync pending. Retry when online.",
      friendUnavailable: "Tracking unavailable for this challenge.",
      friendHelp: "90 days of history in this browser. Share one link with several friends. For a rematch, play a fresh round and send the new link.",
      friendWaiting: "Waiting for a result",
      friendRefresh: "Refresh",
      friendRematch: "Play a rematch",
      friendWin: "Wins",
      friendLoss: "Losses",
      friendTie: "Ties",
      friendVictory: "Win",
      friendDraw: "Tie",
      friendDefeat: "Loss",
      friendOutgoing: "Sent",
      friendIncoming: "Received",
      friendAnon: "Anonymous player",
      friendEmpty: "No tracked challenges yet. Play and share your first link.",
      friendSync: "Syncing…",
      friendUpdated: "Results refreshed",
      duelIntro: 'Share your score. Your friends will play the same 5 questions in the same order.',
      duelTarget: 'Score to beat · {score}/5',
      duelAccept: 'Accept challenge',
      duelInvalid: 'This challenge is unavailable. You can start another one.',
      duelShare: 'Share my challenge',
      duelCopy: 'Copy link',
      duelCopied: 'Link copied!',
      duelManual: 'Copy this link to invite your friends.',
      duelMessage: 'I scored {score}/5 on the pickleball quiz. Try the same questions!',
      duelNew: 'New challenge',
      duelWon: 'You won!',
      duelTie: 'It’s a tie!',
      duelLost: 'Your friend won',
      duelScores: 'You {mine}/5 · Friend {other}/5',
      badges: 'My badges',
      badgesIntro: 'Get 5 different questions right in a topic to earn a badge. Past answers on this device count too.',
      badgeEarned: 'Badge earned',
      badgeThemes: { '2026 Changes': 'Rule changes' },
      badgeNew: 'New badge',
      badgesView: 'View my badges',
      duelStart: '5 questions to share',
      duelScore: 'Your score · {score}/5',
      duelHint: '5 Beginner questions in the same order. Free to play.',
      newsTitle: 'New for 2027',
      newsLine: '{count} questions on the rules that change.',
      newsPaidLine: 'The other {count} questions are in full access.',
      newsStart: 'See what is new',
      newsContinue: 'Continue what is new',
      placementCta: 'Take the Beginner exam now',
      breakdown: 'Results by topic',
      reviewCta: 'Retry my mistakes',
      reviewTitleShort: 'Review',
      perfectTopic: 'Perfect',
      placement:
        'Already know the basics? Pass the exam to unlock Intermediate.',
      backHome: 'Home',
      backToLevels: 'Back to the levels',
      passedBadge: 'Passed',
      lessonsLabel: 'Lessons',
      lessonSizeTemplate: '{count} questions',
      lessonDoneTemplate: '{correct}/{total}',
      lessonRedoTemplate: 'To redo · {correct}/{total}',
      lessonPaidLabel: 'Full access',
      progressTemplate: 'Lessons done: {done} of {total}',
      nextBadge: 'Next',
      resumeTemplate: 'Resume · {n}/{total}',
      starsLabelTemplate: 'Stars: {stars} of 3',
      examTitle: 'Level exam',
      examLineTemplate:
        '{size} questions, pass with {needed} right. No timer, no lives.',
      examBestTemplate: 'Best score: {correct}/{total}',
      examCta: 'Take the exam',
      lockedTemplate: 'Pass the {level} exam to open this level.',
      fullAccessLine:
        'The first lesson is free. The other lessons and the level exam come with full access.',
      fullAccessCta: 'See full access',
      levels: {
        beginner: {
          name: 'Beginner',
          line: 'Score, serve, faults and line calls.'
        },
        intermediate: {
          name: 'Intermediate',
          line: 'Score and serve in depth, then court, rallies, the net and conduct.'
        },
        advanced: {
          name: 'Advanced',
          line: 'Tournament details and the 2026 and 2027 rule changes.'
        }
      },
      themes: {
        'Score & Readiness': 'Score calls and getting ready',
        'Serving Rules': 'Serving rules',
        'Faults & Dead Ball': 'Faults and dead balls',
        'Line Calls': 'Line calls',
        'Court & Equipment': 'Court and equipment',
        'Rally Situations': 'Rally situations',
        'The Net': 'The net',
        'Non-Volley Zone': 'The kitchen',
        'Player Conduct & Apparel': 'Player conduct',
        '2027 Changes': '2027 rule changes',
        '2026 Changes': '2026 rule changes',
        Mixed: 'Mixed review'
      },
      partTemplate: '{theme} ({part}/{parts})',
      lessonContextTemplate: '{level} · {lesson}',
      examContextTemplate: '{level} · Level exam',
      counterTemplate: 'Question {n} of {total}',
      trueLabel: 'True',
      falseLabel: 'False',
      correctTitle: 'Correct',
      wrongTitle: 'Not quite',
      answerTemplate: 'The answer is {answer}.',
      ruleLabel: 'Rule',
      next: 'Next',
      seeResult: 'See my result',
      leaveConfirm: 'Leave the exam now? It will not count.',
      lessonPerfectTitle: 'Perfect lesson',
      lessonPassTitle: 'Lesson passed',
      lessonRedoTitle: 'Almost there',
      lessonDoneLineTemplate: 'You got {correct} out of {total} right.',
      lessonRedoLineTemplate:
        'You got {correct} out of {total} right. Redo it and get {needed} to pass.',
      nextLessonCta: 'Next lesson',
      lessonDuelCta: 'Challenge a friend (5 questions)',
      retryLessonCta: 'Redo this lesson',
      examPassTitleTemplate: 'You passed the {level} level',
      examPassLineTemplate: '{correct}/{total} right. {next} is now open.',
      examPassTryLineTemplate:
        '{correct}/{total} right. {next} is now open, and its first lesson is free.',
      startLevelCtaTemplate: 'Start {level}',
      examPassLastLineTemplate:
        '{correct}/{total} right. You have finished all three levels.',
      examFailTitle: 'Not yet',
      examFailLineTemplate: '{correct}/{total} right. You need {needed} to pass.',
      retakeExamCta: 'Retake the exam',
      reviewTitle: 'Your mistakes',
      reviewToggleTemplate: 'See my {count} mistakes',
      reviewToggleOne: 'See my mistake',
      reviewNone: 'No mistakes. Well played.',
      yourAnswerTemplate: 'Your answer: {answer}',
      certificateCta: 'See my certificate',
      certificateReadyLine: 'All 3 levels passed. Your certificate is ready.',
      certificateNameLabel: 'Your name on the certificate',
      certificateNamePlaceholder: 'First Last',
      certificateNameNote: 'It stays on this device.',
      certificateKicker: 'Certificate',
      certificateHeading: 'Pickleball rules',
      certificateLevelsLine: 'passed all 3 levels: Beginner, Intermediate and Advanced.',
      certificateScoreTemplate: 'Advanced exam: {correct}/{total}',
      certificateDateTemplate: '{date}',
      certificateBy: 'Pickleball Rules Quiz',
      certificateDisclaimer: 'A game certificate, not an official certification.',
      certificateShareCta: 'Share',
      certificatePrintCta: 'Print or PDF',
      certificateShareTemplate:
        'I passed all 3 levels of the Pickleball Rules Quiz ({correct}/{total} on the Advanced exam). Your turn: {url}',
      certificateCopied: 'Text copied, ready to paste.',
      certificateShareFailed: 'Sharing does not work on this device.'
    },

    notFound: {
      title: 'Out of bounds.',
      line1: 'This page landed outside the court.',
      line2: 'The good news: Pickleball Rules Quiz is still ready to play.',
      cta: 'Back to the court'
    }
  };
})();
