/**
 * =========================================================================
 * 💬 The Insights Solution (TIS) — Live Engagement & Micro-Feedback Engine (v3)
 * 1. Real Likes -> Written directly to TIS_Academy_Master_DB (via MASTER_API)
 * 2. Real Comments -> Comma-separated write-back to TIS_Academy_Master_DB
 * 3. Google Maps-Style Micro-Feedback Popup -> Visitor_Feedback in TIS_Users_DB
 * =========================================================================
 */

(function () {
  "use strict";

  // TIS_Academy_Master_DB Web App API (for Likes & Comments)
  const MASTER_CONTENT_API =
    typeof MASTER_API !== "undefined" && MASTER_API
      ? MASTER_API
      : (window.TIS_CONFIG && window.TIS_CONFIG.MASTER_API_URL) || "https://script.google.com/macros/s/AKfycbwuwM_avvTVZyYqgXVwzF_IAd5klnlvdmJ13JwBWiByUxXAq7dXKAiuLB5sjSornBfH/exec";

  // TIS_Users_DB Web App API (for Visitor_Feedback Quick Pulse only)
  const FEEDBACK_API_URL =
    (window.TIS_CONFIG && window.TIS_CONFIG.USERS_API_URL) || "https://script.google.com/macros/s/AKfycbwKjSsZdC1B1_ciKrxO48btuP9HF5-XiPWOKaaS2MAWIaeVVgyNIdsHloMtc8DCiatd8A/exec";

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

  let pulseTimer = null;
  let pulseShownForPage = "";
  let pulseCurrentVoteId = "";
  let pulseSelectedChip = null;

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
      if (raw) {
        const u = JSON.parse(raw);
        if (u && (u.email || u.userName || u.name)) return u;
      }
      const directEmail = (localStorage.getItem("tis_user_email") || "").trim();
      const directName = (localStorage.getItem("tis_user_name") || "").trim();
      if (directEmail) return { email: directEmail, name: directName };

      const jwt = localStorage.getItem("tis_google_token") || "";
      const parts = jwt.split(".");
      if (parts.length >= 2) {
        const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(atob(b64));
        if (payload && payload.email) {
          return { email: String(payload.email).trim(), name: String(payload.name || "").trim() };
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function getActivePageKey() {
    const hash = window.location.hash.replace("#", "").trim();
    if (hash) return hash;
    return typeof window.currentPage === "string" ? window.currentPage : "about";
  }

  function parseRegKey(regKey) {
    const str = String(regKey || "");
    const sepIdx = str.indexOf("__");
    if (sepIdx === -1) return { tab: "", id: str };
    return {
      tab: str.slice(0, sepIdx).trim(),
      id: str.slice(sepIdx + 2).trim()
    };
  }

  function invalidateTabSessionCache(tabName) {
    if (!tabName) return;
    try {
      sessionStorage.removeItem("tis_live_" + tabName);
    } catch (e) {}
  }

  async function callMasterAction(paramsObj) {
    const qs = new URLSearchParams(paramsObj).toString();
    const res = await fetch(MASTER_CONTENT_API + "?" + qs);
    if (!res.ok) throw new Error("Network error (" + res.status + ")");
    return await res.json();
  }

  async function postFeedback(payload) {
    const res = await fetch(FEEDBACK_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Network error (" + res.status + ")");
    return await res.json();
  }

  // =========================================================================
  // 1. REAL LIKES -> DIRECTLY TO TIS_Academy_Master_DB (Tab -> Likes Column)
  // =========================================================================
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

    const parsed = parseRegKey(regKey);
    const entry = window.TIS_ITEM_REGISTRY && window.TIS_ITEM_REGISTRY[regKey];
    const tabName = (entry && entry.tabName) || parsed.tab;
    const rowId = parsed.id;
    if (!tabName || !rowId) return;

    callMasterAction({
      action: "like",
      tab: tabName,
      id: rowId,
      delta: String(delta)
    })
      .then((res) => {
        if (res && res.status === "success" && typeof res.likes === "number") {
          countEl.textContent = res.likes.toLocaleString("en-US");
          if (entry && entry.item) {
            entry.item.Likes = res.likes;
          }
          invalidateTabSessionCache(tabName);
        }
      })
      .catch(() => {});
  };

  // =========================================================================
  // 2. REAL COMMENTS -> COMMA-SEPARATED IN TIS_Academy_Master_DB
  // =========================================================================
  function splitMasterComments(rawComments) {
    if (!rawComments) return [];
    return String(rawComments)
      .split(/\s*,\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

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

  function renderCommentsUI(regKey) {
    const wrap = ensureCommentSection();
    if (!wrap) return;

    const entry = window.TIS_ITEM_REGISTRY && window.TIS_ITEM_REGISTRY[regKey];
    const parsed = parseRegKey(regKey);
    const tabName = (entry && entry.tabName) || parsed.tab;
    const rowId = parsed.id;
    const rawComments = entry && entry.item ? entry.item.Comments || entry.item.Comment || "" : "";
    const comments = splitMasterComments(rawComments);

    const user = getAuthUserSafe();
    const defaultName = user ? user.userName || user.name || "" : "";

    const listHtml =
      comments.length === 0
        ? `<p class="text-xs text-slate-400">ပထမဆုံး Comment သို့မဟုတ် မေးခွန်း ရေးသားနိုင်ပါသည်။</p>`
        : comments
            .map(
              (text) => `
          <div class="p-3 rounded-xl bg-[#0B1220]/70 border border-slate-800/80">
            <p class="text-xs text-slate-200 leading-relaxed whitespace-pre-line">${esc(text)}</p>
          </div>`
            )
            .join("");

    wrap.innerHTML = `
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <span>💬</span>
          <span>Comments &amp; Reviews (${comments.length})</span>
        </h4>
      </div>
      <div id="tisCommentsList" class="space-y-2 max-h-48 overflow-y-auto pr-1">${listHtml}</div>
      <form id="tisCommentForm" class="space-y-2 pt-1">
        <div class="flex flex-col sm:flex-row gap-2">
          <input
            id="tisCommentName"
            type="text"
            value="${esc(defaultName)}"
            placeholder="Your Name (optional)"
            maxlength="50"
            class="sm:w-40 px-3 py-2 rounded-xl bg-[#0B1220] border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
          />
          <input
            id="tisCommentText"
            type="text"
            placeholder="Write a comment or question..."
            maxlength="350"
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

        const authorName = nameEl.value.trim().replace(/,/g, " ");
        // Replace internal commas with a safe separator so comma-split stays intact
        const cleanBody = textEl.value.trim().replace(/,/g, "၊");
        if (!cleanBody || !tabName || !rowId) return;

        const formattedComment = authorName ? `${authorName}: ${cleanBody}` : cleanBody;

        btnEl.disabled = true;
        btnEl.textContent = "Saving...";
        statusEl.classList.add("hidden");

        try {
          const res = await callMasterAction({
            action: "comment",
            tab: tabName,
            id: rowId,
            comment: formattedComment
          });

          if (res && res.status === "success") {
            if (entry && entry.item) {
              entry.item.Comments = res.comments || (rawComments ? rawComments + ", " + formattedComment : formattedComment);
            }
            invalidateTabSessionCache(tabName);
            renderCommentsUI(regKey);
            const newStatus = document.getElementById("tisCommentStatus");
            if (newStatus) {
              newStatus.textContent = "Comment ကို Master DB တွင် သိမ်းဆည်းပြီးပါပြီ!";
              newStatus.className = "text-[11px] text-emerald-400";
              newStatus.classList.remove("hidden");
            }
          } else {
            throw new Error((res && res.message) || "Comment ပို့၍မရပါ။");
          }
        } catch (err) {
          statusEl.textContent = err.message || "Error saving comment.";
          statusEl.className = "text-[11px] text-rose-400";
          statusEl.classList.remove("hidden");
          btnEl.disabled = false;
          btnEl.textContent = "Post";
        }
      });
    }
  }

  function hookDetailModal() {
    if (typeof window.openDetailModal !== "function" || window.openDetailModal._tisWrapped) return;
    const origOpen = window.openDetailModal;
    window.openDetailModal = function (regKey) {
      origOpen.apply(this, arguments);
      if (regKey) {
        renderCommentsUI(regKey);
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
        <input
          id="tisPulseEmail"
          type="email"
          maxlength="120"
          placeholder="Your Email (Optional — ပြန်လည်အကြောင်းကြားရန်)"
          class="w-full px-3 py-2 rounded-xl bg-[#0B1220] border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
        />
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

    document.getElementById("tisPulseClose").addEventListener("click", () => {
      markPulseDone(pageKey);
      card.classList.add("translate-y-4", "opacity-0");
      setTimeout(removePulseWidget, 220);
    });

    card.querySelectorAll(".tis-pulse-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-chip-idx"), 10);
        const chip = cfg.chips[idx];
        if (!chip) return;
        pulseSelectedChip = chip;
        markPulseDone(pageKey);

        card.querySelectorAll(".tis-pulse-chip").forEach((b) => {
          b.className =
            "tis-pulse-chip px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0B1220]/50 border border-slate-800 text-slate-500 transition";
        });
        btn.className =
          "tis-pulse-chip px-3 py-1.5 rounded-full text-xs font-semibold bg-[#38BDF8]/20 border border-[#38BDF8] text-[#38BDF8] transition";

        const step2 = document.getElementById("tisPulseStep2");
        const ack = document.getElementById("tisPulseAck");
        const viberBtn = document.getElementById("tisPulseViberBtn");
        ack.textContent = "Thanks for your feedback! Add a quick note if you'd like (optional):";
        step2.classList.remove("hidden");
        const authU = getAuthUserSafe();
        const emailInp = document.getElementById("tisPulseEmail");
        if (emailInp && authU && authU.email) emailInp.value = authU.email;

        if (chip.showViber) {
          viberBtn.classList.remove("hidden");
          viberBtn.classList.add("inline-flex");
        } else {
          viberBtn.classList.add("hidden");
          viberBtn.classList.remove("inline-flex");
        }

        pulseCurrentVoteId = "fb_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
        const user = getAuthUserSafe();
        postFeedback({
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

    document.getElementById("tisPulseSendNote").addEventListener("click", async () => {
      const noteEl = document.getElementById("tisPulseNote");
      const emailEl = document.getElementById("tisPulseEmail");
      const sendBtn = document.getElementById("tisPulseSendNote");
      const note = noteEl.value.trim();
      const user = getAuthUserSafe();
      const typedEmail = emailEl ? emailEl.value.trim().toLowerCase() : "";
      const finalEmail = typedEmail || (user && user.email ? user.email : "");

      if (!note && !finalEmail) {
        card.classList.add("translate-y-4", "opacity-0");
        setTimeout(removePulseWidget, 220);
        return;
      }

      sendBtn.disabled = true;
      sendBtn.textContent = "Saving...";
      try {
        await postFeedback({
          action: "submit_feedback",
          feedback_id: pulseCurrentVoteId,
          page_key: pageKey,
          topic: cfg.topic,
          question: cfg.question,
          choice: pulseSelectedChip ? pulseSelectedChip.value : "",
          note: note,
          email: finalEmail,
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

  // Boot (zero MutationObserver overhead — Master DB is single source of truth)
  document.addEventListener("DOMContentLoaded", () => {
    hookDetailModal();
    schedulePulseForCurrentPage();

    window.addEventListener("hashchange", () => {
      setTimeout(() => {
        schedulePulseForCurrentPage();
      }, 250);
    });

    window.addEventListener("scroll", handleScrollTrigger, { passive: true });
  });
})();
