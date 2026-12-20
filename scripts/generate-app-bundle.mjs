#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { transformSync } from "esbuild";

const ROOT = process.cwd();
const SOURCES = [
  "config.js",
  "wording-en.js",
  "wording-fr.js",
  "wording-bootstrap.js",
  "i18n.js",
  "analytics.js",
  "wording.js",
  "icons.js",
  "logic/rapidfire-logic.js",
  "logic/leaderboard-logic.js",
  "logic/path-logic.js",
  "storage.js",
  "game.js",
  "ui-screen-paywall.js",
  "ui-screen-end.js",
  "ui-screen-landing.js",
  "challenge-alerts.js",
  "friends.js",
  "ui-path.js",
  "ui-share.js",
  "ui-install.js",
  "ui-support.js",
  "ui-stats-sharing.js",
  "ui-checkout.js",
  "ui-growth.js",
  "newsletter.js",
  "ui-newsletter.js",
  "ui-leaderboard.js",
  "sfx.js",
  "court-diagram.js",
  "score-card.js",
  "rapidfire-fx.js",
  "end-fx.js",
  "play-fx.js",
  "daily-habit.js",
  "rules-link.js",
  "ui.js",
  "pwa.js",
  "email.js",
  "footer.js",
  "i18n-toggle.js",
  "content-adapter.js",
  "main.js"
];

const parts = SOURCES.map((rel) => {
  const body = fs.readFileSync(path.join(ROOT, rel), "utf8").trim();
  return `/* ===== ${rel} ===== */\n${body}\n`;
});

const joined = parts.join("\n");

// The served bundle is minified (spaces, comments and dead code removed) so
// players download less. Variable names are kept, so stack traces stay
// readable. The readable source is the list of files above: edit those,
// never this output.
const { code } = transformSync(joined, {
  loader: "js",
  minifyWhitespace: true,
  minifySyntax: true,
  minifyIdentifiers: false,
  charset: "utf8"
});

const out =
  "/* GENERATED FILE — do not hand-edit. Minified from the source files listed\n" +
  "   in scripts/generate-app-bundle.mjs; run npm ci once, then npm run generate:bundle. */\n" +
  code;

fs.writeFileSync(path.join(ROOT, "app.bundle.js"), out, "utf8");
console.log(`app.bundle.js written (minified) from ${SOURCES.length} source files.`);
