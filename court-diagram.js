/* Small court diagrams shown next to the rule explanation. One drawing per
   topic, picked from the tags of the question. Pure SVG strings, no images. */
(() => {
  'use strict';

  // Tag on the question -> drawing. The first matching entry wins.
  const TOPIC_BY_TAG = [
    // First: 2027 questions also carry their subject as a second tag.
    ['2027 Changes', 'changes2027'],
    ['Non-Volley Zone', 'kitchen'],
    ['Serving Rules', 'serving'],
    ['Line Calls', 'lines'],
    ['Faults & Dead Ball', 'faults'],
    ['Score & Readiness', 'scoring'],
    ['Court & Equipment', 'court'],
    ['Rally Situations', 'rally'],
    ['The Net', 'rally'],
    ['2026 Changes', 'changes']
  ];

  const LABELS = {
    en: {
      kitchen: 'Court diagram: the non-volley zone (kitchen) is highlighted',
      serving: 'Court diagram: the serve goes diagonally to the opposite service court',
      lines: 'Court diagram: a ball touching a line is in',
      faults: 'Court diagram: the rally stops at the fault',
      scoring: 'Scoreboard example: server score, receiver score, server number',
      'scoring-singles': 'Singles scoreboard example: server score, receiver score',
      ball: 'Drawing of a pickleball ball with its holes',
      paddle: 'Drawing of a pickleball paddle: hitting surface, edge and handle',
      court: 'Court diagram: 20 feet wide, 44 feet long, kitchen 7 feet',
      rally: 'Court diagram: a rally across the net',
      changes: 'Court diagram: 2026 rule changes',
      changes2027: 'Court diagram: 2027 rule changes'
    },
    fr: {
      kitchen: 'Schéma du terrain : la zone de non-volée (cuisine) est en surbrillance',
      serving: 'Schéma du terrain : le service va en diagonale vers le carré de service opposé',
      lines: 'Schéma du terrain : une balle qui touche une ligne est bonne',
      faults: "Schéma du terrain : l'échange s'arrête sur la faute",
      scoring: "Exemple de tableau de score : équipe au service, équipe au retour, puis qui sert dans l'équipe",
      'scoring-singles': 'Exemple de score en simple : personne au service, puis personne au retour',
      ball: 'Dessin d\'une balle de pickleball avec ses trous',
      paddle: 'Dessin d\'une raquette de pickleball : surface de frappe, bord et manche',
      court: 'Schéma du terrain : 6,10 m de large, 13,40 m de long, cuisine 2,13 m',
      rally: 'Schéma du terrain : un échange par-dessus le filet',
      changes: 'Schéma du terrain : changements de règles 2026',
      changes2027: 'Schéma du terrain : changements de règles 2027'
    }
  };

  const COURT = '#0b4e7c';
  const LINE = '#ffffff';
  const HI = '#fde047';

  // Top view, 5 units per foot: court x 10..110, y 5..225, net at y 115,
  // kitchen lines at y 80 and 150, centre line at x 60.
  function base(extra) {
    return (
      `<rect x="0" y="0" width="120" height="230" rx="8" fill="#15803d"/>` +
      `<rect x="10" y="5" width="100" height="220" fill="${COURT}"/>` +
      (extra && extra.under ? extra.under : '') +
      `<g stroke="${LINE}" stroke-width="2" fill="none">` +
      `<rect x="10" y="5" width="100" height="220"/>` +
      `<line x1="10" y1="80" x2="110" y2="80"/><line x1="10" y1="150" x2="110" y2="150"/>` +
      `<line x1="60" y1="5" x2="60" y2="80"/><line x1="60" y1="150" x2="60" y2="225"/></g>` +
      `<line x1="4" y1="115" x2="116" y2="115" stroke="${LINE}" stroke-width="3" stroke-dasharray="4 3"/>` +
      (extra && extra.over ? extra.over : '')
    );
  }

  const ball = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="7" fill="#d9f03c" stroke="#fff" stroke-width="1.5"/>`;

  const drawYear = (year) =>
    base({
      under: `<rect x="10" y="80" width="100" height="70" fill="${HI}" opacity="0.35"/>`,
      over: `<text x="60" y="124" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="26" text-anchor="middle">${year}</text>`
    });

  const DRAW = {
    kitchen: () =>
      base({
        under: `<rect x="10" y="80" width="100" height="35" fill="${HI}" opacity="0.6"/><rect x="10" y="115" width="100" height="35" fill="${HI}" opacity="0.6"/>`
      }),
    serving: () =>
      base({
        under: `<rect x="10" y="5" width="50" height="75" fill="${HI}" opacity="0.55"/>`,
        over:
          `<path d="M88 214 L38 44" stroke="${HI}" stroke-width="3" stroke-dasharray="6 4" fill="none"/>` +
          `<path d="M38 44 l-2 12 m2 -12 l10 6" stroke="${HI}" stroke-width="3" fill="none"/>` +
          ball(88, 214)
      }),
    lines: () =>
      base({
        over:
          `<rect x="10" y="5" width="100" height="220" fill="none" stroke="${HI}" stroke-width="4"/>` +
          ball(110, 60)
      }),
    // The rally path ends on a cross: play stops at the fault.
    faults: () =>
      base({
        over:
          `<path d="M38 205 L84 40" stroke="${HI}" stroke-width="3" stroke-dasharray="6 4" fill="none"/>` +
          ball(84, 40) +
          `<g stroke="#ef4444" stroke-width="5" stroke-linecap="round">` +
          `<line x1="70" y1="58" x2="98" y2="86"/><line x1="98" y1="58" x2="70" y2="86"/></g>`
      }),
    ball: () =>
      `<rect x="0" y="0" width="120" height="230" rx="8" fill="#15803d"/>` +
      `<circle cx="60" cy="115" r="46" fill="#d9f03c" stroke="#fff" stroke-width="2"/>` +
      `<g fill="#15803d">` +
      [
        [60, 85], [60, 145], [30, 115], [90, 115], [60, 115],
        [40, 95], [80, 95], [40, 135], [80, 135]
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
        .join('') +
      `</g>`,
    paddle: () =>
      `<rect x="0" y="0" width="120" height="230" rx="8" fill="#15803d"/>` +
      `<rect x="22" y="20" width="76" height="120" rx="30" fill="${COURT}" stroke="${HI}" stroke-width="5"/>` +
      `<rect x="51" y="138" width="18" height="74" rx="6" fill="#0f172a" stroke="#fff" stroke-width="1.5"/>`,
    court: () =>
      base({
        over:
          `<g fill="${HI}" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="11" text-anchor="middle">` +
          `<text x="60" y="200">20 ft</text><text x="60" y="63">7 ft</text>` +
          `<text x="36" y="118" transform="rotate(-90 36 118)">44 ft</text></g>`
      }),
    rally: () =>
      base({
        over:
          `<path d="M38 205 L84 40 L44 190" stroke="${HI}" stroke-width="3" stroke-dasharray="6 4" fill="none"/>` +
          ball(44, 190)
      }),
    changes: () => drawYear('2026'),
    changes2027: () => drawYear('2027')
  };

  // Doubles: three numbers. Singles: two numbers (no server number).
  const SCORE_CAPTIONS = {
    en: { doubles: 'server · receiver · server #', singles: 'server · receiver' },
    fr: { doubles: 'service · retour · n° service', singles: 'service · retour' }
  };

  // One line per number, large enough to read on a phone.
  function scoreboard(lang, singles) {
    const captions = SCORE_CAPTIONS[lang === 'fr' ? 'fr' : 'en'];
    const rows = (singles ? captions.singles : captions.doubles).split(' · ');
    const numbers = singles ? ['7', '4'] : ['7', '4', '2'];
    return (
      `<rect x="0" y="0" width="120" height="${40 + rows.length * 32}" rx="8" fill="#0f172a"/>` +
      rows
        .map((row, i) =>
          `<text x="14" y="${44 + i * 32}" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="24">${numbers[i]}</text>` +
          `<text x="36" y="${42 + i * 32}" fill="${HI}" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="15">${row}</text>`
        )
        .join('')
    );
  }

  // Questions of the score theme that are not about the score itself
  // (time-outs, being ready) must not get a scoreboard.
  function aboutScore(question) {
    return typeof question !== 'string' || /scor|point|marqu/i.test(question);
  }

  function topicFor(tags) {
    const list = Array.isArray(tags) ? tags.map((t) => String(t || '').trim()) : [];
    for (const [tag, topic] of TOPIC_BY_TAG) {
      if (list.includes(tag)) return topic;
    }
    return '';
  }

  const TOPICS = Object.keys(LABELS.en);

  // `override`: a question can name its drawing ("diagram": "ball") when the
  // one from its tags would not match it, e.g. a ball question in the
  // "Court & Equipment" theme. A singles-only score question gets the
  // two-number scoreboard.
  function svgFor(tags, lang, override, question) {
    let topic = typeof override === 'string' && TOPICS.includes(override) ? override : topicFor(tags);
    if (!topic) return '';
    if (topic === 'scoring' && !aboutScore(question)) return '';
    if (topic === 'scoring') {
      const list = Array.isArray(tags) ? tags.map(String) : [];
      if (list.includes('Singles') && !list.includes('Doubles')) topic = 'scoring-singles';
    }
    const labels = LABELS[lang === 'fr' ? 'fr' : 'en'];
    const body =
      topic === 'scoring' || topic === 'scoring-singles'
        ? scoreboard(lang, topic === 'scoring-singles')
        : DRAW[topic]();
    const height = topic === 'scoring' ? 136 : topic === 'scoring-singles' ? 104 : 230;
    return (
      `<svg class="wt-court-diagram" data-topic="${topic}" viewBox="0 0 120 ${height}" role="img" ` +
      `aria-label="${labels[topic]}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
    );
  }

  // ---- Question art -------------------------------------------------------
  // A neutral picture shown above the statement while the player thinks. It
  // names the theme and shows where on the court it happens, with no arrow,
  // number or "in/out" mark, so it never hints at the answer.
  const ART_TOPIC_BY_TAG = [
    // First: 2027 questions also carry their subject as a second tag.
    ['2027 Changes', 'changes2027'],
    ['Non-Volley Zone', 'kitchen'],
    ['Serving Rules', 'serving'],
    ['Line Calls', 'lines'],
    ['Faults & Dead Ball', 'faults'],
    ['Score & Readiness', 'scoring'],
    ['The Net', 'net'],
    ['Rally Situations', 'rally'],
    ['Court & Equipment', 'court'],
    ['Player Conduct & Apparel', 'conduct'],
    ['2026 Changes', 'changes']
  ];

  const ART_LABELS = {
    en: {
      kitchen: 'The kitchen',
      serving: 'Serving',
      lines: 'Line calls',
      faults: 'Faults',
      scoring: 'Score',
      readiness: 'Before and between rallies',
      net: 'The net',
      rally: 'The rally',
      court: 'Court and equipment',
      conduct: 'Player conduct',
      changes: '2026 changes',
      changes2027: '2027 changes',
      ball: 'The ball',
      paddle: 'The paddle',
      rules: 'Rules'
    },
    fr: {
      kitchen: 'La cuisine',
      serving: 'Le service',
      lines: 'Les lignes',
      faults: 'Les fautes',
      scoring: 'Le score',
      readiness: 'Avant et entre les échanges',
      net: 'Le filet',
      rally: "L'échange",
      court: 'Terrain et matériel',
      conduct: 'Comportement',
      changes: 'Changements 2026',
      changes2027: 'Changements 2027',
      ball: 'La balle',
      paddle: 'La raquette',
      rules: 'Règles'
    }
  };

  // Side view of the court, lying flat: 5 units per foot, court x 5..225,
  // y 10..110, net at x 115, kitchen lines at x 80 and 150.
  function flatCourt(opts) {
    const o = opts || {};
    const lineColor = o.lines ? HI : LINE;
    const netColor = o.net ? HI : LINE;
    return (
      `<rect x="0" y="0" width="230" height="120" rx="10" fill="#15803d"/>` +
      `<rect x="5" y="10" width="220" height="100" fill="${COURT}"/>` +
      (o.kitchen
        ? `<rect x="80" y="10" width="70" height="100" fill="#facc15" opacity="0.92"/>`
        : '') +
      `<g stroke="${lineColor}" stroke-width="${o.lines ? 3 : 2}" fill="none">` +
      `<rect x="5" y="10" width="220" height="100"/>` +
      `<line x1="80" y1="10" x2="80" y2="110"/><line x1="150" y1="10" x2="150" y2="110"/>` +
      `<line x1="5" y1="60" x2="80" y2="60"/><line x1="150" y1="60" x2="225" y2="60"/></g>` +
      `<line x1="115" y1="3" x2="115" y2="117" stroke="${netColor}" stroke-width="${o.net ? 5 : 3}" stroke-dasharray="4 3"/>` +
      (o.over || '')
    );
  }

  const flatYear = (year) =>
    flatCourt({
      over: `<text x="115" y="72" fill="#fff" stroke="${COURT}" stroke-width="4" paint-order="stroke" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="30" text-anchor="middle">${year}</text>`
    });

  const ART = {
    kitchen: () => flatCourt({ kitchen: true }),
    serving: () => flatCourt({ over: ball(14, 86) }),
    lines: () => flatCourt({ lines: true }),
    faults: () => flatCourt({ net: true }),
    net: () => flatCourt({ net: true }),
    rally: () => flatCourt({ over: ball(115, 34) }),
    court: () => flatCourt(),
    readiness: () => flatCourt(),
    conduct: () => flatCourt(),
    rules: () => flatCourt(),
    changes: () => flatYear('2026'),
    changes2027: () => flatYear('2027'),
    scoring: () =>
      `<rect x="0" y="0" width="230" height="120" rx="10" fill="#15803d"/>` +
      `<rect x="45" y="22" width="140" height="76" rx="10" fill="#0f172a"/>` +
      `<text x="115" y="72" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="30" text-anchor="middle">? - ? - ?</text>`,
    ball: () =>
      `<rect x="0" y="0" width="230" height="120" rx="10" fill="#15803d"/>` +
      `<circle cx="115" cy="60" r="42" fill="#d9f03c" stroke="#fff" stroke-width="2"/>` +
      `<g fill="#15803d">` +
      [[115, 32], [115, 88], [87, 60], [143, 60], [115, 60], [96, 41], [134, 41], [96, 79], [134, 79]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5"/>`)
        .join('') +
      `</g>`,
    paddle: () =>
      `<rect x="0" y="0" width="230" height="120" rx="10" fill="#15803d"/>` +
      `<rect x="40" y="22" width="110" height="76" rx="28" fill="${COURT}" stroke="${HI}" stroke-width="5"/>` +
      `<rect x="148" y="51" width="50" height="18" rx="6" fill="#0f172a" stroke="#fff" stroke-width="1.5"/>`
  };

  const ART_TOPICS = Object.keys(ART);

  function artTopicFor(tags, override) {
    if (override === 'ball' || override === 'paddle') return override;
    const list = Array.isArray(tags) ? tags.map(String) : [];
    for (const [tag, topic] of ART_TOPIC_BY_TAG) {
      if (list.includes(tag)) return topic;
    }
    return 'rules';
  }

  // Returns a <figure> with the picture and the theme name. The picture is
  // decorative (the caption carries the meaning for screen readers).
  function questionArt(tags, lang, override, question) {
    let topic = artTopicFor(tags, override);
    if (topic === 'scoring' && !aboutScore(question)) topic = 'readiness';
    const draw = ART[topic] || ART.rules;
    const labels = ART_LABELS[lang === 'fr' ? 'fr' : 'en'];
    const label = labels[topic] || labels.rules;
    return (
      `<figure class="wt-q-art" data-topic="${topic}">` +
      `<svg class="wt-q-art__img" viewBox="0 0 230 120" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${draw()}</svg>` +
      `<figcaption class="wt-q-art__label">${label}</figcaption>` +
      `</figure>`
    );
  }

  window.WT_Court = {
    topicFor,
    svgFor,
    TOPIC_BY_TAG,
    TOPICS,
    artTopicFor,
    questionArt,
    ART_TOPICS
  };
})();
