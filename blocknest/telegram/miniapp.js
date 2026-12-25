/* Telegram wrapper for the published, ad-free Block Nest Flutter Web demo. */
(function (root) {
  "use strict";
  // BotFather username confirmed by the game owner.
  const BOT_USERNAME = "BlockNestGameBot";
  const FALLBACK = "https://uid8254.github.io/blocknest/telegram/";
  const SCORE_KEY = "flutter.best_score";
  function validScore(value) {
    return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : 0;
  }
  function bestScore(storage) {
    try { return validScore(JSON.parse(storage.getItem(SCORE_KEY))); }
    catch (_) { return 0; }
  }
  function challengeScore(param) {
    const match = /^r_(\d{1,16})$/.exec(typeof param === "string" ? param : "");
    return match ? validScore(Number(match[1])) : 0;
  }
  function challengeLink(username, score) {
    if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username)) {
      return FALLBACK + (score ? "?challenge=r_" + score : "");
    }
    return "https://t.me/" + username + "?startapp=" + (score ? "r_" + score : "invite") + "&mode=fullscreen";
  }
  function shareUrl(username, score) {
    score = validScore(score);
    const text = score ? "My Block Nest best is " + score + ". Can you beat it?" : "Try Block Nest with me! How high can you score?";
    return "https://t.me/share/url?url=" + encodeURIComponent(challengeLink(username, score)) + "&text=" + encodeURIComponent(text);
  }
  function configureFullscreen(app, d) {
    // Request once per launch; never fight the user's choice to exit fullscreen.
    if (!app || typeof app.isVersionAtLeast !== "function" || !app.isVersionAtLeast("8.0") || typeof app.requestFullscreen !== "function") return false;
    const sync = () => d.body.classList.toggle("tg-fullscreen", Boolean(app.isFullscreen));
    if (typeof app.onEvent === "function") {
      app.onEvent("fullscreenChanged", sync);
      app.onEvent("fullscreenFailed", (event) => { sync(); if (!app.isFullscreen && event && event.error === "UNSUPPORTED" && typeof app.expand === "function") app.expand(); });
    }
    sync();
    if (!app.isFullscreen) { try { app.requestFullscreen(); } catch (_) { sync(); return false; } }
    return true;
  }
  function init(w, d) {
    const app = w.Telegram && w.Telegram.WebApp;
    const isTelegram = Boolean(app && (app.initData || /(?:^|[&#?])tgWebApp(?:Data|Platform|Version)=/.test(w.location.hash + w.location.search) || (typeof app.platform === "string" && app.platform !== "unknown" && app.platform !== "")));
    const badge = d.getElementById("challenge"), best = d.getElementById("best"), share = d.getElementById("share");
    const start = isTelegram && app.initDataUnsafe ? app.initDataUnsafe.start_param : new URLSearchParams(w.location.search).get("challenge");
    const target = challengeScore(start);
    if (target) { badge.textContent = "Friend's challenge: beat " + target.toLocaleString("en-US"); badge.hidden = false; }
    function scoreNow() {
      try { return bestScore(w.localStorage); } catch (_) { return 0; }
    }
    function refresh() {
      const score = scoreNow();
      best.textContent = score ? "Your best: " + score.toLocaleString("en-US") : "Play to set a record";
      share.textContent = score ? "Share record" : "Invite a friend";
    }
    if (isTelegram) {
      try { app.ready(); } catch (_) {}
      try { if (!configureFullscreen(app, d)) app.expand(); } catch (_) {}
      try { if (app.isVersionAtLeast("7.7") && typeof app.disableVerticalSwipes === "function") app.disableVerticalSwipes(); } catch (_) {}
      try { if (app.isVersionAtLeast("6.1")) { app.setHeaderColor("#16100c"); app.setBackgroundColor("#16100c"); } } catch (_) {}
    }
    refresh();
    w.addEventListener("storage", refresh);
    d.addEventListener("visibilitychange", refresh);
    d.getElementById("game").addEventListener("load", refresh);
    share.addEventListener("click", function () {
      const url = shareUrl(BOT_USERNAME, scoreNow());
      if (isTelegram && typeof app.openTelegramLink === "function") {
        try { app.openTelegramLink(url); return; } catch (_) {}
      }
      w.open(url, "_blank", "noopener,noreferrer");
    });
  }
  if (typeof module !== "undefined" && module.exports) module.exports = {validScore,bestScore,challengeScore,challengeLink,shareUrl,configureFullscreen,init};
  else if (root.document) init(root, root.document);
}(typeof window !== "undefined" ? window : globalThis));
