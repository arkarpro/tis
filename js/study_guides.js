// =========================================================================
// 📚 TIS Protected Study Guides Portal (Unified TIS_Users_DB — Option B)
// Supported Class Codes: DAE, EBA, PBI, SQL, EFBM
// =========================================================================

const TIS_SLIDES_API_URL = typeof USERS_DB_URL !== "undefined"
  ? USERS_DB_URL
  : (window.TIS_CONFIG && window.TIS_CONFIG.USERS_API_URL) || "https://script.google.com/macros/s/AKfycbwKjSsZdC1B1_ciKrxO48btuP9HF5-XiPWOKaaS2MAWIaeVVgyNIdsHloMtc8DCiatd8A/exec";

const TIS_STUDY_CLASSES = [
  { code: "DAE", label: "DAE (Excel Automation)" },
  { code: "EBA", label: "EBA (Excel Basics)" },
  { code: "EFBM", label: "EFBM (Business Mgmt)" },
  { code: "PBI", label: "PBI (Power BI)" },
  { code: "SQL", label: "SQL (Data Analytics)" }
];

let activeStudyClassCode = "DAE";

function ensureStudyGuidesModal() {
  if (document.getElementById("studyGuidesModal")) return;

  const modal = document.createElement("div");
  modal.id = "studyGuidesModal";
  modal.className = "hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm items-center justify-center p-3 sm:p-5";
  modal.innerHTML = `
    <div class="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0F172A] border border-slate-700/90 shadow-2xl overflow-hidden">
      <!-- Header -->
      <div class="px-5 py-4 bg-[#131C31] border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-9 h-9 rounded-xl bg-[#2F80ED]/20 border border-[#38BDF8]/40 flex items-center justify-center text-lg shrink-0">📚</span>
          <div class="min-w-0">
            <h3 class="text-sm sm:text-base font-extrabold text-white truncate">Student Study Guides</h3>
            <p class="text-[11px] text-slate-400 truncate">ခွင့်ပြုထားသော Gmail ဖြင့် Login ဝင်၍ Step-by-Step Guide များကို ဖတ်ရှုပါ</p>
          </div>
        </div>
        <button type="button" onclick="closeStudyGuidesModal()"
                class="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold transition shrink-0">
          ✕
        </button>
      </div>

      <!-- Class Tabs -->
      <div id="studyGuidesClassTabs" class="px-4 sm:px-6 py-2.5 bg-[#0B1220] border-b border-slate-800/80 flex flex-wrap gap-2 shrink-0"></div>

      <!-- Body -->
      <div id="studyGuidesBody" class="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
        <div class="text-center py-10 text-sm text-slate-400">Loading...</div>
      </div>
    </div>
  `;
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeStudyGuidesModal();
  });
  document.body.appendChild(modal);
}

function renderStudyClassTabs(selectedCode) {
  const tabsEl = document.getElementById("studyGuidesClassTabs");
  if (!tabsEl) return;
  tabsEl.innerHTML = TIS_STUDY_CLASSES.map(c => {
    const isActive = c.code === selectedCode;
    return `
      <button type="button" onclick="loadStudyGuidesCatalog('${c.code}')"
              class="px-3 py-1.5 rounded-lg text-xs font-bold border transition ${isActive
                ? "bg-[#2F80ED] border-[#38BDF8] text-white"
                : "bg-[#131C31] border-slate-800 text-slate-400 hover:text-white hover:border-slate-600"}">
        ${escapeHtml(c.label)}
      </button>
    `;
  }).join("");
}

function openStudyGuidesModal(classCode = "DAE") {
  ensureStudyGuidesModal();
  activeStudyClassCode = String(classCode || "DAE").toUpperCase();
  const modal = document.getElementById("studyGuidesModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  loadStudyGuidesCatalog(activeStudyClassCode);
}

function closeStudyGuidesModal() {
  const modal = document.getElementById("studyGuidesModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function renderStudyGuideGooglePrompt(bodyEl, classCode, message) {
  bodyEl.innerHTML = `
    <div class="max-w-md mx-auto my-6 p-6 rounded-2xl bg-[#131C31] border border-slate-700/80 text-center space-y-4">
      <div class="text-3xl">🔐</div>
      <h4 class="text-base font-bold text-white">Gmail ဖြင့် အတည်ပြုဝင်ရောက်ပါ</h4>
      <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(message)}</p>
      <div id="studyGuideGoogleBtn" class="flex justify-center pt-1"></div>
      <p class="text-[11px] text-slate-400">Student_Data စာရင်းတွင် ခွင့်ပြုထားသော Gmail ကိုသာ ရွေးချယ်ပေးပါ။</p>
    </div>
  `;

  if (typeof google !== "undefined" && google.accounts && google.accounts.id && typeof GOOGLE_CLIENT_ID !== "undefined") {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (res) => {
        if (res && res.credential) {
          localStorage.setItem("tis_google_token", res.credential);
          localStorage.setItem("tis_is_logged_in", "true");
          loadStudyGuidesCatalog(classCode);
        }
      }
    });
    google.accounts.id.renderButton(document.getElementById("studyGuideGoogleBtn"), {
      theme: "filled_blue",
      size: "large",
      shape: "pill",
      width: 260
    });
  }
}

async function loadStudyGuidesCatalog(classCode = "DAE") {
  activeStudyClassCode = String(classCode || "DAE").toUpperCase();
  renderStudyClassTabs(activeStudyClassCode);

  const bodyEl = document.getElementById("studyGuidesBody");
  if (!bodyEl) return;

  const token = localStorage.getItem("tis_google_token") || "";
  if (!token) {
    renderStudyGuideGooglePrompt(bodyEl, activeStudyClassCode, "Study Guides များကို ကြည့်ရှုရန် ခွင့်ပြုထားသော Gmail ဖြင့် Login ဝင်ရောက်ပေးပါ။");
    return;
  }

  bodyEl.innerHTML = `
    <div class="py-12 text-center space-y-3">
      <div class="w-8 h-8 mx-auto border-2 border-[#38BDF8] border-t-transparent rounded-full animate-spin"></div>
      <p class="text-xs text-slate-400">${escapeHtml(activeStudyClassCode)} သင်ခန်းစာစာရင်းကို စစ်ဆေးနေပါသည်...</p>
    </div>
  `;

  try {
    const res = await fetch(TIS_SLIDES_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "getSlideCatalog",
        id_token: token,
        class_code: activeStudyClassCode
      })
    });
    const data = await res.json();

    if (data.status !== "success") {
      localStorage.removeItem("tis_google_token");
      renderStudyGuideGooglePrompt(bodyEl, activeStudyClassCode, data.message || "Google Session သက်တမ်းကုန်သွားပါပြီ။ ပြန်လည် Login ဝင်ပေးပါ။");
      return;
    }

    const access = data.access || {};
    const catalog = data.catalog || [];
    const activeClassesStr = (access.activeClasses && access.activeClasses.length)
      ? access.activeClasses.join(", ")
      : "None";

    const statusBanner = access.allowed ? `
      <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold text-emerald-300">✅ ${escapeHtml(access.fullName || "Student")}</span>
            ${access.studentId ? `<span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-[#38BDF8]">${escapeHtml(access.studentId)}</span>` : ""}
            <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-[10px] font-bold text-emerald-300">${escapeHtml(activeStudyClassCode)} • Active</span>
          </div>
          <p class="text-[11px] text-slate-400">${escapeHtml(data.email || "")} • Enrolled Classes: <strong class="text-slate-200">${escapeHtml(activeClassesStr)}</strong></p>
        </div>
        <button type="button" onclick="localStorage.removeItem('tis_google_token'); loadStudyGuidesCatalog('${escapeHtml(activeStudyClassCode)}')"
                class="px-3 py-1.5 rounded-lg bg-[#0B1220] border border-slate-700 hover:border-[#38BDF8] text-[11px] text-slate-300 hover:text-white transition shrink-0">
          Switch Gmail
        </button>
      </div>
    ` : `
      <div class="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <p class="text-xs text-red-300 font-semibold">${escapeHtml(access.reason || "သင်၏ Gmail သည် ဤအတန်းအတွက် Active ခွင့်ပြုချက် မရှိသေးပါ။")}</p>
          <p class="text-[11px] text-slate-400">Active Classes on your account: <strong class="text-slate-200">${escapeHtml(activeClassesStr)}</strong></p>
        </div>
        <button type="button" onclick="localStorage.removeItem('tis_google_token'); loadStudyGuidesCatalog('${escapeHtml(activeStudyClassCode)}')"
                class="px-3 py-1.5 rounded-lg bg-[#0B1220] border border-slate-700 text-[11px] text-slate-200 transition shrink-0">
          Switch Gmail
        </button>
      </div>
    `;

    const gridHtml = catalog.length === 0 ? `
      <div class="p-8 text-center text-xs text-slate-400">${escapeHtml(activeStudyClassCode)} အတန်းအတွက် ထုတ်ပြန်ထားသော Study Guide မရှိသေးပါ။</div>
    ` : `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${catalog.map(item => `
          <div class="p-4 rounded-xl border transition flex flex-col justify-between gap-3 ${item.unlocked ? "bg-[#131C31] border-[#38BDF8]/35 hover:border-[#38BDF8]" : "bg-[#0B1220]/70 border-slate-800/80 opacity-75"}">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${item.unlocked ? "bg-[#2F80ED]/20 text-[#38BDF8] border border-[#38BDF8]/40" : "bg-slate-800 text-slate-400"}">
                  Day ${String(item.day_no).padStart(2, "0")} • ${escapeHtml(item.lesson_id)}
                </span>
                <span class="text-xs">${item.unlocked ? "🔓" : "🔒"}</span>
              </div>
              <h4 class="text-xs sm:text-sm font-bold text-white leading-snug">${escapeHtml(item.title_en || item.lesson_id)}</h4>
              ${item.title_mm ? `<p class="text-[11px] text-slate-400 leading-relaxed">${escapeHtml(item.title_mm)}</p>` : ""}
            </div>
            ${item.unlocked ? `
              <div class="space-y-2">
                <a href="slides/study_guide.html?id=${encodeURIComponent(item.lesson_id)}" target="_blank" rel="noopener"
                   class="block w-full py-2 px-3 rounded-lg bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white text-xs font-bold text-center transition">
                  📖 Open Step-by-Step Guide ↗
                </a>
                ${(() => {
                  const vids = String(item.video_url || "").split(",").map(v => v.trim()).filter(Boolean);
                  if (!vids.length) return "";
                  return `<div class="flex flex-wrap gap-1.5">${vids.map((url, idx) => `
                    <a href="${escapeHtml(url)}" target="_blank" rel="noopener"
                       class="flex-1 min-w-[90px] py-1.5 px-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-300 text-[11px] font-bold text-center transition">
                      ${vids.length === 1 ? "🎬 Lesson Video ↗" : `🎬 Video ${idx + 1} ↗`}
                    </a>
                  `).join("")}</div>`;
                })()}
              </div>
            ` : `
              <div class="w-full py-2 px-3 rounded-lg bg-slate-800/70 text-slate-400 text-[11px] font-semibold text-center">
                🔒 Access Locked
              </div>
            `}
          </div>
        `).join("")}
      </div>
    `;

    bodyEl.innerHTML = `${statusBanner}${gridHtml}`;
  } catch (err) {
    bodyEl.innerHTML = `<div class="p-6 text-center text-xs text-red-300">Server နှင့် ချိတ်ဆက်၍ မရပါ။ ထပ်မံကြိုးစားကြည့်ပါ။</div>`;
  }
}
