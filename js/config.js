/**
 * =========================================================================
 * ⚙️ The Insights Solution (TIS) — Centralized Frontend Configuration
 * Single source of truth for API endpoints, Origin Security & XSS Helpers.
 * Update URLs here when redeploying Apps Script Web Apps (Part 3).
 * =========================================================================
 */
(function (global) {
  "use strict";
  const currentOrigin =
    global.location && global.location.origin && global.location.origin !== "null"
      ? global.location.origin
      : "*";

  global.TIS_CONFIG = Object.freeze({
    SITE_ORIGIN: "https://arkarpro.github.io",
    POST_MESSAGE_ORIGIN: currentOrigin,
    USERS_API_URL:
      "https://script.google.com/macros/s/AKfycbwKjSsZdC1B1_ciKrxO48btuP9HF5-XiPWOKaaS2MAWIaeVVgyNIdsHloMtc8DCiatd8A/exec",
    MASTER_API_URL:
      "https://script.google.com/macros/s/AKfycbwuwM_avvTVZyYqgXVwzF_IAd5klnlvdmJ13JwBWiByUxXAq7dXKAiuLB5sjSornBfH/exec",
    GOOGLE_CLIENT_ID:
      "710420508887-aekrb2bugfeeaa3hnhv71o5etts76gnn.apps.googleusercontent.com",
    escapeHtml: function (str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },
    isTrustedOrigin: function (evOrigin) {
      if (!evOrigin) return false;
      if (global.location && global.location.origin && global.location.origin !== "null") {
        return evOrigin === global.location.origin;
      }
      return evOrigin === "null" || evOrigin === "https://arkarpro.github.io";
    }
  });
})(window);
