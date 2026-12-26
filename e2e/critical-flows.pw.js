const { test, expect } = require('@playwright/test');

// Secondary choices of the home page sit in a sheet: open it when it is there.
async function openMore(page) {
  const toggle = page.locator('.wt-more-toggle');
  if (!(await toggle.isVisible())) return;
  if (await page.locator('#wt-more:popover-open').count()) return;
  await expect(toggle).toBeEnabled({ timeout: 15000 });
  await toggle.click();
}

// Waits for the home page first, for tests that have just loaded it.
async function openHomeMore(page) {
  await expect(page.locator('.wt-more-toggle')).toBeEnabled({ timeout: 15000 });
  await openMore(page);
}

async function startFreshRun(page, path = '/') {
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await openHomeMore(page);
  await page
    .getByRole('button', {
      name: path === '/fr.html' ? 'Partie rapide' : 'Quick game',
      exact: true
    })
    .click({ timeout: 15000 });

  const modalStart = page.locator('[data-action="start-run"]');
  if (await modalStart.isVisible().catch(() => false)) {
    await modalStart.click();
  }

  await expect(page.locator('[data-action="answer-true"]')).toBeVisible({
    timeout: 15000
  });
}

test('RUN shows feedback, explanation, and a reliable next action', async ({
  page
}) => {
  await startFreshRun(page);

  await page.locator('[data-action="answer-true"]').click();
  await expect(page.locator('.wt-feedback')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('.wt-explanation')).toBeVisible();
  await expect(page.locator('[data-action="continue"]')).toBeVisible();

  await page.locator('[data-action="continue"]').click();
  await expect(page.locator('[data-action="answer-true"]')).toBeVisible({
    timeout: 10000
  });
});

test('French RUN keeps the same answer and feedback contract', async ({
  page
}) => {
  await startFreshRun(page, '/fr.html');

  await page.locator('[data-action="answer-false"]').click();
  await expect(page.locator('.wt-feedback')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-action="continue"]')).toBeVisible();
  await page.locator('[data-action="continue"]').click();
  await expect(page.locator('[data-action="answer-false"]')).toBeVisible({
    timeout: 10000
  });
});

test('success page creates a valid local unlock code', async ({ page }) => {
  await page.goto('/success.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#code')).toHaveText(/^PRQ-\d{4}-\d{4}$/);
});

test('first challenge, second free CTA and daily question have distinct scores and events', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.clock.setFixedTime(new Date('2026-11-17T18:00:00Z'));
  await page.addInitScript(() => {
    window.pilotEvents = [];
    window.goatcounter = {
      count: (event) => window.pilotEvents.push(event.path)
    };
  });
  await page.goto('/fr.html?wt-source=coach-pilote-fr');
  await openHomeMore(page);
  await page
    .getByRole('button', { name: 'Partie rapide', exact: true })
    .click();
  for (const choice of ['false', 'true', 'false', 'false', 'true']) {
    await page.locator(`[data-action="answer-${choice}"]`).click();
    await expect(page.locator('.wt-feedback--ok')).toBeVisible();
    await page.locator('button[data-action="continue"]').click();
  }
  await expect(page.locator('.wt-end-score__value')).toHaveText('6');
  await expect(
    page.getByText('5/5 bonnes réponses', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Jouer ma 2ᵉ partie gratuite' })
  ).toBeVisible();
  expect(
    (await page.evaluate(() => window.pilotEvents)).some(
      (path) =>
        path.includes('event/run-complete/run/free-run-1/') &&
        path.includes('src-coach-pilote-fr')
    )
  ).toBe(true);

  await page.clock.setFixedTime(new Date('2026-11-18T18:00:00Z'));
  await page.reload();
  // 4.3.85: the question of the day is a card on the home.
  const question = page.locator(
    '.wt-daily-card [data-action="open-daily-question"]'
  );
  await expect(question).toHaveText('Répondre');
  await openHomeMore(page);
  await question.click();
  const readRuns = () =>
    page.evaluate(
      () =>
        JSON.parse(localStorage.getItem(window.WT_CONFIG.storage.storageKey))
          .runs
    );
  const before = await readRuns();
  await page.locator('[data-action="daily-question-true"]').click();
  await expect(
    page.getByText('Revenez demain pour une nouvelle question.')
  ).toBeVisible();
  expect(await readRuns()).toEqual(before);
  expect(
    (await page.evaluate(() => window.pilotEvents)).filter((path) =>
      path.includes('event/return-after-play/day-1/')
    )
  ).toHaveLength(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.wt-more-toggle')).toBeFocused();
  // The card now says the day is done and starts the series.
  await expect(question).toHaveText('Revoir la réponse');
  await expect(page.locator('.wt-daily-card')).toContainText('Série de 1 jour');
  await page.reload();
  await openHomeMore(page);
  await question.click();
  await expect(
    page.getByText('Revenez demain pour une nouvelle question.')
  ).toBeVisible();
  expect(
    (await page.evaluate(() => window.pilotEvents)).filter((path) =>
      path.includes('event/return-after-play/')
    )
  ).toHaveLength(0);
});

test('free run end screen offers a visible way to share the score', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await startFreshRun(page);
  for (let i = 0; i < 15; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1000 })
      .catch(() => {});
  }
  await expect(page.locator('.wt-card--end')).toBeVisible();
  await expect(
    page
      .locator('[data-action="share-native"], [data-action="copy-share"]')
      .first()
  ).toBeVisible();
  // The Instagram kit and score card wait until the player is engaged (2+ games or score 3+).
  await expect(page.locator('.wt-card--end a[href*="share.html"]')).toHaveCount(
    0
  );
  await expect(page.locator('[data-action="share-card"]')).toHaveCount(0);
});

test('statement box keeps the verdict colour while the feedback is shown', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  await startFreshRun(page);
  await page.locator('[data-action="answer-true"]').click();
  await expect(page.locator('.wt-feedback--ok')).toBeVisible();
  await page.waitForTimeout(150);
  const heightEarly = (await page.locator('.wt-terms-box').boundingBox())
    .height;
  await page.waitForTimeout(1500);
  const heightLate = (await page.locator('.wt-terms-box').boundingBox()).height;
  expect(heightLate).toBe(heightEarly);
  await expect(page.locator('.wt-feedback--ok')).toBeVisible();
  // 4.3.84: the verdict is a pale green tint with a green border on the
  // white card, kept for as long as the feedback shows.
  await expect(page.locator('.wt-terms-box')).toHaveCSS(
    'background-color',
    'rgba(22, 163, 74, 0.1)'
  );
  await expect(page.locator('.wt-terms-box')).toHaveCSS(
    'border-top-width',
    '2px'
  );
});

test('end screen offers the score card and downloads it as an image', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  await startFreshRun(page);
  for (let i = 0; i < 8; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1500 })
      .catch(() => {});
  }
  const card = page.locator('[data-action="share-card"]');
  await expect(card).toBeVisible();
  const download = page.waitForEvent('download');
  await card.click();
  expect((await download).suggestedFilename()).toMatch(
    /^pickleball-score-\d+\.png$/
  );
});

test('rule explanation shows a court diagram for tagged questions', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await startFreshRun(page);
  await page.locator('[data-action="answer-true"]').click();
  // The drawing sits behind "Learn more" with the detail and the citation.
  await expect(page.locator('.wt-explanation .wt-court-diagram')).toBeHidden();
  const more = page.locator('[data-action="toggle-explanation-more"]');
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.wt-explanation .wt-court-diagram')).toBeVisible();
  await expect(page.locator('.wt-explanation__cite')).toBeVisible();
});

test('first free game shows every explanation even when all answers are wrong', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  await startFreshRun(page);
  await expect(page.locator('.wt-hud-metric--mistakes')).toHaveCount(0);
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-action="answer-false"]').click();
    await expect(page.locator('.wt-feedback--bad')).toBeVisible();
    await expect(page.locator('.wt-explanation')).toBeVisible();
    await page.locator('button[data-action="continue"]').click();
  }
  await expect(page.locator('.wt-card--end')).toBeVisible();
});

test('Rapid Fire: paddle, wave banner and life capsule', async ({ page }) => {
  test.setTimeout(90000);
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  // Open Rapid Fire right away: the button normally waits for two games.
  await page.route('**/app.bundle.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(/endAfterRuns:\s*2/, 'endAfterRuns: 0')
      .replace(/landingAfterRuns:\s*2/, 'landingAfterRuns: 0');
    await route.fulfill({ response, body });
  });
  // startFreshRun clears storage on every load, which would also wipe the game
  // state before the reload below: clear it once per tab instead.
  await page.addInitScript(() => {
    if (!window.sessionStorage.getItem('wt-e2e-cleared')) {
      window.localStorage.clear();
      window.sessionStorage.setItem('wt-e2e-cleared', '1');
    }
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await openHomeMore(page);
  await page
    .getByRole('button', { name: 'Quick game', exact: true })
    .click({ timeout: 15000 });
  await expect(page.locator('[data-action="answer-true"]')).toBeVisible({
    timeout: 15000
  });
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1500 })
      .catch(() => {});
  }
  await expect(page.locator('.wt-card--end')).toBeVisible();
  // Rapid Fire only uses questions already seen: mark a pool of them as seen.
  await page.evaluate(() => {
    for (const key of Object.keys(window.localStorage)) {
      try {
        const json = JSON.parse(window.localStorage.getItem(key));
        const holder =
          json &&
          (json.statsByItem
            ? json
            : json.data && json.data.statsByItem
              ? json.data
              : null);
        if (!holder) continue;
        for (let id = 1; id <= 14; id++) {
          holder.statsByItem[id] = Object.assign({}, holder.statsByItem[id], {
            seenCount: 1
          });
        }
        window.localStorage.setItem(key, JSON.stringify(json));
        return;
      } catch (_) {}
    }
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page
    .locator('[data-wt-secret="chest"]:visible')
    .first()
    .click({ timeout: 15000 });
  await page
    .locator('#modal [data-action="enter-secret-bonus"]')
    .click({ timeout: 8000 });
  await expect(page.locator('[data-wt-bonus-lane]')).toBeVisible({
    timeout: 8000
  });
  await page.waitForTimeout(800);
  await page.mouse.click(640, 330); // dismisses the start panel
  await expect(page.locator('[data-action="answer-true"]')).toBeVisible();

  let step = 0;
  const answer = async (name) => {
    step += 1;
    try {
      await page.locator(`[data-action="${name}"]`).click({ timeout: 4000 });
      await page.waitForTimeout(450); // answers are locked for a moment after each click
    } catch (error) {
      const text = (await page.locator('body').innerText())
        .replace(/\s+/g, ' ')
        .slice(0, 300);
      throw new Error(`answer ${step} (${name}) failed; page: ${text}`);
    }
  };
  // The paddle move lasts under half a second: check it right after the click.
  await page.locator('[data-action="answer-true"]').click();
  await expect(page.locator('.wt-rf-paddle.is-hit-left')).toBeVisible();
  await page.waitForTimeout(450);
  step += 1;
  await answer('answer-true');
  await answer('answer-false'); // one mistake
  await expect(page.locator('.wt-hud-metric--mistakes')).toContainText('1/3');
  for (let i = 0; i < 8; i++) await answer('answer-true');
  await expect(page.locator('.wt-rf-capsule')).toContainText('+1 LIFE');
  await expect(page.locator('.wt-hud-metric--mistakes')).toContainText('0/3');
});

test('newsletter signup: link, validation and Kit form post', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  const posts = [];
  await page.route(
    'https://app.kit.com/forms/10205105/subscriptions',
    async (route) => {
      posts.push(route.request().postData() || '');
      await route.fulfill({ status: 200, body: '' });
    }
  );
  await startFreshRun(page);
  for (let i = 0; i < 8; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1500 })
      .catch(() => {});
  }
  await page.locator('[data-action="open-newsletter"]').click();
  await page.locator('#wt-nl-email').fill('not-an-email');
  await page.locator('[data-action="confirm-newsletter"]').click();
  await expect(page.locator('#wt-nl-msg')).toContainText('valid email');
  expect(posts).toHaveLength(0);
  await page.locator('#wt-nl-email').fill('test@example.com');
  await page.locator('#wt-nl-first').fill('Marie');
  await page.locator('[data-action="confirm-newsletter"]').click();
  await expect(page.locator('#wt-nl-msg')).toContainText('check your inbox');
  expect(posts).toHaveLength(1);
  expect(posts[0]).toContain('email_address=test%40example.com');
  expect(posts[0]).toContain('first_name%5D=Marie');
});

test('French newsletter form posts the configured Kit fields (request intercepted)', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  const posts = [];
  await page.route(
    'https://app.kit.com/forms/10204850/subscriptions',
    async (route) => {
      posts.push(route.request().postData() || '');
      await route.fulfill({ status: 200, body: '' });
    }
  );
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto('/fr.html', { waitUntil: 'domcontentloaded' });
  await openHomeMore(page);
  await page
    .getByRole('button', { name: 'Partie rapide', exact: true })
    .click({ timeout: 15000 });
  for (let i = 0; i < 8; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1500 })
      .catch(() => {});
  }
  await page.locator('[data-action="open-newsletter"]').click();
  await page.locator('#wt-nl-email').fill('test@example.com');
  await page.locator('#wt-nl-first').fill('Marie');
  await page.locator('[data-action="confirm-newsletter"]').click();
  await expect(page.locator('#wt-nl-msg')).toContainText('boîte mail');
  expect(posts).toHaveLength(1);
  expect(posts[0]).toContain('email_address=test%40example.com');
  expect(posts[0]).toContain('fields%5Bfirst_name%5D=Marie');
});

test('newsletter link is hidden while no Kit form is configured', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  // Simulate an unconfigured English form by blanking its address in the bundle.
  await page.route('**/app.bundle.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /en:\s*"https:\/\/app\.kit\.com\/forms\/10205105\/subscriptions"/,
      'en: ""'
    );
    await route.fulfill({ response, body });
  });
  await startFreshRun(page);
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1500 })
      .catch(() => {});
  }
  await expect(page.locator('.wt-card--end')).toBeVisible();
  await expect(page.locator('[data-action="open-newsletter"]')).toHaveCount(0);
});

test('question statement is readable: text contrasts with its box', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await startFreshRun(page);
  const colors = await page.evaluate(() => {
    const box = getComputedStyle(document.querySelector('.wt-terms-box'));
    const word = getComputedStyle(document.querySelector('.wt-term-word'));
    return { background: box.backgroundColor, text: word.color };
  });
  expect(colors.background).not.toBe(colors.text);
  expect(colors.background).not.toBe('rgba(0, 0, 0, 0)');
  // 4.3.84: the statement is dark text on a white card, so the text must
  // never be white.
  expect(colors.text).not.toBe('rgb(255, 255, 255)');
});

test('four green bars activate double points and a mistake clears them', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.addInitScript(() => {
    window.comboTestEvents = [];
    window.goatcounter = {
      count: (event) => window.comboTestEvents.push(event)
    };
  });
  // Free runs are capped to a few questions; this flow needs a longer run,
  // so the cap is removed from the served config for this test only.
  await page.route('**/app.bundle.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /maxQuestionsByRun:\s*\{[^}]*\}/,
      'maxQuestionsByRun: {}'
    );
    await route.fulfill({ response, body });
  });
  await page.route('**/content.json', async (route) => {
    const response = await route.fetch();
    const content = await response.json();
    content.items.forEach((item) => {
      item.correctAnswer = true;
    });
    await route.fulfill({ json: content });
  });
  await startFreshRun(page);
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-action="answer-true"]').click();
    await expect(page.locator('.wt-feedback--ok')).toBeVisible();
    await page.locator('button[data-action="continue"]').click();
    await expect(page.locator('[data-action="answer-true"]')).toBeVisible();
  }
  await expect(page.locator('.wt-momentum__seg--on')).toHaveCount(4);
  await expect(page.locator('.wt-momentum__combo')).toHaveText('×2');
  await expect(page.locator('.wt-hud-metric--score')).toContainText('6');
  const comboEvents = await page.evaluate(() =>
    window.comboTestEvents.filter((event) =>
      event.path.includes('event/combo-unlocked')
    )
  );
  expect(comboEvents).toHaveLength(1);
  expect(comboEvents[0].title).toContain('threshold=4');
  await page.locator('[data-action="answer-false"]').click();
  await expect(page.locator('.wt-feedback--bad')).toBeVisible();
  await expect(page.locator('.wt-momentum__seg--on')).toHaveCount(0);
  await expect(page.locator('.wt-momentum__combo')).toHaveCount(0);
  await page.locator('button[data-action="continue"]').click();
  await page.locator('[data-action="answer-true"]').click();
  await expect(page.locator('.wt-feedback--ok')).toBeVisible();
  await expect(page.locator('.wt-hud-metric--score')).toContainText('7');
  await page.locator('button[data-action="continue"]').click();
  await page.locator('[data-action="answer-false"]').click();
  await expect(page.locator('.wt-feedback--bad')).toBeVisible();
  await page.locator('button[data-action="continue"]').click();
  await page.locator('[data-action="answer-false"]').click();
  // The mistake that ends the game keeps its explanation until Next.
  await expect(page.locator('.wt-feedback--bad')).toBeVisible();
  await expect(page.locator('.wt-explanation')).toBeVisible();
  await page.waitForTimeout(2500);
  await expect(page.locator('.wt-card--end')).toHaveCount(0);
  await page.locator('button[data-action="continue"]').click();
  await expect(page.locator('.wt-card--end')).toBeVisible({ timeout: 15000 });
  const completeEvents = await page.evaluate(() =>
    window.comboTestEvents.filter((event) =>
      event.path.includes('event/run-complete')
    )
  );
  expect(completeEvents).toHaveLength(1);
  expect(completeEvents[0].path).toContain('/combo-reached/');
  expect(completeEvents[0].title).toContain('combo_activations=1');
  expect(completeEvents[0].title).toContain('bonus_points=1');
  expect(completeEvents[0].title).toContain('max_correct_streak=5');
  await page.locator('.wt-card--end [data-action="start-run"]').click();
  const replayEvents = await page.evaluate(() =>
    window.comboTestEvents.filter((event) =>
      event.path.includes('event/second-run-return')
    )
  );
  expect(replayEvents).toHaveLength(1);
  expect(replayEvents[0].path).toContain('/combo-reached/');
});

test('French version links to the rules guide of bonjourpickleball.fr, English does not', async ({
  page
}) => {
  await page.route('https://gc.zgo.at/**', (route) => route.abort());
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto('/fr.html', { waitUntil: 'domcontentloaded' });
  await expect(
    page.locator(
      '#wt-rules-guide-link[href^="https://www.bonjourpickleball.fr/regles/"]'
    )
  ).toHaveCount(1);
  await openHomeMore(page);
  await page
    .getByRole('button', { name: 'Partie rapide', exact: true })
    .click({ timeout: 15000 });
  await page.locator('[data-action="answer-true"]').click({ timeout: 5000 });
  await expect(
    page.locator(
      '.wt-explanation a[href^="https://www.bonjourpickleball.fr/regles/questions/"][rel~="noopener"]'
    )
  ).toHaveCount(1);
  for (let i = 0; i < 10; i++) {
    if (await page.locator('.wt-card--end').isVisible()) break;
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 1500 })
      .catch(() => {});
    await page
      .locator('[data-action="answer-true"]')
      .click({ timeout: 2000 })
      .catch(() => {});
  }
  await expect(
    page.locator(
      '.wt-card--end a[href^="https://www.bonjourpickleball.fr/regles/?utm_source=pickleballrulesquiz"]'
    )
  ).toHaveCount(1);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#wt-rules-guide-link')).toHaveCount(0);
  await expect(
    page.locator('a[href*="bonjourpickleball.fr/regles"]')
  ).toHaveCount(0);
});

test('feedback flourishes: floating plus, streak banner and ball, none with reduced motion', async ({
  browser
}) => {
  const makePage = async (reducedMotion) => {
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:4173',
      reducedMotion: reducedMotion ? 'reduce' : 'no-preference'
    });
    const page = await context.newPage();
    await page.route('https://gc.zgo.at/**', (route) => route.abort());
    await page.route('**/content.json', async (route) => {
      const response = await route.fetch();
      const content = await response.json();
      content.items.forEach((item) => {
        item.correctAnswer = true;
      });
      await route.fulfill({ json: content });
    });
    return { context, page };
  };

  const { context, page } = await makePage(false);
  await startFreshRun(page);
  await page.locator('[data-action="answer-true"]').click({ timeout: 5000 });
  await expect(page.locator('.wt-fx-layer .wt-fx-plus')).toHaveCount(1);
  await expect(page.locator('.wt-fx-layer .wt-fx-ball--ok')).toHaveCount(1);
  for (let i = 0; i < 2; i++) {
    await page
      .locator('button[data-action="continue"]')
      .click({ timeout: 4000 });
    await page.locator('[data-action="answer-true"]').click({ timeout: 4000 });
  }
  await expect(page.locator('.wt-fx-layer .wt-fx-streak')).toHaveCount(1);
  await context.close();

  const reduced = await makePage(true);
  await startFreshRun(reduced.page);
  await reduced.page
    .locator('[data-action="answer-true"]')
    .click({ timeout: 5000 });
  await expect(reduced.page.locator('.wt-feedback')).toBeVisible();
  await expect(reduced.page.locator('.wt-fx-layer')).toHaveCount(0);
  await reduced.context.close();
});

test('learning path: a perfect first lesson, then the exam opens the next level', async ({
  page
}) => {
  test.setTimeout(60000);
  const content = require('../content.json');
  const answers = new Map(
    content.items.map((it) => [
      String(it.i18n.en.question).trim(),
      it.correctAnswer === true
    ])
  );
  async function answerRight() {
    const question = (
      await page.locator('#wt-question-text').textContent()
    ).trim();
    expect(answers.has(question)).toBe(true);
    const right = answers.get(question);
    await page.locator(`[data-action="path-answer-${right}"]`).click();
  }

  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await openHomeMore(page);
  const openPath = page.locator('[data-action="path-open"]').first();
  await expect(openPath).toBeEnabled({ timeout: 15000 });
  await openPath.click();
  await expect(page.locator('#app')).toContainText(
    'Learn the rules in 3 levels'
  );

  // First lesson: opens with a True question, and a perfect run shows 3 stars.
  await page
    .locator('[data-path-lesson="beginner:score-and-readiness-1"]')
    .click();
  const firstQuestion = (
    await page.locator('#wt-question-text').textContent()
  ).trim();
  expect(answers.get(firstQuestion)).toBe(true);
  while (await page.locator('[data-action="path-answer-true"]').isVisible()) {
    await answerRight();
    await expect(page.locator('.wt-feedback--ok')).toBeVisible();
    await page.locator('[data-action="path-next"]').click();
  }
  await expect(page.locator('#app')).toContainText('Perfect lesson');
  await expect(page.locator('#app')).toContainText('Stars: 3 of 3');
  await expect(page.locator('[data-action="path-next-lesson"]')).toBeVisible();

  await page.locator('[data-action="path-home"]').first().click();
  await expect(
    page.locator('[data-path-lesson="beginner:score-and-readiness-1"]')
  ).toContainText('7/7');

  // Level exam: passing it offers to start the next level right away.
  await page.locator('[data-path-level="beginner"]').click();
  for (let i = 0; i < 20; i += 1) {
    await expect(page.locator('.wt-path-quiz__counter')).toHaveText(
      `Question ${i + 1} of 20`
    );
    await answerRight();
  }
  await expect(page.locator('#app')).toContainText(
    'You passed the Beginner level'
  );
  await expect(page.locator('#app')).toContainText(
    'Intermediate is now open, and its first lesson is free.'
  );
  await page.getByRole('button', { name: 'Start Intermediate' }).click();
  await expect(page.locator('.wt-path-quiz__context')).toContainText(
    'Intermediate'
  );
  await expect(page.locator('[data-action="path-answer-true"]')).toBeVisible();
});

test('learning path: a lesson left midway resumes from the home page', async ({
  page
}) => {
  test.setTimeout(60000);
  const content = require('../content.json');
  const answers = new Map(
    content.items.map((it) => [
      String(it.i18n.en.question).trim(),
      it.correctAnswer === true
    ])
  );

  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await openHomeMore(page);
  const openPath = page.locator('[data-action="path-open"]').first();
  await expect(openPath).toBeEnabled({ timeout: 15000 });
  await openPath.click();

  // The level shows its progress and the lesson to do next.
  await expect(page.locator('#app')).toContainText('Lessons done: 0 of');
  const firstLesson = page.locator(
    '[data-path-lesson="beginner:score-and-readiness-1"]'
  );
  await expect(firstLesson).toHaveClass(/is-next/);

  await firstLesson.click();
  for (let i = 0; i < 2; i += 1) {
    const question = (
      await page.locator('#wt-question-text').textContent()
    ).trim();
    await page
      .locator(`[data-action="path-answer-${answers.get(question)}"]`)
      .click();
    await page.locator('[data-action="path-next"]').click();
  }

  // Leaving keeps the lesson: no warning, and the row offers to resume.
  await page.locator('[data-action="path-home"]').first().click();
  await expect(firstLesson).toContainText('Resume · 2/7');

  await page.locator('[data-action="go-home"]').first().click();
  const continuePath = page.locator('[data-action="path-continue"]');
  await expect(continuePath).toHaveText('Continue the Beginner level');
  await continuePath.click();
  await expect(page.locator('.wt-path-quiz__counter')).toHaveText(
    'Question 3 of 7'
  );
});

// Writes the learning path straight into the saved game, then reloads.
async function seedLearningPath(page, path, learningPath) {
  await page.addInitScript(() => {
    if (!window.sessionStorage.getItem('wt-e2e-cleared')) {
      window.localStorage.clear();
      window.sessionStorage.setItem('wt-e2e-cleared', '1');
    }
  });
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-action="path-open"]').first()).toBeEnabled({
    timeout: 15000
  });
  await page.evaluate((lp) => {
    const key = window.WT_CONFIG.storage.storageKey;
    const json = JSON.parse(window.localStorage.getItem(key));
    const holder = json && json.data ? json.data : json;
    holder.learningPath = lp;
    window.localStorage.setItem(key, JSON.stringify(json));
  }, learningPath);
  await page.reload({ waitUntil: 'domcontentloaded' });
}

function passedLevel(correct) {
  return {
    examAttempts: 1,
    bestExamCorrect: correct,
    examTotal: 20,
    examPassedAt: Date.UTC(2026, 11, 17, 12)
  };
}

test('learning path: the certificate fits a phone and shows the typed name', async ({
  page
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await seedLearningPath(page, '/fr.html', {
    lessons: {},
    levels: {
      beginner: passedLevel(18),
      intermediate: passedLevel(17),
      advanced: passedLevel(19)
    }
  });
  await openHomeMore(page);
  await page.locator('[data-action="path-open"]').first().click();
  await expect(page.locator('#app')).toContainText(
    'Les 3 niveaux sont réussis. Votre certificat est prêt.'
  );
  await page.locator('[data-action="path-certificate"]').click();

  const cert = page.locator('.wt-path-cert');
  await expect(cert).toContainText(
    'a réussi les 3 niveaux : Débutant, Intermédiaire et Avancé.'
  );
  await expect(cert).toContainText('Examen Avancé : 19/20');
  await expect(cert).toContainText('17 décembre 2026');

  await page.locator('#wt-path-cert-input').fill('Caroline Stromboni-Duval');
  await expect(page.locator('#wt-path-cert-name')).toHaveText(
    'Caroline Stromboni-Duval'
  );

  // Nothing sticks out sideways on a narrow phone.
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const box = await cert.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(360);

  // The name is kept after leaving and coming back.
  await page.locator('[data-action="path-home"]').first().click();
  await page.locator('[data-action="path-certificate"]').click();
  await expect(page.locator('#wt-path-cert-input')).toHaveValue(
    'Caroline Stromboni-Duval'
  );
});

test('learning path: full access from the path speaks about the levels, in French prices', async ({
  page
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await seedLearningPath(page, '/fr.html', {
    lessons: {},
    levels: { beginner: passedLevel(18) }
  });
  await expect(page.locator('.wt-branding-name').first()).toHaveText(
    'Défi des règles du pickleball'
  );
  await openHomeMore(page);
  await page.locator('[data-action="path-open"]').first().click();
  const intermediate = page.locator('details.wt-path-level').filter({
    has: page.locator('.wt-path-level__name', { hasText: 'Intermédiaire' })
  });
  if (!(await intermediate.evaluate((el) => el.open))) {
    await intermediate.locator('summary').click();
  }
  await intermediate
    .locator('button.wt-btn[data-action="open-paywall"]')
    .click();

  const app = page.locator('#app');
  await expect(app).toContainText('Allez au bout des 3 niveaux.');
  await expect(app).toContainText(
    'Les 3 niveaux en entier, examens et certificat compris'
  );
  await expect(app).not.toContainText('$4.99');
  await expect(app).not.toContainText('$6.99');
  await expect(app).toContainText(/[46],99\s\$/);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);

  // "Pas maintenant" goes back to the levels.
  await page.locator('[data-action="go-home"]').first().click();
  await expect(app).toContainText('Intermédiaire');
  await expect(page.locator('.wt-path-levels')).toBeVisible();
});

test('Rapid Fire button names its mode next to the token counter, on a phone', async ({
  page
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route('**/app.bundle.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /landingAfterRuns:\s*2/,
      'landingAfterRuns: 0'
    );
    await route.fulfill({ response, body });
  });
  await page.addInitScript(() => {
    if (!window.sessionStorage.getItem('wt-e2e-cleared')) {
      window.localStorage.clear();
      window.sessionStorage.setItem('wt-e2e-cleared', '1');
    }
  });
  await page.goto('/fr.html', { waitUntil: 'domcontentloaded' });
  const chest = page.locator('.wt-landing-hero [data-wt-secret="chest"]');
  await expect(chest).toBeVisible({ timeout: 15000 });
  // The counter shows once a game has been finished.
  await page.evaluate(() => {
    const key = window.WT_CONFIG.storage.storageKey;
    const json = JSON.parse(window.localStorage.getItem(key));
    const holder = json && json.data ? json.data : json;
    holder.counters = Object.assign({}, holder.counters, { runCompletes: 1 });
    window.localStorage.setItem(key, JSON.stringify(json));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(chest.locator('.wt-btn-icon__counter')).toBeVisible({
    timeout: 15000
  });
  {
    const label = chest.locator('.wt-btn-icon__label');
    await expect(label).toHaveText('Mode Rapide');
    const labelBox = await label.boundingBox();
    expect(labelBox.x).toBeGreaterThanOrEqual(0);
    expect(labelBox.x + labelBox.width).toBeLessThanOrEqual(360);
    const brandBox = await page
      .locator('.wt-landing-hero .wt-branding-name')
      .boundingBox();
    const apart =
      brandBox.x + brandBox.width <= labelBox.x ||
      brandBox.y + brandBox.height <= labelBox.y ||
      labelBox.y + labelBox.height <= brandBox.y;
    expect(apart).toBe(true);
  }
});

test('exam ignores double taps and asks before browser Back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fr.html');
  await openHomeMore(page);
  await page.locator('[data-action="path-open"]').first().click();
  await page.locator('[data-action="path-placement"]').click();
  await page.locator('[data-action="path-answer-true"]').dblclick({ delay: 55 });
  const counter = page.locator('.wt-path-quiz__counter');
  await expect(counter).toHaveText('Question 2 sur 20');
  const messages = [];
  page.on('dialog', async d => {
    messages.push(d.message());
    if (messages.length === 1) await d.dismiss();
    else await d.accept();
  });
  await page.goBack();
  await expect.poll(() => messages.length).toBe(1);
  await expect(counter).toHaveText('Question 2 sur 20');
  await page.goBack();
  await expect(page.locator('[data-action="path-continue"]')).toBeVisible();
  expect(messages).toHaveLength(2);
});

test('small phone supports both actions, independent lessons and mistake review', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/fr.html');
  const action = name => page.locator('[data-action="' + name + '"]').first();
  await openHomeMore(page);
  await expect(action('start-run')).toBeInViewport({ ratio: 1 });
  await page.locator('.wt-more__close').click();
  await action('path-continue').click();
  await expect(action('path-answer-true')).toBeInViewport({ ratio: 1 });
  await action('path-answer-false').click();
  await action('path-home').click();
  await page.locator('[data-action="path-start-lesson"]').nth(1).click();
  await action('path-answer-true').click();
  await page.reload();
  await openHomeMore(page);
  await action('path-open').click();
  await expect(page.locator('.wt-path-lesson.is-resume')).toHaveCount(2);
  await action('path-start-lesson').click();
  await expect(page.locator('.wt-path-quiz__counter')).toHaveText('Question 2 sur 7');
  for (let i = 0; i < 6; i++) {
    await action('path-answer-true').click();
    await action('path-next').click();
  }
  await expect(page.locator('.wt-breakdown')).toBeVisible();
  const summary = await page.locator('.wt-path-result__line').innerText();
  const progress = () => page.evaluate(() =>
    JSON.parse(localStorage.getItem(window.WT_CONFIG.storage.storageKey)).learningPath
  );
  const saved = await progress();
  expect(saved.lessons['beginner:score-and-readiness-1']).toBeTruthy();
  await action('path-review').click();
  await expect(page.locator('[data-wt-path-kind="review"]')).toBeVisible();
  for (let i = 0; i < 7 && await action('path-answer-true').isVisible(); i++) {
    await action('path-answer-true').click();
    await action('path-next').click();
  }
  await expect(page.locator('.wt-path-result__line')).not.toHaveText(summary);
  await action('path-home').click();
  expect(await progress()).toEqual(saved);
  await expect(page.locator('.wt-path-lesson.is-resume')).toHaveCount(1);
});

test('intro price begins on opening, expires once and stays expired', async ({ page }) => {
  await page.clock.install();
  await page.goto('/fr.html');
  const offer = page.locator('.wt-road-offer');
  await expect(offer).toContainText('4,99 $ US pendant 15 min, puis 6,99 $ US');
  await page.clock.fastForward('16:00');
  await openHomeMore(page);
  await offer.locator('button').click();
  await expect(page.locator('[data-action="checkout-early"]')).toContainText('4,99');
  await page.clock.fastForward('15:02');
  await expect(page.locator('[data-action="checkout-standard"]')).toContainText('6,99');
  await page.reload();
  await expect(offer).toContainText('6,99');
  await expect(offer).not.toContainText('4,99');
});

test('answer screen exposes question and streak to assistive technology', async ({ page }) => {
  const AxeBuilder = require('@axe-core/playwright').default;
  await startFreshRun(page, '/fr.html');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.wt-momentum')).toHaveAttribute('aria-valuenow', '0');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter(v => ['critical', 'serious'].includes(v.impact))).toEqual([]);
});

const duelAction = (page, name) => page.locator('[data-action="path-' + name + '"]').first();

async function playFriendRound(page, lang, rightCount) {
  const all = require('../content.json').items;
  const ids = [];
  for (let i = 0; i < 5; i++) {
    const text = (await page.locator('#wt-question-text').innerText()).trim();
    const item = all.find(it => it.i18n[lang].question.trim() === text);
    expect(item.tags).toContain('Easy');
    ids.push(item.id);
    const pick = i < rightCount ? item.correctAnswer : !item.correctAnswer;
    await duelAction(page, 'answer-' + pick).click();
    await duelAction(page, 'next').click();
  }
  expect(new Set(ids).size).toBe(5);
  return ids;
}


test('anonymous history tracks two friends, first scores, offline retry, notification and rematch', async ({browser}) => {
  test.setTimeout(65000);
  const { DatabaseSync } = require('node:sqlite');
  const worker = require('../duels/worker.js').default;
  const db = new DatabaseSync(':memory:');
  db.exec(require('node:fs').readFileSync(require.resolve('../duels/schema.sql'), 'utf8'));
  const env = { LOCAL: 'yes', DB: { prepare(sql) {
    const q = db.prepare(sql);
    return { bind: (...v) => ({run:()=>q.run(...v),first:()=>q.get(...v),all:()=>({results:q.all(...v)})}) };
  } } };
  const users = [];
  async function player() {
    const p=await browser.newPage({serviceWorkers:'block',viewport:{width:360,height:740}});
    users.push(p);
    await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>window.duelClipboard=value}}));
    await p.route('**/__duels/*',async route=>{
      const req=route.request();
      if (p.delayResult && req.url().endsWith('/finish')) return route.abort();
      const res=await worker.fetch(new Request(req.url().replace('/__duels/','/'),{
        method:'POST', headers:{origin:'http://127.0.0.1:4173','Content-Type':'application/json'},body:req.postData()
      }),env);
      await route.fulfill({status:res.status,contentType:'application/json',body:await res.text()});
    });
    return p;
  }
  try {
    const host=await player();
    await host.goto('/fr.html');
    await openMore(host);
    await duelAction(host,'duel-start').click();
    await host.locator('#wt-duel-name').fill('Carole');
    await playFriendRound(host,'fr',4);
    await duelAction(host,'duel-copy').click();
    await expect(host.locator('#wt-sync')).toContainText('Suivi activé');
    const url=await host.evaluate(()=>window.duelClipboard);
    expect(url).not.toContain('Carole');
    await openMore(host);
    await duelAction(host,'history').click();
    await expect(host.locator('.wt-match')).toContainText('En attente');
    await host.locator('[data-action="go-home"]').first().click();
    const one=await player();
    await one.goto(url);
    await duelAction(one,'duel-accept').click();
    await one.locator('#wt-duel-name').fill('Zoé');
    one.delayResult=true;
    await playFriendRound(one,'fr',2);
    await expect(one.locator('#wt-sync')).toContainText('en attente');
    one.delayResult=false;
    await one.evaluate(()=>window.dispatchEvent(new Event('online')));
    await expect(one.locator('#wt-sync')).toContainText('2/5');
    await openMore(one);
    await duelAction(one,'history').click();
    await expect(one.locator('.wt-match')).toContainText('Carole');
    const two=await player();
    await two.goto(url);
    await two.locator('[data-wt-locale-swap-to="en"]').click();
    await duelAction(two,'duel-accept').click();
    await playFriendRound(two,'en',5);
    await expect(two.locator('#wt-sync')).toContainText('5/5');
    await host.reload();
    await expect(duelAction(host,'history')).toContainText('(2)');
    await openMore(host);
    await duelAction(host,'history').click();
    await expect(host.locator('.wt-match li')).toHaveCount(2);
    await expect(host.locator('.wt-match')).toContainText('Zoé · 2/5');
    await expect(host.locator('.wt-match')).toContainText('Joueur anonyme · 5/5');
    await expect(host.locator('.wt-totals strong')).toHaveText(['1','0','1']);
    await expect(one.locator('.wt-match li')).toHaveCount(1);
    await duelAction(host,'match-copy').click();
    expect(await host.evaluate(()=>window.duelClipboard)).toBe(url);
    await host.locator('.wt-match [data-action="path-duel-start"]').click();
    await expect(host.locator('.wt-path-quiz__counter')).toHaveText('Question 1 sur 5');
    await one.goto(url);
    await duelAction(one,'duel-accept').click();
    await playFriendRound(one,'fr',5);
    await expect(one.locator('#wt-sync')).toContainText('2/5');
    expect(db.prepare('SELECT count(*) AS n FROM replies').get().n).toBe(2);
    await worker.scheduled({},{DB:env.DB});
    expect(db.prepare('SELECT count(*) AS n FROM challenges').get().n).toBe(1);
  } finally {await Promise.all(users.map(p=>p.close()));db.close();}
});

test('friends on separate devices play the same five questions across languages', async ({ page, browser }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/fr.html');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => { window.copiedDuel = text; } }
  }));
  await openMore(page);
  await duelAction(page, 'duel-start').click();
  const first = await playFriendRound(page, 'fr', 3);
  await duelAction(page, 'duel-copy').click();
  await expect(page.locator('#wt-duel-status')).toHaveText('Lien copié !');
  const link = await page.evaluate(() => window.copiedDuel);
  expect(new URL(link).searchParams.get('duel')).toBe('1-' + first.join('-') + '-3');
  expect(new URL(link).searchParams.get('match')).toMatch(/^[a-f0-9-]{36}$/);
  const other = await browser.newPage({ viewport: { width: 360, height: 640 } });
  try {
    await other.goto(link);
    await expect(other.locator('.wt-invite')).toContainText('3/5');
    await other.locator('[data-wt-locale-swap-to="en"]').click();
    await expect(other.locator('.wt-invite')).toContainText('Score to beat');
    await duelAction(other, 'duel-accept').click();
    expect(await playFriendRound(other, 'en', 4)).toEqual(first);
    await expect(other.locator('.wt-path-result__line')).toContainText('You 4/5 · Friend 3/5');
    await expect(other.locator('.wt-path-result h1')).toHaveText('You won!');
    await other.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('blocked'); } }
    }));
    await duelAction(other, 'duel-copy').click();
    await expect(other.locator('#wt-duel-link')).toBeVisible();
    expect(await other.locator('#wt-duel-link').inputValue()).toContain(first.join('-') + '-4');
  } finally { await other.close(); }
});

test('five distinct successes earn a lasting topic badge without using a run', async ({ page }) => {
  const logic = require('../logic/path-logic.js');
  const bank = require('../content.json').items;
  const ids = logic.getLevelItems(bank, 'beginner')
    .filter(i => logic.getPrimaryTheme(i) === 'Serving Rules').slice(0, 5).map(i => i.id);
  await page.goto('/fr.html?duel=1-' + ids.join('-') + '-5');
  await duelAction(page, 'duel-accept').click();
  const progress = () => page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem(window.WT_CONFIG.storage.storageKey));
    return [data.runs, data.learningPath, data.earlyPrice];
  });
  const before = await progress();
  await playFriendRound(page, 'fr', 5);
  await expect(page.locator('.wt-earned')).toContainText('Les règles du service');
  await expect(page.locator('.wt-path-result h1')).toHaveText('Égalité !');
  expect(await progress()).toEqual(before);
  await openMore(page);
  await duelAction(page, 'badges').click();
  await expect(page.locator('.wt-medal.is-earned')).toHaveCount(1);
  await duelAction(page, 'collection-back').click();
  await expect(duelAction(page, 'duel-share')).toBeVisible();
  await page.goto('/fr.html?duel=1-1-1-1-1-1-9');
  await expect(duelAction(page, 'badges')).toContainText('1 / 10');
  await expect(duelAction(page, 'duel-accept')).toHaveCount(0);
  await openMore(page);
  await duelAction(page, 'badges').click();
  await expect(page.locator('.wt-medal.is-earned')).toContainText('Les règles du service');
  await expect(page.locator('.wt-medal')).toHaveCount(10);
});

test('alerts ask only on a tap, allow disabling and link to the relevant result',async({page})=>{
  await page.setViewportSize({width:375,height:720});
  const events=[];
  const id='d8098aa7-789e-4c0b-b2aa-221a08370b19';
  await page.route('**/__duels/**',async route=>{
    const op=route.request().url().split('/__duels/')[1];
    events.push(op);
    const rows=[{id,mine:4,other:3,opponent:'Test',seq:4,created:Date.now(),played:Date.now(),sent:1,questions:'1-2-3-4-5'}];
    await route.fulfill({json:op==='history'?{rows}:{ok:true}});
  });
  await page.addInitScript(()=>{
    window.permissionsAsked=0;
    window.PushManager=class {};
    window.Notification={permission:'default',requestPermission:async()=>{
      window.permissionsAsked++;
      window.Notification.permission='granted';
      return 'granted';
    }};
    let sub=null;
    Object.defineProperty(navigator.serviceWorker,'ready',{value:Promise.resolve({
      pushManager:{getSubscription:async()=>sub,subscribe:async options=>{
        window.options=options;
        sub={toJSON:()=>({endpoint:'https://web.push.apple.com/test'}),unsubscribe:async()=>{sub=null;window.removed=true;return true;}};
        return sub;
      }}
    })});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}});
  });
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'duel-start').click();
  await playFriendRound(page,'fr',3);
  await expect(duelAction(page,'push-on')).toHaveCount(0);
  await duelAction(page,'duel-copy').click();
  await expect(duelAction(page,'push-on')).toBeVisible();
  expect(await page.evaluate(()=>window.permissionsAsked)).toBe(0);
  await duelAction(page,'push-later').click();
  await duelAction(page,'duel-copy').click();
  await expect(duelAction(page,'push-on')).toHaveCount(0);
  await openMore(page);
  await duelAction(page,'history').click();
  if (!await duelAction(page,'push-on').isVisible()) await page.locator('.wt-alert-settings summary').click();
  await duelAction(page,'push-on').click();
  await expect(duelAction(page,'push-off')).toBeEnabled();
  expect(await page.evaluate(()=>window.permissionsAsked)).toBe(1);
  expect(await page.evaluate(()=>window.options.userVisibleOnly)).toBe(true);
  expect(events.filter(e=>e==='push/on')).toHaveLength(1);
  const testButton=duelAction(page,'push-test');
  await testButton.click();
  await expect(testButton).toHaveText('Annuler le test');
  await testButton.click();
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  expect(events).not.toContain('push/test');
  await testButton.click();
  await expect(page.locator('.wt-push [role=status]')).toContainText('30 secondes');
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pagehide'));
    delete document.hidden;
  });
  await expect.poll(()=>events.filter(op=>op==='push/test').length).toBe(1);
  await duelAction(page,'push-off').click();
  await expect(testButton).toHaveCount(0);
  await expect(duelAction(page,'push-on')).toBeEnabled();
  expect(await page.evaluate(()=>window.removed)).toBe(true);
  expect(events).toContain('push/off');
  await page.goto('/fr.html?duelResult='+id);
  await expect(page.locator('.wt-match-new')).toContainText('Test');
  await expect(page.locator('#wt-history')).toBeVisible();
  await expect(page).not.toHaveURL(/duelResult/);
});

test('notification controls keep keyboard focus and announce each change',async({page})=>{
  await page.route('**/__duels/**',route=>route.fulfill({json:{ok:true,rows:[]}}));
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{value:'iPhone'});
    Object.defineProperty(navigator,'standalone',{value:true});
    window.PushManager=class {};
    window.Notification={permission:'default',requestPermission:async()=>window.Notification.permission='granted'};
    let sub=null;
    Object.defineProperty(navigator.serviceWorker,'ready',{value:Promise.resolve({
      pushManager:{getSubscription:async()=>sub,subscribe:async()=>sub={toJSON:()=>({endpoint:'https://web.push.apple.com/test'}),unsubscribe:async()=>{sub=null;return true;}}}
    })});
  });
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'guide-setup').click();
  await expect(duelAction(page,'push-on')).toBeFocused();
  const status=page.locator('.wt-push [role=status]');
  await status.evaluate(el=>{window.liveRegion=el;});
  const press=async()=>{
    await page.waitForTimeout(450); // Outlast the double-tap guard.
    await page.keyboard.press('Enter');
  };
  await press();
  await expect(status).toContainText('Vous recevrez');
  await expect(duelAction(page,'push-test')).toBeFocused();
  await press();
  await expect(duelAction(page,'push-test')).toHaveText('Annuler le test');
  await expect(duelAction(page,'push-test')).toBeFocused();
  await duelAction(page,'push-off').focus();
  await press();
  await expect(status).toContainText('désactivées');
  await expect(duelAction(page,'push-on')).toBeFocused();
  // A replaced live region is not announced reliably: it must stay the same element.
  expect(await status.evaluate(el=>el===window.liveRegion)).toBe(true);
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'guide-later').focus();
  await press();
  await expect(page.locator('.wt-reminder')).toHaveCount(0);
  await expect(duelAction(page,'history')).toBeFocused();
  await page.evaluate(()=>localStorage.clear());
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'history').click();
  await expect(page.locator('#wt-sync')).not.toBeEmpty();
  await expect(page.getByText('Aucun défi suivi')).toHaveCount(1);
});

test('mobile challenge setup is optional on iPhone and Android',async({page})=>{
  await page.setViewportSize({width:320,height:690});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{value:location.search.includes('android')?'Android':'iPhone'});
    Object.defineProperty(navigator,'standalone',{value:location.search.includes('installed')});
    window.PushManager=class {};
    window.Notification={permission:'default'};
  });
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'duel-start').click();
  await page.locator('.wt-guide > summary').click();
  const guide = page.locator('.wt-guide');
  await expect(guide.locator('.wt-safari')).toHaveCount(4);
  await expect(guide.locator('.wt-safari-focus').last()).toContainText('Sur l’écran d’accueil');
  await expect(guide.locator('.wt-safari-switch')).toBeVisible();
  await expect(guide.locator('.wt-safari-launch img')).toBeVisible();
  await expect(guide.locator('.wt-safari button, .wt-safari a')).toHaveCount(0);
  await guide.locator('.wt-guide-help summary').click();
  await expect(guide.locator('.wt-guide-help p')).toContainText('Modifier les actions');
  await expect(page.locator('.wt-guide')).toContainText('Partager');
  await expect(duelAction(page,'push-on')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.goto('/fr.html'); // Leaving without choosing keeps the guide.
  await openHomeMore(page);
  await duelAction(page,'duel-start').click();
  await expect(page.locator('.wt-guide')).toHaveCount(1);
  await duelAction(page,'guide-play').click();
  await expect(duelAction(page,'answer-true')).toBeVisible();
  await page.goto('/fr.html'); // Skipped once: the next visit starts right away.
  await openHomeMore(page);
  await duelAction(page,'duel-start').click();
  await expect(duelAction(page,'answer-true')).toBeVisible();
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'history').click();
  await expect(page.locator('.wt-alert-settings .wt-guide')).toHaveCount(1);
  await page.goto('/fr.html?installed');
  await expect(page.locator('.wt-guide')).toHaveCount(0);
  await openMore(page);
  await duelAction(page,'guide-setup').click();
  await expect(duelAction(page,'push-on')).toBeVisible();
  await page.goto('/index.html?android');
  await openHomeMore(page);
  await duelAction(page,'duel-start').click();
  await expect(page.locator('.wt-before-duel')).toContainText('Installing the game is optional');
  await expect(duelAction(page,'push-on')).toBeEnabled();
  await expect(page.locator('.wt-guide')).toHaveCount(0);
  await duelAction(page,'guide-play').click();
  await expect(duelAction(page,'answer-false')).toBeVisible();
  await page.goto('/fr.html?android');
  await page.evaluate(()=>{window.Notification.permission='denied'});
  await openMore(page);
  await duelAction(page,'duel-start').click();
  await expect(page.locator('.wt-before-duel')).toContainText('sans installer');
  await expect(duelAction(page,'push-on')).toHaveCount(0);
  await expect(duelAction(page,'guide-play')).toBeEnabled();
});

test('iPhone outside standalone gets installation instructions and no permission prompt',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'});
    Object.defineProperty(navigator,'standalone',{value:false});
  });
  await page.goto('/fr.html');
  await openHomeMore(page);
  await duelAction(page,'history').click();
  await expect(page.locator('.wt-push')).toContainText('Safari');
  await expect(duelAction(page,'push-on')).toHaveCount(0);
});
