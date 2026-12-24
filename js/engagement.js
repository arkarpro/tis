/**
 * =========================================================================
 * 💬 The Insights Solution (TIS) — Live Engagement & Micro-Feedback Engine
 * 1. Real Database Likes (Content_Likes tab in TIS_Users_DB)
 * 2. Moderated Comments inside #detailModal (Content_Comments tab)
 * 3. Google Maps-Style Micro-Feedback Popup (Visitor_Feedback tab)
 * =========================================================================
 */

(function () {
  "use strict";

  const ENGAGEMENT_API_URL =
    "https://script.google.com/macros/s/AKfycbwKjSsZdC1B1_ciKrxO48btuP9HF5-XiPWOKaaS2MAWIaeVVgyNIdsHloMtc8DCiatd8A/exec";

  const PULSE_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days per page
  const PULSE_DELAY_MS = 20000; // 20 seconds
  const PULSE_SCROLL_THRESHOLD = 0.4; // 40% scroll

  // Page-specific Quick Pulse questions with short English chips
  const PULSE_CONFIG = {
    course_excel_basic: {
      topic: "Excel: Basic to Master",
      question: "Excel: Basic to Master အတန်းက လုပ်ငန်းခွင်မှာ အသုံးဝင်မယ်ထင်လား?",
      chips: [
        { value: "Yes", label: "👍 Yes" },
        { value: "Not Sure", label: "🤔 Not Sure", showViber: true },
        { value: "Ask", label: "💬 Ask", showViber: true }
      ]
    },
    course_data_analysis: {
      topic: "Data Analysis Full Package in Excel",
      question: "Data Analysis in Excel အတန်းက လုပ်ငန်းခွင်မှာ အသုံးဝင်မယ်ထင်လား?",
      chips: [
        { value: "Yes", label: "👍 Yes" },
        { value: "Not Sure", label: "🤔 Not Sure", showViber: true },
        { value: "Ask", label: "💬 Ask", showViber: true }
      ]
    },
    course_excel_biz: {
      topic: "Excel for Business Management",
      question: "Excel for Business Management က လုပ်ငန်းခွင်မှာ အသုံးဝင်မယ်ထင်လား?",
      chips: [
        { value: "Yes", label: "👍 Yes" },
        { value: "Not Sure", label: "🤔 Not Sure", showViber: true },
        { value: "Ask", label: "💬 Ask", showViber: true }
      ]
    },
    course_powerbi: {
      topic: "Power BI: Basic to Master",
      question: "Power BI: Basic to Master အတန်းက လုပ်ငန်းခွင်မှာ အသုံးဝင်မယ်ထင်လား?",
      chips: [
        { value: "Yes", label: "👍 Yes" },
        { value: "Not Sure", label: "🤔 Not Sure", showViber: true },
        { value: "Ask", label: "💬 Ask", showViber: true }
      ]
    },
    course_sql: {
      topic: "SQL for Data Exploration",
      question: "SQL for Data Exploration အတန်းက လုပ်ငန်းခွင်မှာ အသုံးဝင်မယ်ထင်လား?",
      chips: [
        { value: "Yes", label: "👍 Yes" },
        { value: "Not Sure", label: "🤔 Not Sure", showViber: true },
        { value: "Ask", label: "💬 Ask", showViber: true }
      ]
    },
    interview: {
      topic: "Interview Q&A",
      question: "Interview Q&A တွေက လေ့လာရတာ အဆင်ပြေရဲ့လား?",
      chips: [
        { value: "Helpful", label: "👍 Helpful" },
        { value: "Not Sure", label: "🤔 Not Sure" },
        { value: "Suggest", label: "💬 Suggest" }
      ]
    },
    default: {
      topic: "TIS Website",
      question: "TIS Website မှာ ရှာချင်တဲ့ သင်တန်း/အချက်အလက် လွယ်ကူစွာ တွေ့ရဲ့လား?",
      chips: [
        { value: "Yes", label: "👍 Yes" },
        { value: "Not Sure", label: "🤔 Not Sure", showViber: true },
        { value: "Ask", label: "💬 Ask", showViber: true }
      ]
    }
  };

  // In-memory state
  window.TIS_LIVE_LIKES = {};
  window.TIS_COMMENT_COUNTS = {};
  let summaryLoaded = false;
  let activeModalContentId = "";
  let pulseTimer = null;
  let pulseShownForPage = "";
  let pulseCurrentVoteId = "";
  let pulseSelectedChip = null;
  let appViewObserver = null;
  let hydrateDebounceTimer = null;

  // Helpers
  function getClientId() {
    let cid = localStorage.getItem("tis_client_id");
    if (!cid) {
      cid = "c_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem("tis_client_id", cid);
    }
    return cid;
  }

  function getAuthUserSafe() {
    try {
      const raw = localStorage.getItem("tis_auth_user") || localStorage.getItem("tis_user");
      if (!raw) return null;
      const u = JSON.parse(raw);
      return u && (u.email || u.userName || u.name) ? u : null;
    } catch (e) {
      return null;
    }
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getActivePageKey() {
    const hash = window.location.hash.replace("#", "").trim();
    if (hash) return hash;
    return typeof window.currentPage === "string" ? window.currentPage : "about";
  }

  async function postEngagement(payload) {
    const res = await fetch(ENGAGEMENT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Network error (" + res.status + ")");
    return await res.json();
  }

  // =========================================================================
  // 1. REAL DATABASE LIKES (Optimistic UI + Sync with Content_Likes Tab)
  // =========================================================================
  async function loadEngagementSummary() {
    try {
      const data = await postEngagement({ action: "get_engagement_summary" });
      if (data && data.status === "success") {
        window.TIS_LIVE_LIKES = data.likes || {};
        window.TIS_COMMENT_COUNTS = data.comment_counts || {};
        summaryLoaded = true;
        hydrateRenderedLikeButtons();
      }
    } catch (err) {
      // Fail silently so UI continues working seamlessly
    }
  }

  function hydrateRenderedLikeButtons() {
    const appView = document.getElementById("app-view");
    if (appViewObserver) {
      appViewObserver.disconnect();
    }
    try {
      const buttons = document.querySelectorAll('button[onclick*="handleLike("]');
      buttons.forEach((btn) => {
        const oc = btn.getAttribute("onclick") || "";
        const match = oc.match(/handleLike\(\s*'([^']+)'/);
        if (!match) return;
        const contentId = match[1];
        const countEl = btn.querySelector(".like-count");
        if (!countEl) return;

        // Capture original base count once so we never double-add
        if (!btn.dataset.baseCaptured) {
          const rendered = parseInt(String(countEl.textContent).replace(/,/g, ""), 10) || 0;
          const localLiked = localStorage.getItem("tis_like_" + contentId) === "1";
          btn.dataset.baseCount = String(Math.max(0, rendered - (localLiked ? 1 : 0)));
          btn.dataset.baseCaptured = "1";
        }

        const base = parseInt(btn.dataset.baseCount || "0", 10);
        const dbLive = parseInt(window.TIS_LIVE_LIKES[contentId] || "0", 10);
        const localLiked = localStorage.getItem("tis_like_" + contentId) === "1";
        const total = base + (summaryLoaded ? Math.max(dbLive, localLiked ? 1 : 0) : localLiked ? 1 : 0);
        const formatted = total.toLocaleString("en-US");
        if (countEl.textContent.trim() !== formatted) {
          countEl.textContent = formatted;
        }
      });
    } finally {
      if (appViewObserver && appView) {
        appViewObserver.observe(appView, { childList: true, subtree: true });
      }
    }
  }

  function scheduleHydrateLikes() {
    if (hydrateDebounceTimer) clearTimeout(hydrateDebounceTimer);
    hydrateDebounceTimer = setTimeout(() => {
      hydrateDebounceTimer = null;
      hydrateRenderedLikeButtons();
    }, 100);
  }

  // Override global handleLike to persist to TIS_Users_DB
  window.handleLike = function (regKey, btn) {
    if (!regKey || !btn) return;
    const localLikesKey = "tis_like_" + regKey;
    const countEl = btn.querySelector(".like-count");
    if (!countEl) return;

    let current = parseInt(String(countEl.textContent).replace(/,/g, ""), 10) || 0;
    const wasLiked = localStorage.getItem(localLikesKey) === "1";
    const delta = wasLiked ? -1 : 1;

    if (wasLiked) {
      localStorage.removeItem(localLikesKey);
      current = Math.max(0, current - 1);
      btn.className =
        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition bg-[#0B1220]/60 border-slate-800 text-slate-400 hover:text-white";
    } else {
      localStorage.setItem(localLikesKey, "1");
      current += 1;
      btn.className =
        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition bg-[#2F80ED]/20 border-[#38BDF8]/50 text-[#38BDF8]";
    }
    countEl.textContent = current.toLocaleString("en-US");

    // Update local memory cache immediately
    const prevLive = parseInt(window.TIS_LIVE_LIKES[regKey] || "0", 10);
    window.TIS_LIVE_LIKES[regKey] = Math.max(0, prevLive + delta);

    // Persist asynchronously to TIS_Users_DB (Content_Likes)
    const user = getAuthUserSafe();
    postEngagement({
      action: "toggle_like",
      content_id: regKey,
      delta: delta,
      client_id: getClientId(),
      user_email: user ? user.email || "" : ""
    })
      .then((res) => {
        if (res && res.status === "success" && typeof res.live_likes === "number") {
          window.TIS_LIVE_LIKES[regKey] = res.live_likes;
        }
      })
      .catch(() => {});
  };

  // =========================================================================
  // 2. MODERATED COMMENTS INSIDE #detailModal (Content_Comments Tab)
  // =========================================================================
  function ensureCommentSection() {
    let wrap = document.getElementById("detailModalComments");
    if (wrap) return wrap;

    const bodyEl = document.getElementById("detailModalBody");
    if (!bodyEl || !bodyEl.parentElement) return null;

    wrap = document.createElement("div");
    wrap.id = "detailModalComments";
    wrap.className = "pt-4 mt-2 border-t border-slate-800 space-y-3";
    bodyEl.parentElement.appendChild(wrap);
    return wrap;
  }

  function renderCommentsUI(contentId, comments, loading) {
    const wrap = ensureCommentSection();
    if (!wrap) return;

    const user = getAuthUserSafe();
    const defaultName = user ? user.userName || user.name || "" : "";

    const listHtml = loading
      ? `<p class="text-xs text-slate-400">Comments များကို ဖတ်နေပါသည်...</p>`
      : comments.length === 0
      ? `<p class="text-xs text-slate-400">ပထမဆုံး Comment သို့မဟုတ် မေးခွန်း ရေးသားနိုင်ပါသည်။</p>`
      : comments
          .map(
            (c) => `
          <div class="p-3 rounded-xl bg-[#0B1220]/70 border border-slate-800/80 space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-[#38BDF8]">${esc(c.author_name || "Visitor")}</span>
              <span class="text-[10.5px] text-slate-500">${esc(c.timestamp || "")}</span>
            </div>
            <p class="text-xs text-slate-200 leading-relaxed whitespace-pre-line">${esc(c.comment_text)}</p>
          </div>`
          )
          .join("");

    wrap.innerHTML = `
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <span>💬</span>
          <span>Comments &amp; Questions (${loading ? "..." : comments.length})</span>
        </h4>
      </div>
      <div id="tisCommentsList" class="space-y-2 max-h-48 overflow-y-auto pr-1">${listHtml}</div>
      <form id="tisCommentForm" class="space-y-2 pt-1">
        <div class="flex flex-col sm:flex-row gap-2">
          <input
            id="tisCommentName"
            type="text"
            value="${esc(defaultName)}"
            placeholder="Your Name"
            maxlength="60"
            required
            class="sm:w-44 px-3 py-2 rounded-xl bg-[#0B1220] border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
          />
          <input
            id="tisCommentText"
            type="text"
            placeholder="Write a comment or question..."
            maxlength="400"
            required
            class="flex-1 px-3 py-2 rounded-xl bg-[#0B1220] border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
          />
          <button
            id="tisCommentSubmitBtn"
            type="submit"
            class="px-4 py-2 rounded-xl bg-[#2F80ED] hover:bg-[#3B82F6] text-white text-xs font-semibold transition shrink-0"
          >
            Post
          </button>
        </div>
        <p id="tisCommentStatus" class="hidden text-[11px] text-emerald-400"></p>
      </form>
    `;

    const form = document.getElementById("tisCommentForm");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("tisCommentName");
        const textEl = document.getElementById("tisCommentText");
        const btnEl = document.getElementById("tisCommentSubmitBtn");
        const statusEl = document.getElementById("tisCommentStatus");

        const authorName = nameEl.value.trim();
        const commentText = textEl.value.trim();
        if (!authorName || !commentText) return;

        btnEl.disabled = true;
        btnEl.textContent = "Sending...";
        statusEl.classList.add("hidden");

        try {
          const authUser = getAuthUserSafe();
          const res = await postEngagement({
            action: "post_comment",
            content_id: contentId,
            author_name: authorName,
            email: authUser ? authUser.email || "" : "",
            comment_text: commentText
          });

          if (res && res.status === "success") {
            textEl.value = "";
            if (res.moderation_status === "Approved") {
              statusEl.textContent = "Comment တင်ပြီးပါပြီ!";
              statusEl.className = "text-[11px] text-emerald-400";
              loadCommentsForModal(contentId);
            } else {
              statusEl.textContent = "ကျေးဇူးတင်ပါတယ်! Admin စစ်ဆေးပြီးပါက မကြာမီ ပေါ်လာပါမည်။";
              statusEl.className = "text-[11px] text-[#38BDF8]";
            }
            statusEl.classList.remove("hidden");
          } else {
            throw new Error((res && res.message) || "Comment ပို့၍မရပါ။");
          }
        } catch (err) {
          statusEl.textContent = err.message || "Error sending comment.";
          statusEl.className = "text-[11px] text-rose-400";
          statusEl.classList.remove("hidden");
        } finally {
          btnEl.disabled = false;
          btnEl.textContent = "Post";
        }
      });
    }
  }

  async function loadCommentsForModal(contentId) {
    activeModalContentId = contentId;
    renderCommentsUI(contentId, [], true);
    try {
      const res = await postEngagement({
        action: "get_comments",
        content_id: contentId
      });
      if (activeModalContentId !== contentId) return;
      const list = res && res.status === "success" && Array.isArray(res.comments) ? res.comments : [];
      renderCommentsUI(contentId, list, false);
    } catch (err) {
      if (activeModalContentId === contentId) {
        renderCommentsUI(contentId, [], false);
      }
    }
  }

  // Wrap existing openDetailModal cleanly
  function hookDetailModal() {
    if (typeof window.openDetailModal !== "function" || window.openDetailModal._tisWrapped) return;
    const origOpen = window.openDetailModal;
    window.openDetailModal = function (regKey) {
      origOpen.apply(this, arguments);
      if (regKey) {
        loadCommentsForModal(regKey);
      }
    };
    window.openDetailModal._tisWrapped = true;
  }

  // =========================================================================
  // 3. GOOGLE MAPS-STYLE MICRO-FEEDBACK POPUP ("Quick Pulse Card")
  // =========================================================================
  function isPulseCoolingDown(pageKey) {
    const raw = localStorage.getItem("tis_pulse_done_" + pageKey);
    if (!raw) return false;
    const ts = parseInt(raw, 10);
    return !isNaN(ts) && Date.now() - ts < PULSE_COOLDOWN_MS;
  }

  function markPulseDone(pageKey) {
    localStorage.setItem("tis_pulse_done_" + pageKey, String(Date.now()));
  }

  function removePulseWidget() {
    const existing = document.getElementById("tisPulseWidget");
    if (existing) existing.remove();
  }

  function showPulseWidget(pageKey) {
    if (pulseShownForPage === pageKey || isPulseCoolingDown(pageKey)) return;
    if (document.getElementById("tisPulseWidget")) return;

    const cfg = PULSE_CONFIG[pageKey] || PULSE_CONFIG.default;
    pulseShownForPage = pageKey;
    pulseCurrentVoteId = "";
    pulseSelectedChip = null;

    const card = document.createElement("div");
    card.id = "tisPulseWidget";
    // Positioned bottom-left on desktop, and left-3 right-20 on mobile so it NEVER overlaps the right Floating Action Stack
    card.className =
      "fixed bottom-4 left-3 right-20 sm:right-auto sm:bottom-6 sm:left-6 sm:w-[340px] z-40 rounded-2xl bg-[#131C31]/95 backdrop-blur-md border border-[#38BDF8]/40 shadow-2xl shadow-black/50 p-4 transition-all duration-300 translate-y-4 opacity-0";

    const chipsHtml = cfg.chips
      .map(
        (c, idx) => `
        <button
          type="button"
          data-chip-idx="${idx}"
          class="tis-pulse-chip px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0B1220] hover:bg-[#2F80ED]/20 border border-slate-700 hover:border-[#38BDF8]/60 text-slate-100 transition active:scale-95"
        >
          ${esc(c.label)}
        </button>`
      )
      .join("");

    card.innerHTML = `
      <div class="flex items-start justify-between gap-2 mb-2.5">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#00E676]">QUICK FEEDBACK</span>
          <p class="text-xs sm:text-[13px] font-semibold text-white leading-snug mt-0.5">${esc(cfg.question)}</p>
        </div>
        <button
          id="tisPulseClose"
          type="button"
          aria-label="Close"
          class="w-6 h-6 rounded-lg bg-[#0B1220] border border-slate-700 text-slate-400 hover:text-white text-xs flex items-center justify-center shrink-0"
        >
          ✕
        </button>
      </div>

      <div id="tisPulseStep1" class="flex flex-wrap gap-1.5">${chipsHtml}</div>

      <div id="tisPulseStep2" class="hidden mt-3 space-y-2.5">
        <p id="tisPulseAck" class="text-[11.5px] text-emerald-400 font-medium"></p>
        <textarea
          id="tisPulseNote"
          rows="2"
          maxlength="300"
          placeholder="Optional: Write a short note or question..."
          class="w-full px-3 py-2 rounded-xl bg-[#0B1220] border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8] resize-none"
        ></textarea>
        <div class="flex items-center justify-between gap-2">
          <a
            id="tisPulseViberBtn"
            href="viber://chat?number=%2B959425320949"
            class="hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#7360F2]/20 border border-[#7360F2]/50 text-[#c4b5fd] hover:text-white text-[11px] font-semibold transition"
          >
            <span>💬 Ask on Viber</span>
          </a>
          <button
            id="tisPulseSendNote"
            type="button"
            class="ml-auto px-3.5 py-1.5 rounded-lg bg-[#38BDF8] hover:bg-sky-300 text-[#051324] text-xs font-bold transition active:scale-95"
          >
            Send
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(card);
    requestAnimationFrame(() => {
      card.classList.remove("translate-y-4", "opacity-0");
    });

    // Close button
    document.getElementById("tisPulseClose").addEventListener("click", () => {
      markPulseDone(pageKey);
      card.classList.add("translate-y-4", "opacity-0");
      setTimeout(removePulseWidget, 220);
    });

    // Chip clicks (Step 1 -> immediate DB save + Step 2 reveal)
    card.querySelectorAll(".tis-pulse-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-chip-idx"), 10);
        const chip = cfg.chips[idx];
        if (!chip) return;
        pulseSelectedChip = chip;
        markPulseDone(pageKey);

        // Highlight selected chip
        card.querySelectorAll(".tis-pulse-chip").forEach((b) => {
          b.className =
            "tis-pulse-chip px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0B1220]/50 border border-slate-800 text-slate-500 transition";
        });
        btn.className =
          "tis-pulse-chip px-3 py-1.5 rounded-full text-xs font-semibold bg-[#38BDF8]/20 border border-[#38BDF8] text-[#38BDF8] transition";

        // Reveal Step 2
        const step2 = document.getElementById("tisPulseStep2");
        const ack = document.getElementById("tisPulseAck");
        const viberBtn = document.getElementById("tisPulseViberBtn");
        ack.textContent = "Thanks for your feedback! Add a quick note if you'd like (optional):";
        step2.classList.remove("hidden");

        if (chip.showViber) {
          viberBtn.classList.remove("hidden");
          viberBtn.classList.add("inline-flex");
        } else {
          viberBtn.classList.add("hidden");
          viberBtn.classList.remove("inline-flex");
        }

        // Save initial vote to Visitor_Feedback immediately
        pulseCurrentVoteId = "fb_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
        const user = getAuthUserSafe();
        postEngagement({
          action: "submit_feedback",
          feedback_id: pulseCurrentVoteId,
          page_key: pageKey,
          topic: cfg.topic,
          question: cfg.question,
          choice: chip.value,
          note: "",
          email: user ? user.email || "" : "",
          client_id: getClientId()
        }).catch(() => {});
      });
    });

    // Optional note submit (Step 2)
    document.getElementById("tisPulseSendNote").addEventListener("click", async () => {
      const noteEl = document.getElementById("tisPulseNote");
      const sendBtn = document.getElementById("tisPulseSendNote");
      const note = noteEl.value.trim();

      if (!note) {
        card.classList.add("translate-y-4", "opacity-0");
        setTimeout(removePulseWidget, 220);
        return;
      }

      sendBtn.disabled = true;
      sendBtn.textContent = "Saving...";
      try {
        const user = getAuthUserSafe();
        await postEngagement({
          action: "submit_feedback",
          feedback_id: pulseCurrentVoteId,
          page_key: pageKey,
          topic: cfg.topic,
          question: cfg.question,
          choice: pulseSelectedChip ? pulseSelectedChip.value : "",
          note: note,
          email: user ? user.email || "" : "",
          client_id: getClientId()
        });
      } catch (e) {}

      card.innerHTML = `
        <div class="flex items-center gap-2.5 py-1">
          <span class="text-lg">✅</span>
          <p class="text-xs font-semibold text-emerald-400">Thank you! Your feedback has been saved.</p>
        </div>
      `;
      setTimeout(() => {
        card.classList.add("translate-y-4", "opacity-0");
        setTimeout(removePulseWidget, 250);
      }, 1800);
    });
  }

  function schedulePulseForCurrentPage() {
    if (pulseTimer) {
      clearTimeout(pulseTimer);
      pulseTimer = null;
    }
    removePulseWidget();

    const pageKey = getActivePageKey();
    if (isPulseCoolingDown(pageKey)) return;

    pulseTimer = setTimeout(() => {
      showPulseWidget(pageKey);
    }, PULSE_DELAY_MS);
  }

  function handleScrollTrigger() {
    const pageKey = getActivePageKey();
    if (pulseShownForPage === pageKey || isPulseCoolingDown(pageKey)) return;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (docH > 300 && window.scrollY / docH >= PULSE_SCROLL_THRESHOLD) {
      if (pulseTimer) {
        clearTimeout(pulseTimer);
        pulseTimer = null;
      }
      showPulseWidget(pageKey);
    }
  }

  // Boot
  document.addEventListener("DOMContentLoaded", () => {
    hookDetailModal();
    loadEngagementSummary();
    schedulePulseForCurrentPage();

    // Observe dynamic page renders inside #app-view (debounced + disconnect-safe)
    const appView = document.getElementById("app-view");
    if (appView) {
      appViewObserver = new MutationObserver(() => {
        scheduleHydrateLikes();
      });
      appViewObserver.observe(appView, { childList: true, subtree: true });
    }

    window.addEventListener("hashchange", () => {
      setTimeout(() => {
        hydrateRenderedLikeButtons();
        schedulePulseForCurrentPage();
      }, 250);
    });

    window.addEventListener("scroll", handleScrollTrigger, { passive: true });
  });
})();
