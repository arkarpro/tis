// =========================================================================
// 🌐 The Insights Solution (TIS V2) - Executive Portal Router & Controller
// =========================================================================

const VALID_PAGES = [
  "about",
  "course_excel_basic",
  "course_excel_biz",
  "course_data_analysis",
  "course_powerbi",
  "course_sql",
  "excel_hacks",
  "mock_excel",
  "mock_pl300",
  "projects",
  "videos",
  "articles",
  "review",
  "qna",
  "interview"
];

const COURSE_PAGES = new Set([
  "course_excel_basic",
  "course_excel_biz",
  "course_data_analysis",
  "course_powerbi",
  "course_sql"
]);

const PAGE_META = {
  about: {
    tag: "Executive Overview",
    heading: "Welcome to The Insights Solution",
    subtitle: "Master Power BI, Excel Automation, SQL & Data Strategy with 16+ years of real-world financial & enterprise experience."
  },
  course_excel_basic: {
    tag: "Google Meet Live • 10 Days",
    heading: "Excel Basic to Advance",
    subtitle: "၁၀ ရက် (နာရီ ၂၀) အတွင်း Excel အခြေခံမှစ၍ လုပ်ငန်းခွင်သုံး Advance Level (Lookup, Tables, PivotTable, Dynamic Arrays & Executive Dashboard) အထိ ယုံကြည်မှုအပြည့်ဖြင့် အသုံးချနိုင်ရန် Google Meet Live Class ဖြင့် လက်တွေ့သင်ကြားပေးပါသည်။"
  },
  course_excel_biz: {
    tag: "Video Class",
    heading: "Excel For Business Management",
    subtitle: "လုပ်ငန်းခွင်သုံး Excel အခြေခံမှ လက်တွေ့အသုံးချမှုအထိ — Bank Statement ရှင်းလင်းခြင်း၊ Table Structure များ စနစ်တကျ တည်ဆောက်ခြင်းနှင့် Pivot Tables သုံး၍ Report ဆွဲနည်းများကို လုပ်ငန်းခွင်တွင် တိုက်ရိုက်အသုံးတည့်စေမည့် Video Class ဖြင့် အချိန်မရွေး လေ့လာနိုင်ပါသည်။"
  },
  course_data_analysis: {
    tag: "Live Zoom Class",
    heading: "Data Analysis Full Package in Excel",
    subtitle: "နေ့စဉ် Manual အလုပ်များကို ခလုတ်တစ်ချက်နှိပ်ရုံ (One-Click Automation) ဖြင့် Raw Data စုစည်းခြင်း၊ Auto Reconciliation နှင့် Management Dashboard များ အလိုအလျောက် ထွက်လာအောင် တည်ဆောက်တတ်စေပြီး သင့် Career နှင့် လုပ်ငန်းခွင်တိုးတက်မှုအတွက် တန်ဖိုးမဖြတ်နိုင်သော အချိန်နှင့် စွမ်းဆောင်ရည်ကို Zoom Live ဖြင့် လက်တွေ့သင်ကြားပေးပါသည်။"
  },
  course_powerbi: {
    tag: "Master Class • 22 Modules",
    heading: "Power BI Basic to Master",
    subtitle: "End-to-End Business Intelligence စနစ် တည်ဆောက်နိုင်ရန် — Power Query Data Prep၊ Star Schema Modeling၊ Time Intelligence & Advanced DAX နှင့် Executive Live Dashboards (Sales, Finance, 360° Customer) များကို Basic မှ Master အထိ သင်ကြားပေးပါသည်။"
  },
  course_sql: {
    tag: "Database & Analytics • 57 Modules",
    heading: "SQL for Data Exploration & Data Warehouse",
    subtitle: "Enterprise Database နှင့် Data Warehouse ကိုင်တွယ်နိုင်ရန် — SQL Querying, Joins, CTEs, Window Functions, Query Performance Tuning နှင့် Bronze/Silver/Gold Medallion Architecture တို့ကို Module ၅၇ ခုဖြင့် စနစ်တကျ လေ့လာနိုင်ပါသည်။"
  },
  excel_hacks: {
    tag: "Free Resource • 100+ Tips",
    heading: "Excel 100+ Hacks & Formulas",
    subtitle: "လုပ်ငန်းခွင်တွင် အချိန်ကုန်သက်သာပြီး စွမ်းဆောင်ရည် တိုးတက်စေလိုသော စေတနာဖြင့် Excel Formulas, Shortcuts နှင့် Pro Tricks ၁၀၀ ကျော်ကို လက်တွေ့လေ့ကျင့်ရန် ဖိုင်များနှင့်တကွ အခမဲ့ Download ချ အသုံးပြုလေ့လာနိုင်ရန် မျှဝေပေးထားပါသည်။"
  },
  mock_excel: {
    tag: "Skills Evaluation • 100 Questions",
    heading: "Excel Skills စစ်ဆေးမယ်",
    subtitle: "မိမိ၏ Excel ကျွမ်းကျင်မှုအဆင့် (Level 1 မှ 5 အထိ) ကို မေးခွန်း ၁၀၀ ဖြင့် ကိုယ်တိုင်စစ်ဆေးနိုင်ရန်နှင့် အောင်မြင်ပါက TIS Digital Certificate ရယူကာ Career အတွက် အထောက်အကူပြုစေရန် အခမဲ့ စီစဉ်ပေးထားပါသည်။"
  },
  mock_pl300: {
    tag: "Certification Simulator • 145 Questions",
    heading: "Power BI Analysis Skills (PL-300 Mock)",
    subtitle: "Microsoft Power BI Data Analyst (PL-300) စာမေးပွဲအတွက် ကြိုတင်ပြင်ဆင်ရာတွင် အထောက်အကူဖြစ်စေရန် Prepare Data, Model, DAX, Visualize နှင့် Deploy အပိုင်းများကို Mock Test ၅ စုံ (မေးခွန်း ၁၄၅ ခု) ဖြင့် အခမဲ့ လေ့ကျင့်နိုင်ပါသည်။"
  },
  projects: {
    tag: "Portfolio & Case Studies",
    heading: "Featured Live Data Projects",
    subtitle: "TIS သင်တန်းများတွင် သင်ကြားရင်း လက်တွေ့တည်ဆောက် အသုံးပြုထားသော Power BI Live Dashboards, SQL Data Warehouse, Python EDA နှင့် Streamlit Web App Project များကို ကိုယ်တိုင် နှိပ်ကြည့်စမ်းသပ် လေ့လာနိုင်ပါသည်။"
  },
  videos: {
    tag: "Video Library • YouTube Playlists",
    heading: "TIS Video Tutorials & Playlists",
    subtitle: "Playlist အလိုက် စုစည်းထားသော Excel, Power BI နှင့် SQL သင်ခန်းစာ ဗီဒီယိုများကို Website ထဲတွင် တိုက်ရိုက် အစဉ်လိုက် ကြည့်ရှုလေ့လာနိုင်ပါသည်။"
  },
  articles: {
    tag: "Knowledge Hub",
    heading: "Data Analytics & Automation Articles",
    subtitle: "DAX, Power Query နှင့် Business Intelligence ဆိုင်ရာ ဆောင်းပါးများ။"
  },
  review: {
    tag: "Student Testimonials • 60+ Reviews",
    heading: "Student Reviews & Feedback",
    subtitle: "TIS သင်တန်းသား/သူ ၁,၅၀၀+ ကျော်ထဲမှ လုပ်ငန်းခွင်အသုံးချမှု အတွေ့အကြုံများနှင့် စစ်မှန်သော သုံးသပ်ချက် (Testimonials) များကို ဖတ်ရှုလေ့လာနိုင်ပါသည်။"
  },
  qna: {
    tag: "Help & FAQ",
    heading: "Frequently Asked Questions",
    subtitle: "လုပ်ငန်းခွင် Data အခက်အခဲများကို အတူတကွ ဖြေရှင်းနိုင်စေရန် Excel, Power BI နှင့် SQL ဆိုင်ရာ အမေးများသော မေးခွန်းများနှင့် လက်တွေ့ဖြေရှင်းနည်းများကို အခမဲ့ စုစည်းမျှဝေပေးထားပါသည်။"
  },
  interview: {
    tag: "Career Prep • Interview Q&A",
    heading: "Data & BI Workplace Interview Questions",
    subtitle: "Data Analyst, BI Developer နှင့် Reporting Specialist အလုပ်အင်တာဗျူးများတွင် ယုံကြည်မှုရှိရှိ ဖြေဆိုနိုင်စေရန် Junior မှ Senior အဆင့်အထိ Technical Question များနှင့် ဖြေဆိုနည်းများကို အခမဲ့ လေ့လာနိုင်ပါသည်။"
  }
};

const TAB_MAP = {
  course_excel_basic: { tab: "C_EBA", folder: "courses", action: "သင်တန်း အပ်နှံရန်" },
  course_excel_biz: { tab: "C_EFBM", folder: "courses", action: "သင်တန်း အပ်နှံရန်" },
  course_data_analysis: { tab: "C_DAE", folder: "courses", action: "သင်တန်း အပ်နှံရန်" },
  course_powerbi: { tab: "C_PBI", folder: "courses", action: "သင်တန်း အပ်နှံရန်" },
  course_sql: { tab: "C_SQL", folder: "courses", action: "သင်တန်း အပ်နှံရန်" },
  excel_hacks: { tab: "F_Hacks", folder: "hacks", action: "File ဒေါင်းလုဒ်ရယူရန်" },
  projects: { tab: "Projects", folder: "projects", action: "Live Demo ကြည့်မည်" },
  videos: { tab: "F_Videos", folder: "videos", action: "Watch Video" },
  videos: {
    tag: "Video Library • YouTube Playlists",
    heading: "TIS Video Tutorials & Playlists",
    subtitle: "Playlist အလိုက် စုစည်းထားသော Excel, Power BI နှင့် SQL သင်ခန်းစာ ဗီဒီယိုများကို Website ထဲတွင် တိုက်ရိုက် အစဉ်လိုက် ကြည့်ရှုလေ့လာနိုင်ပါသည်။"
  },
  articles: { tab: "F_Article", folder: "articles", action: "ဆောင်းပါး ဖတ်မည်" },
  review: { tab: "Reviews", folder: "reviews", action: "Viber ဖြင့် မေးမြန်းရန်" },
  qna: { tab: "Q&A", folder: "qna", action: "Viber ဖြင့် မေးမြန်းရန်" }
};

let currentPage = "about";
let currentDataset = [];
let currentCategoryFilter = "All";
let interviewDataset = [];
let interviewLevelFilter = "All";
let interviewTopicFilter = "All";

function applySiteConfigScopes(rows) {
  if (!Array.isArray(rows)) return;
  rows.forEach((row) => {
    const active = row.Is_Active === true || String(row.Is_Active).toUpperCase() === "TRUE";
    if (!active) return;
    const key = String(row.Setting_Key || "").trim();
    if (key.startsWith("scope_") && row.Value_Text) {
      const pageKey = key.replace("scope_", "");
      if (PAGE_META[pageKey]) {
        PAGE_META[pageKey].subtitle = String(row.Value_Text).trim();
        if (currentPage === pageKey) {
          const subEl = document.getElementById("moduleSubtitle");
          if (subEl) subEl.textContent = PAGE_META[pageKey].subtitle;
        }
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  syncAuthNavbar();
  fetchTabData("SITE_Config", false, applySiteConfigScopes).then(applySiteConfigScopes).catch(() => {});
  const initialHash = window.location.hash.replace("#", "").trim();
  const target = VALID_PAGES.includes(initialHash) ? initialHash : "about";
  loadPage(target, false);

  window.addEventListener("hashchange", () => {
    const next = window.location.hash.replace("#", "").trim() || "about";
    loadPage(VALID_PAGES.includes(next) ? next : "about", false);
  });
});

// Dark / Light Mode Theme System
function initTheme() {
  const saved = localStorage.getItem("tis_theme") || "dark";
  applyTheme(saved);
}

function toggleTheme() {
  const isLight = document.body.classList.contains("light-mode");
  const next = isLight ? "dark" : "light";
  localStorage.setItem("tis_theme", next);
  applyTheme(next);
}

function applyTheme(mode) {
  const isLight = mode === "light";
  document.body.classList.toggle("light-mode", isLight);
  const iconEl = document.getElementById("themeToggleIcon");
  const textEl = document.getElementById("themeToggleLabel");
  if (iconEl) iconEl.textContent = isLight ? "🌙" : "☀️";
  if (textEl) textEl.textContent = isLight ? "Dark" : "Light";
}

const NAV_GROUPS = {
  courses: ["course_excel_basic", "course_excel_biz", "course_data_analysis", "course_powerbi", "course_sql"],
  resources: ["excel_hacks", "mock_excel", "mock_pl300", "projects", "interview"],
  community: ["review", "qna"]
};

function getNavGroupForPage(pageName) {
  for (const [grp, pages] of Object.entries(NAV_GROUPS)) {
    if (pages.includes(pageName)) return grp;
  }
  return pageName === "videos" ? "videos" : null;
}

function selectNavGroup(groupKey) {
  closeAllNavMenus();
  const pages = NAV_GROUPS[groupKey];
  if (!pages || !pages.length) return;
  // Always switch to the first tab of the group unless already inside that group
  const target = pages.includes(currentPage) ? currentPage : pages[0];
  loadPage(target);
}

function syncSubNavBar(pageName) {
  const grp = getNavGroupForPage(pageName);
  const subBar = document.getElementById("subNavBar");

  // Highlight top-level nav button
  ["courses", "resources", "videos", "community"].forEach((k) => {
    const btn = document.getElementById(`navBtn-${k}`);
    const mobBtn = document.getElementById(`mobNavBtn-${k}`);
    if (btn) btn.classList.toggle("is-active", grp === k);
    if (mobBtn) mobBtn.classList.toggle("is-active", grp === k);
  });

  if (!subBar) return;
  if (grp && NAV_GROUPS[grp]) {
    subBar.classList.remove("hidden");
    ["courses", "resources", "community"].forEach((k) => {
      const panel = document.getElementById(`subNav-${k}`);
      if (panel) panel.classList.toggle("hidden", k !== grp);
    });
  } else {
    subBar.classList.add("hidden");
    ["courses", "resources", "community"].forEach((k) => {
      const panel = document.getElementById(`subNav-${k}`);
      if (panel) panel.classList.add("hidden");
    });
  }
}

function toggleMobileNav() {
  const mobile = document.getElementById("mobileNavDrawer");
  const authDrop = document.getElementById("navAuthDropdown");
  if (authDrop) authDrop.classList.add("hidden");
  if (mobile) mobile.classList.toggle("hidden");
}

function closeAllNavMenus() {
  const mobile = document.getElementById("mobileNavDrawer");
  const authDrop = document.getElementById("navAuthDropdown");
  if (mobile) mobile.classList.add("hidden");
  if (authDrop) authDrop.classList.add("hidden");
}

document.addEventListener("click", (e) => {
  const nav = document.getElementById("topNavbar");
  if (nav && !nav.contains(e.target)) {
    closeAllNavMenus();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllNavMenus();
});

function confirmLogout() {
  closeAllNavMenus();
  if (typeof logoutUser === "function") logoutUser();
}

function syncAuthNavbar() {
  const authBtn = document.getElementById("navAuthBtn");
  const authLabel = document.getElementById("navAuthLabel");
  const authCaret = document.getElementById("navAuthCaret");
  const authDropdown = document.getElementById("navAuthDropdown");
  const authDropdownName = document.getElementById("navAuthDropdownName");
  if (!authBtn || !authLabel) return;

  if (typeof checkLoginStatus === "function" && checkLoginStatus()) {
    const name = localStorage.getItem("tis_user_name") || "Student";
    authLabel.textContent = name;
    if (authCaret) authCaret.classList.remove("hidden");
    if (authDropdownName) authDropdownName.textContent = name;
    authBtn.onclick = (e) => {
      e.stopPropagation();
      const mega = document.getElementById("navMegaMenu");
      const mobile = document.getElementById("mobileNavDrawer");
      if (mega) mega.classList.add("hidden");
      if (mobile) mobile.classList.add("hidden");
      if (authDropdown) authDropdown.classList.toggle("hidden");
    };
  } else {
    authLabel.textContent = "Login";
    if (authCaret) authCaret.classList.add("hidden");
    if (authDropdown) authDropdown.classList.add("hidden");
    authBtn.onclick = () => {
      closeAllNavMenus();
      if (typeof openLoginModal === "function") openLoginModal();
    };
  }
}

function trackTisEvent(eventName, params = {}) {
  try {
    if (typeof window.gtag === "function") {
      const deviceType = window.innerWidth < 768 ? "mobile" : (window.innerWidth < 1024 ? "tablet" : "desktop");
      window.gtag("event", eventName, { device_type: deviceType, ...params });
    }
  } catch (_) {}
}

async function loadPage(pageName, updateHash = true) {
  if (!VALID_PAGES.includes(pageName)) pageName = "about";
  currentPage = pageName;
  currentCategoryFilter = "All";

  if (updateHash && window.location.hash !== `#${pageName}`) {
    history.pushState(null, "", `#${pageName}`);
  }

  syncSubNavBar(pageName);
  syncFloatingSqlWebBadge(pageName);
  trackTisEvent("tis_page_view", { page_name: pageName, page_group: getNavGroupForPage(pageName) || "home" });

  document.querySelectorAll(".exec-nav-btn").forEach((btn) => {
    const isMatch = btn.dataset.page === pageName;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
  });

  const meta = PAGE_META[pageName] || PAGE_META.about;
  const tagEl = document.getElementById("moduleTag");
  const headEl = document.getElementById("moduleHeading");
  const subEl = document.getElementById("moduleSubtitle");
  if (tagEl) tagEl.textContent = meta.tag;
  if (headEl) headEl.textContent = meta.heading;
  if (subEl) subEl.textContent = meta.subtitle;

  const view = document.getElementById("app-view");
  if (!view) return;

  view.classList.remove("animate-panel");
  void view.offsetWidth;
  view.classList.add("animate-panel");

  if (pageName === "about") {
    renderAboutOverview(view);
  } else if (pageName === "mock_excel") {
    renderMockExcel(view);
  } else if (pageName === "mock_pl300") {
    renderMockPL300(view);
  } else if (pageName === "videos") {
    await renderVideoHubPage(view);
  } else if (pageName === "interview") {
    await renderInterviewPage(view);
  } else if (TAB_MAP[pageName]) {
    await renderDynamicJsonPage(view, pageName, TAB_MAP[pageName]);
  }

  if (updateHash) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function renderAboutOverview(container) {
  container.innerHTML = `
    <div class="space-y-6">
      <div class="rounded-2xl bg-[#131C31] border border-slate-800/90 p-5 sm:p-7 shadow-xl">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div class="lg:col-span-5 rounded-xl overflow-hidden bg-[#0B1220] border border-slate-800">
            <img src="Media_Files/about/profile.webp" alt="Sayar Arkar Linn"
                 onerror="this.src='Media_Files/profile.webp'"
                 class="w-full h-auto object-contain block mx-auto" />
          </div>
          <div class="lg:col-span-7 space-y-4">
            <div class="flex flex-wrap gap-2">
              <span class="px-2.5 py-1 rounded-md bg-[#0D9488]/15 border border-[#0D9488]/30 text-[#0D9488] text-xs font-semibold">Lead Instructor & Founder</span>
              <span class="px-2.5 py-1 rounded-md bg-[#2F80ED]/15 border border-[#38BDF8]/30 text-[#38BDF8] text-xs font-semibold">Data Insights Manager (US-Based)</span>
              <span class="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-400/35 text-amber-400 text-xs font-semibold">Senior Executive Team Member</span>
              <span class="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">Corporate Data Strategist</span>
            </div>
            <h3 class="text-2xl font-bold text-[#F8FAFC]">Arkar Linn</h3>
            <p class="text-sm text-[#94A3B8] leading-relaxed">
              ဘဏ္ဍာရေးဝန်ဆောင်မှု လုပ်ငန်းနယ်ပယ်တွင် ၂၀၁၅ ခုနှစ်မှစ၍ Credit Officer, Credit Supervisor, Branch Manager နှင့် Credit Analysis Manager အဖြစ် အဆင့်ဆင့် တာဝန်ယူခဲ့ပြီး PAR Management စနစ်များကို ဒေတာခွဲခြမ်းစိတ်ဖြာမှုဖြင့် အောင်မြင်စွာ ဦးဆောင်ခဲ့သူ ဖြစ်ပါသည်။ လက်ရှိတွင် US-Based ကုမ္ပဏီတစ်ခု၌ Data Insights Manager အဖြစ် တာဝန်ထမ်းဆောင်နေသည့်အပြင် Senior Executive Team Member တစ်ဦးအဖြစ်ပါ ပူးတွဲပါဝင်လျက် မဟာဗျူဟာမြောက် Data-Driven ဆုံးဖြတ်ချက်များကို ဦးဆောင်ဖော်ဆောင်နေသူ ဖြစ်ပါသည်။ ၂၀၁၂ ခုနှစ်မှ စတင်စုဆောင်းခဲ့သော နိုင်ငံတကာအဆင့် Data Analytics နှင့် Automation အတွေ့အကြုံများကို မြန်မာနိုင်ငံရှိ စီးပွားရေးလုပ်ငန်းများနှင့် လူငယ်များထံ လက်တွေ့ကျကျ မျှဝေပေးလျက်ရှိပါသည်။
            </p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 tabular-nums">
              <div class="kpi-card p-3.5 text-center">
                <div class="text-xl font-bold text-[#38BDF8]">16+ Yrs</div>
                <div class="text-[11px] text-slate-400 mt-0.5">Data Experience</div>
              </div>
              <div class="kpi-card p-3.5 text-center">
                <div class="text-xl font-bold text-[#0D9488]">1,500+</div>
                <div class="text-[11px] text-slate-400 mt-0.5">Students Trained</div>
              </div>
              <div class="kpi-card p-3.5 text-center">
                <div class="text-xl font-bold text-[#F8FAFC]">100%</div>
                <div class="text-[11px] text-slate-400 mt-0.5">Hands-on Practical</div>
              </div>
              <div class="kpi-card p-3.5 text-center">
                <div class="text-xl font-bold text-amber-400">5.0 ⭐</div>
                <div class="text-[11px] text-slate-400 mt-0.5">Student Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-300">⚡ Direct Access — Courses, Free Resources & Skills Tests</h4>
          <span class="text-xs text-slate-500">Click to launch</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button type="button" onclick="loadPage('course_excel_basic')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center text-lg shrink-0">📗</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">Google Meet Live • 10 Days</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Excel Basic to Advance</h5>
              <p class="text-xs text-[#94A3B8] mt-1">၁၀ ရက် (နာရီ ၂၀) အတွင်း Basic မှ Advance Dashboard အထိ</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('course_excel_biz')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-[#0D9488]/20 border border-[#0D9488]/40 text-[#0D9488] flex items-center justify-center text-lg shrink-0">📊</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-[#0D9488]">Video Class</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Excel For Business Management</h5>
              <p class="text-xs text-[#94A3B8] mt-1">စီးပွားရေးလုပ်ငန်းမရှိမဖြစ် လက်တွေ့ သင်ကြားစနစ်</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('course_data_analysis')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-[#2F80ED]/20 border border-[#38BDF8]/40 text-[#38BDF8] flex items-center justify-center text-lg shrink-0">🎓</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">Live Zoom Class</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Excel Automation Full Package</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Excel Master Level Automation Full Package</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('course_powerbi')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-400 flex items-center justify-center text-lg shrink-0">📈</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-amber-400">Master Class</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Power BI Basic to Master</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Basic မှ Master Level Automated Dashboard တည်ဆောက်သင်တန်း</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('course_sql')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 flex items-center justify-center text-lg shrink-0">🗄️</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">57 Modules • Master</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">SQL for Data Exploration & Warehouse</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Database, Window Functions, Query Tuning & Data Warehouse</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('excel_hacks')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-[#0D9488]/20 border border-[#0D9488]/40 text-[#0D9488] flex items-center justify-center text-lg shrink-0">📖</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-[#0D9488]">Free Resource</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">EXCEL Formula အခမဲ့လေ့လာရန်</h5>
              <p class="text-xs text-[#94A3B8] mt-1">လုပ်ငန်းခွင်သုံး လက်တွေ့ Formulas & Hacks 100+</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('mock_excel')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-[#2F80ED]/20 border border-[#38BDF8]/40 text-[#38BDF8] flex items-center justify-center text-lg shrink-0">🎯</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">100 Questions</span>
                ${localStorage.getItem('tis_best_excel_quiz') ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 tabular-nums">🏆 Best: ${escapeHtml(localStorage.getItem('tis_best_excel_quiz'))}%</span>` : ""}
              </div>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Excel Skills စစ်ဆေးမယ်</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Level 1 မှ 5 အထိ လက်တွေ့ စစ်ဆေးခြင်း</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('mock_pl300')" class="kpi-card p-5 text-left flex items-start gap-3.5 group sm:col-span-2 lg:col-span-2">
            <div class="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 flex items-center justify-center text-lg shrink-0">🏆</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">145 Questions • Microsoft Certification</span>
                ${localStorage.getItem('tis_best_pl300_mock') ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 tabular-nums">🏆 Best: ${escapeHtml(localStorage.getItem('tis_best_pl300_mock'))}%</span>` : ""}
              </div>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Power BI Analysis Skills စစ်ဆေးမယ် (PL-300 Mock Test ၅ စုံ)</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Prepare Data, Model & DAX, Visualize, Deploy & Full Simulator စာမေးပွဲခန်း</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('interview')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-300 flex items-center justify-center text-lg shrink-0">💼</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-purple-300">Career Prep</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Interview Q&A</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Junior, Mid & Senior အင်တာဗျူး မေးခွန်းများ</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('videos')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300 flex items-center justify-center text-lg shrink-0">🎬</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-rose-300">YouTube Playlists</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">TIS Video Library</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Power BI &amp; Excel Playlist သင်ခန်းစာ ဗီဒီယိုများ</p>
            </div>
          </button>

          <button type="button" onclick="loadPage('projects')" class="kpi-card p-5 text-left flex items-start gap-3.5 group">
            <div class="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center text-lg shrink-0">🚀</div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">Portfolio &amp; Demos</span>
              <h5 class="text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8] transition mt-0.5">Featured Live Projects</h5>
              <p class="text-xs text-[#94A3B8] mt-1">Power BI, SQL &amp; Python လက်တွေ့ Project များ</p>
            </div>
          </button>
        </div>

        <a href="viber://chat?number=%2B959425320949"
           class="mt-4 rounded-2xl bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] border border-[#38BDF8]/50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-[#2F80ED]/25 hover:brightness-110 transition">
          <div class="flex items-center gap-4">
            <div class="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center text-xl shrink-0">💬</div>
            <div>
              <h5 class="text-base font-bold text-white">TIS သို့ တိုက်ရိုက်ဆက်သွယ်ရန် (Viber Chat: 09 425 320 949)</h5>
              <p class="text-xs text-blue-100 mt-0.5">သင်တန်းအပ်နှံမှုနှင့် Corporate Training များအတွက် တိုက်ရိုက် ဆွေးနွေးမေးမြန်းနိုင်ပါသည်</p>
            </div>
          </div>
          <span class="px-4 py-2 rounded-xl bg-white text-[#1D4ED8] text-xs font-bold shrink-0">Chat on Viber ➔</span>
        </a>
      </div>
    </div>
  `;
}

// =========================================================================
// 💼 INTERVIEW Q&A PAGE (Level + Topic Filters & Think-First Study Mode)
// =========================================================================
async function renderInterviewPage(container) {
  container.innerHTML = `
    <div class="flex items-center justify-center py-16">
      <div class="w-8 h-8 border-2 border-slate-700 border-t-[#38BDF8] rounded-full animate-spin"></div>
    </div>
  `;

  interviewLevelFilter = "All";
  interviewTopicFilter = "All";

  const data = await fetchTabData("Interview", false, (liveData) => {
    if (currentPage === "interview") {
      interviewDataset = normalizeInterview(liveData);
      renderInterviewShell(container);
    }
  });

  interviewDataset = normalizeInterview(data);
  renderInterviewShell(container);
}

function normalizeInterview(raw) {
  return (raw || [])
    .filter((item) => item.Is_Active === true || String(item.Is_Active).toUpperCase() === "TRUE" || item.Is_Active === "" || item.Is_Active === undefined)
    .sort((a, b) => (parseInt(a.Order, 10) || 999) - (parseInt(b.Order, 10) || 999));
}

function renderInterviewShell(container) {
  if (!interviewDataset.length) {
    container.innerHTML = `<div class="kpi-card p-10 text-center text-sm text-slate-400">Interview မေးခွန်းများ မရှိသေးပါခင်ဗျာ။</div>`;
    return;
  }

  const levels = ["All", "Junior", "Mid-Level", "Senior"];
  const topics = ["All", "Excel", "Power BI", "SQL", "Data Strategy"];

  container.innerHTML = `
    <div class="space-y-5">
      <div class="rounded-2xl bg-[#131C31] border border-slate-800/90 p-4 sm:p-5 space-y-3.5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="relative flex-1 max-w-md">
            <svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input type="text" id="interviewSearchInput" oninput="applyInterviewFilters()"
                   placeholder="မေးခွန်း သို့မဟုတ် Keyword (ဥပမာ DAX, JOIN, XLOOKUP) ရှာပါ..."
                   class="w-full pl-10 pr-4 py-2 rounded-lg bg-[#0B1220] border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8] transition" />
          </div>
          <div class="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
            <span>Showing <strong id="interviewCount" class="text-[#38BDF8]">${interviewDataset.length}</strong> questions</span>
            <button type="button" onclick="refreshInterviewFromSheet()" class="px-2.5 py-1 rounded-lg bg-[#0B1220] border border-slate-700 hover:border-[#38BDF8] text-[11px] text-slate-300 hover:text-white transition">🔄 Sync DB</button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/70">
          <span class="text-[11px] font-semibold text-slate-400 mr-1">Level:</span>
          ${levels.map((lv) => `
            <button type="button" data-level="${lv}" onclick="setInterviewLevel('${lv}')"
                    class="int-level-pill px-3 py-1 rounded-lg text-xs font-semibold border transition ${lv === 'All' ? 'bg-[#2F80ED] border-[#38BDF8] text-white' : 'bg-[#0B1220]/70 border-slate-800 text-slate-400 hover:text-white'}">
              ${lv}
            </button>
          `).join("")}

          <span class="text-[11px] font-semibold text-slate-400 ml-2 mr-1">Topic:</span>
          ${topics.map((tp) => `
            <button type="button" data-topic="${tp}" onclick="setInterviewTopic('${tp}')"
                    class="int-topic-pill px-3 py-1 rounded-lg text-xs font-semibold border transition ${tp === 'All' ? 'bg-[#0D9488] border-[#0D9488] text-white' : 'bg-[#0B1220]/70 border-slate-800 text-slate-400 hover:text-white'}">
              ${tp}
            </button>
          `).join("")}
        </div>
      </div>

      <div id="interviewGrid" class="grid grid-cols-1 lg:grid-cols-2 gap-4"></div>
    </div>
  `;

  applyInterviewFilters();
}

function setInterviewLevel(lv) {
  interviewLevelFilter = lv;
  document.querySelectorAll(".int-level-pill").forEach((b) => {
    const active = b.dataset.level === lv;
    b.className = `int-level-pill px-3 py-1 rounded-lg text-xs font-semibold border transition ${active ? 'bg-[#2F80ED] border-[#38BDF8] text-white' : 'bg-[#0B1220]/70 border-slate-800 text-slate-400 hover:text-white'}`;
  });
  applyInterviewFilters();
}

function setInterviewTopic(tp) {
  interviewTopicFilter = tp;
  document.querySelectorAll(".int-topic-pill").forEach((b) => {
    const active = b.dataset.topic === tp;
    b.className = `int-topic-pill px-3 py-1 rounded-lg text-xs font-semibold border transition ${active ? 'bg-[#0D9488] border-[#0D9488] text-white' : 'bg-[#0B1220]/70 border-slate-800 text-slate-400 hover:text-white'}`;
  });
  applyInterviewFilters();
}

function applyInterviewFilters() {
  const grid = document.getElementById("interviewGrid");
  const countEl = document.getElementById("interviewCount");
  const q = String(document.getElementById("interviewSearchInput")?.value || "").trim().toLowerCase();
  if (!grid) return;

  const filtered = interviewDataset.filter((item) => {
    const lvMatch = interviewLevelFilter === "All" || String(item.Level || "").toLowerCase() === interviewLevelFilter.toLowerCase();
    const tpMatch = interviewTopicFilter === "All" || String(item.Topic || "").toLowerCase() === interviewTopicFilter.toLowerCase();
    const qMatch = !q || `${item.Question} ${item.Answer_MD} ${item.Topic} ${item.Level}`.toLowerCase().includes(q);
    return lvMatch && tpMatch && qMatch;
  });

  if (countEl) countEl.textContent = filtered.length;

  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full kpi-card p-10 text-center text-sm text-slate-400">ရွေးချယ်ထားသော Filter နှင့် ကိုက်ညီသည့် မေးခွန်း မတွေ့ပါ။</div>`;
    return;
  }

  grid.innerHTML = filtered.map((item, idx) => {
    const id = escapeHtml(item.ID || `INT-${idx + 1}`);
    const level = escapeHtml(item.Level || "Mid-Level");
    const topic = escapeHtml(item.Topic || "Analytics");
    const levelColor = level === "Senior"
      ? "bg-amber-500/15 border-amber-400/35 text-amber-400"
      : level === "Mid-Level"
        ? "bg-[#2F80ED]/15 border-[#38BDF8]/30 text-[#38BDF8]"
        : "bg-[#0D9488]/15 border-[#0D9488]/35 text-[#0D9488]";

    return `
      <article class="kpi-card p-5 flex flex-col justify-between gap-4">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${levelColor}">${level}</span>
              <span class="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-slate-300">${topic}</span>
            </div>
            <span class="text-[11px] font-mono text-slate-500">${id}</span>
          </div>
          <h4 class="text-sm sm:text-base font-bold text-[#F8FAFC] leading-snug">${escapeHtml(item.Question)}</h4>
        </div>

        <div id="ans-${id}" class="hidden text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-[#0B1220]/70 border border-slate-800 rounded-xl p-4">
          ${escapeHtml(item.Answer_MD)}
        </div>

        <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
          <button type="button" onclick="handleLike('Interview__${id}', this)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${localStorage.getItem('tis_like_Interview__' + id) === '1' ? 'bg-[#2F80ED]/20 border-[#38BDF8]/50 text-[#38BDF8]' : 'bg-[#0B1220]/60 border-slate-800 text-slate-400 hover:text-white'}">
            <span>👍</span>
            <span class="tabular-nums like-count">${((parseInt(String(item.Likes || 0).replace(/,/g, ''), 10) || 1500) + (localStorage.getItem('tis_like_Interview__' + id) === '1' ? 1 : 0)).toLocaleString('en-US')}</span>
          </button>
          <button type="button" onclick="toggleInterviewAnswer('${id}', this)"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white border border-[#38BDF8]/40 transition">
            <span>👁️ အဖြေကြည့်မည် (Show Answer)</span>
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function toggleInterviewAnswer(id, btn) {
  const box = document.getElementById(`ans-${id}`);
  if (!box) return;
  const isHidden = box.classList.contains("hidden");
  box.classList.toggle("hidden", !isHidden);
  btn.querySelector("span").textContent = isHidden ? "🙈 အဖြေပြန်ပိတ်မည် (Hide)" : "👁️ အဖြေကြည့်မည် (Show Answer)";
}

async function refreshInterviewFromSheet() {
  const view = document.getElementById("app-view");
  if (!view) return;
  const data = await fetchTabData("Interview", true);
  interviewDataset = normalizeInterview(data);
  renderInterviewShell(view);
}

// =========================================================================
// 📚 COURSE & DYNAMIC TAB RENDERERS
// =========================================================================
const COURSE_EXAM_MAP = {
  course_excel_basic: "slides/exam_excel_basic.html",
  course_excel_biz: "slides/exam_excel_biz.html",
  course_data_analysis: "slides/exam_excel_auto.html",
  course_powerbi: "slides/exam_powerbi.html",
  course_sql: "slides/exam_sql.html"
};

function buildCourseBannerHtml(firstItem, pageName = "") {
  if (!firstItem) return "";
  const examUrl = COURSE_EXAM_MAP[pageName] || "";
  const studyClassCode = ({
    course_data_analysis: "DAE",
    course_excel_basic: "EBA",
    course_powerbi: "PBI",
    course_sql: "SQL",
    course_excel_biz: "EFBM"
  })[pageName] || "";
  const freeRefMap = {
    course_excel_basic: { label: "📗 Excel Formulas ↗", url: "slides/excel_formulas.html", color: "text-emerald-400 hover:text-emerald-300" },
    course_excel_biz: { label: "📗 Excel Formulas ↗", url: "slides/excel_formulas.html", color: "text-emerald-400 hover:text-emerald-300" },
    course_data_analysis: { label: "📗 Excel Formulas ↗", url: "slides/excel_formulas.html", color: "text-emerald-400 hover:text-emerald-300" },
    course_powerbi: { label: "📊 DAX Functions (382) ↗", url: "slides/dax_functions.html", color: "text-amber-400 hover:text-amber-300" },
    course_sql: { label: "🗄️ SQL Commands ↗", url: "slides/sql_commands.html", color: "text-[#38BDF8] hover:text-sky-300" }
  };
  const freeRef = freeRefMap[pageName] || null;
  const promoFee = formatMMK(firstItem.Promo_Fee_MMK);
  const regFee = formatMMK(firstItem.Regular_Fee_MMK);
  const duration = firstItem.Duration || "";
  const schedule = firstItem.Schedule || "";
  const formLink = firstItem.Form_Link || "viber://chat?number=%2B959425320949";
  const btnText = firstItem.Button_Text || "သင်တန်း အပ်နှံရန်";

  const hasWorkflow = pageName === "course_data_analysis" || pageName === "course_powerbi";
  const workflowBtnHtml = pageName === "course_data_analysis" ? `
    <a href="slides/dae_slide.html" target="_blank" rel="noopener"
       class="w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0B1220]/85 hover:bg-[#18243E] text-[#38BDF8] text-xs font-bold border border-[#38BDF8]/40 hover:border-[#38BDF8] text-center transition">
      <span class="truncate">🔄 Automation Workflow</span>
      <span class="shrink-0">↗</span>
    </a>
  ` : (pageName === "course_powerbi" ? `
    <a href="slides/pbi_slide.html" target="_blank" rel="noopener"
       class="w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0B1220]/85 hover:bg-[#18243E] text-amber-400 text-xs font-bold border border-amber-400/40 hover:border-amber-400 text-center transition">
      <span class="truncate">📊 Power BI Workflow</span>
      <span class="shrink-0">↗</span>
    </a>
  ` : "");

  const studyGuideBtnHtml = studyClassCode ? `
    <button type="button" onclick="openStudyGuidesModal('${studyClassCode}')"
       class="w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold border border-emerald-400/45 hover:border-emerald-300 text-center transition">
      <span class="truncate">🔐 Student Study Guides</span>
    </button>
  ` : "";

  const examBtnHtml = examUrl ? `
    <a href="${escapeHtml(examUrl)}" target="_blank" rel="noopener"
       class="w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-bold border border-amber-400/45 hover:border-amber-300 text-center transition">
      <span class="truncate">🎓 Certification Exam</span>
      <span class="shrink-0">↗</span>
    </a>
  ` : "";

  const enrollSpanClass = !hasWorkflow && studyGuideBtnHtml && examBtnHtml ? "col-span-2" : "";
  const enrollBtnHtml = `
    <a href="${escapeHtml(formLink)}" ${formLink.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}
       class="${enrollSpanClass} w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white text-xs font-bold border border-[#38BDF8]/50 shadow-lg shadow-[#2F80ED]/25 text-center transition">
      <span class="truncate">💬 ${escapeHtml(btnText)}</span>
      <span class="shrink-0">➔</span>
    </a>
  `;

  return `
    <div class="rounded-2xl bg-gradient-to-r from-[#131C31] via-[#18243E] to-[#131C31] border border-[#38BDF8]/30 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
      <div class="flex flex-wrap items-center gap-4 sm:gap-6 tabular-nums min-w-0">
        ${(promoFee || regFee) ? `
          <div>
            <span class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Full Course Fee (သင်တန်းကြေး)</span>
            <div class="flex items-baseline gap-2.5 mt-0.5">
              ${promoFee ? `<span class="text-xl sm:text-2xl font-bold text-[#0D9488]">${escapeHtml(promoFee)}</span>` : ""}
              ${(regFee && regFee !== promoFee) ? `<span class="text-sm text-slate-500 line-through">${escapeHtml(regFee)}</span>` : ""}
            </div>
          </div>
        ` : ""}
        ${duration ? `
          <div class="border-l border-slate-700/80 pl-4">
            <span class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Duration</span>
            <span class="text-sm font-semibold text-[#F8FAFC] mt-0.5 block">⏱️ ${escapeHtml(duration)}</span>
          </div>
        ` : ""}
        ${freeRef ? `
          <div class="border-l border-slate-700/80 pl-4">
            <span class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Free Reference</span>
            <a href="${escapeHtml(freeRef.url)}" target="_blank" rel="noopener"
               class="text-sm font-semibold ${freeRef.color} hover:underline underline-offset-4 mt-0.5 inline-block transition">
              ${escapeHtml(freeRef.label)}
            </a>

          </div>
        ` : ""}
        ${schedule ? `
          <div class="border-l border-slate-700/80 pl-4">
            <span class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Schedule</span>
            <span class="text-sm font-semibold text-[#38BDF8] mt-0.5 block">📅 ${escapeHtml(schedule)}</span>
          </div>
        ` : ""}
      </div>

      <div class="grid grid-cols-2 gap-2.5 w-full lg:w-[440px] xl:w-[470px] shrink-0 lg:ml-auto">
        ${workflowBtnHtml}
        ${studyGuideBtnHtml}
        ${examBtnHtml}
        ${enrollBtnHtml}
      </div>
    </div>
  `;
}

function renderListIntoView(container, pageName, cfg, rawData) {
  const activeItems = (rawData || [])
    .filter((item) => item.Is_Active === true || String(item.Is_Active).toUpperCase() === "TRUE" || item.Status === "Active" || item.Is_Active === "" || item.Is_Active === undefined)
    .sort((a, b) => (parseInt(a.Order, 10) || 999) - (parseInt(b.Order, 10) || 999));

  currentDataset = activeItems;

  if (activeItems.length === 0) {
    container.innerHTML = `<div class="kpi-card p-10 text-center text-sm text-slate-400">လက်ရှိတွင် ဖော်ပြရန် အချက်အလက်များ မရှိသေးပါခင်ဗျာ။</div>`;
    return;
  }

  const courseBannerHtml = COURSE_PAGES.has(pageName) ? buildCourseBannerHtml(activeItems[0], pageName) : "";

  let filterPills = [];
  if (pageName === "qna") {
    const cats = [...new Set(activeItems.map((it) => String(it.Category || "").trim()).filter(Boolean))];
    if (cats.length > 1) filterPills = ["All", ...cats];
  } else if (pageName === "projects") {
    filterPills = ["All", "Power BI", "SQL", "Python / Web"];
  }

  const filterBarHtml = filterPills.length ? `
    <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/70">
      <span class="text-[11px] font-semibold text-slate-400 mr-1">${pageName === "projects" ? "Tech Stack:" : "Category:"}</span>
      ${filterPills.map((fp) => {
        const active = currentCategoryFilter === fp;
        return `<button type="button" data-filter="${escapeHtml(fp)}" onclick="setDynamicCategoryFilter('${escapeHtml(fp)}', '${cfg.folder}', '${cfg.tab}', '${cfg.action}')"
                  class="dyn-filter-pill px-3 py-1 rounded-lg text-xs font-semibold border transition ${active ? 'bg-[#2F80ED] border-[#38BDF8] text-white' : 'bg-[#0B1220]/70 border-slate-800 text-slate-400 hover:text-white'}">
                  ${escapeHtml(fp)}
                </button>`;
      }).join("")}
    </div>
  ` : "";

  container.innerHTML = `
    <div class="space-y-5">
      ${courseBannerHtml}

      <div class="bg-[#131C31] border border-slate-800/90 p-3.5 rounded-xl space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="relative flex-1 max-w-md">
          <svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input type="text" id="instantSearchInput" oninput="filterCurrentGrid(this.value, '${cfg.folder}', '${cfg.tab}', '${cfg.action}')"
                 placeholder="ခေါင်းစဉ် သို့မဟုတ် Keyword ဖြင့် ချက်ချင်းရှာဖွေပါ..."
                 class="w-full pl-10 pr-4 py-2 rounded-lg bg-[#0B1220] border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#38BDF8] transition" />
        </div>
        <div class="flex flex-wrap items-center gap-2.5 text-xs text-slate-400 tabular-nums px-1">
          <span>Showing <strong id="visibleCount" class="text-[#38BDF8]">${activeItems.length}</strong> of ${activeItems.length} items</span>
          ${(pageName === "course_data_analysis" || pageName === "course_powerbi" || pageName === "excel_hacks") ? `
            <a href="slides/onedrive_dataset_guide.html" target="_blank" rel="noopener" title="OneDrive Dataset Download & Shortcut Guide"
               class="px-2.5 py-1 rounded-lg bg-[#0D9488]/15 border border-[#0D9488]/40 hover:border-[#0D9488] text-[11px] font-semibold text-[#0D9488] hover:text-white hover:bg-[#0D9488] transition">
              📂 OneDrive Dataset Guide ↗
            </a>
          ` : ""}
          <button type="button" onclick="refreshCurrentTabFromSheet('${pageName}')" title="Sync latest from Google Sheet"
                  class="px-2.5 py-1 rounded-lg bg-[#0B1220] border border-slate-700 hover:border-[#38BDF8] text-[11px] text-slate-300 hover:text-white transition">
            🔄 Sync DB
          </button>
        </div>
        </div>
        ${filterBarHtml}
      </div>

      <div id="dynamicCardsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${activeItems.map((item) => {
          if (!item.Action_Text && !item.Button_Text) item.Action_Text = cfg.action;
          return createUniversalCardHtml(item, cfg.folder, cfg.tab);
        }).join("")}
      </div>
    </div>
  `;
}

async function renderDynamicJsonPage(container, pageName, cfg) {
  container.innerHTML = `
    <div class="flex items-center justify-center py-16">
      <div class="w-8 h-8 border-2 border-slate-700 border-t-[#38BDF8] rounded-full animate-spin"></div>
    </div>
  `;

  const data = await fetchTabData(cfg.tab, false, (liveData) => {
    if (currentPage === pageName) {
      const searchEl = document.getElementById("instantSearchInput");
      if (!searchEl || !searchEl.value.trim()) {
        renderListIntoView(container, pageName, cfg, liveData);
      }
    }
  });

  renderListIntoView(container, pageName, cfg, data);
}

async function refreshCurrentTabFromSheet(pageName) {
  const cfg = TAB_MAP[pageName];
  const view = document.getElementById("app-view");
  if (!cfg || !view) return;
  const data = await fetchTabData(cfg.tab, true);
  renderListIntoView(view, pageName, cfg, data);
}

function setDynamicCategoryFilter(val, folder, tabName, defaultAction) {
  currentCategoryFilter = val;
  document.querySelectorAll(".dyn-filter-pill").forEach((b) => {
    const active = b.dataset.filter === val;
    b.className = `dyn-filter-pill px-3 py-1 rounded-lg text-xs font-semibold border transition ${active ? 'bg-[#2F80ED] border-[#38BDF8] text-white' : 'bg-[#0B1220]/70 border-slate-800 text-slate-400 hover:text-white'}`;
  });
  const q = document.getElementById("instantSearchInput")?.value || "";
  filterCurrentGrid(q, folder, tabName, defaultAction);
}

function filterCurrentGrid(query, folder, tabName, defaultAction) {
  const q = String(query || "").trim().toLowerCase();
  const grid = document.getElementById("dynamicCardsGrid");
  const countEl = document.getElementById("visibleCount");
  if (!grid) return;

  const filtered = currentDataset.filter((item) => {
    let catMatch = true;
    if (currentCategoryFilter !== "All") {
      if (currentPage === "projects") {
        const tech = `${item.Tech_Stack || ""} ${item.Category || ""} ${item.Title || ""}`.toLowerCase();
        if (currentCategoryFilter === "Power BI") catMatch = tech.includes("power bi");
        else if (currentCategoryFilter === "SQL") catMatch = tech.includes("sql");
        else if (currentCategoryFilter === "Python / Web") catMatch = tech.includes("python") || tech.includes("streamlit") || tech.includes("web");
      } else {
        catMatch = String(item.Category || "").trim().toLowerCase() === currentCategoryFilter.toLowerCase();
      }
    }
    if (!catMatch) return false;
    if (!q) return true;
    const hay = [
      item.Title, item.Subtitle, item.Summary, item.Batch_No,
      item.Category, item.Tech_Stack, item.Student_Name,
      item.Course_Taken, item.Question, item.Syllabus_Outline_MD
    ].filter(Boolean).join(" ").toLowerCase();
    return hay.includes(q);
  });

  if (countEl) countEl.textContent = filtered.length;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full kpi-card p-10 text-center text-sm text-slate-400">ရှာဖွေထားသော "${escapeHtml(query)}" နှင့် ကိုက်ညီသည့် အချက်အလက် မတွေ့ပါ။</div>`;
    return;
  }

  grid.innerHTML = filtered.map((item) => {
    if (!item.Action_Text && !item.Button_Text) item.Action_Text = defaultAction;
    return createUniversalCardHtml(item, folder, tabName);
  }).join("");
}

function renderMockExcel(container) {
  const tests = [
    { no: "1", level: "Level 1: Elementary", title: "Foundations & Essential Formulas", summary: "Formula စတင်နည်း (=), Cell References (C5), SUM, Rows/Columns နှင့် Shortcut များ စစ်ဆေးခြင်း။", count: "20 Questions" },
    { no: "2", level: "Level 2: Intermediate", title: "Conditional Logic & Lookup Formulas", summary: "IF, Absolute Reference ($), COUNTIF, SUMIF နှင့် VLOOKUP အခြေခံ အသုံးပြုနည်းများ စစ်ဆေးခြင်း။", count: "20 Questions" },
    { no: "3", level: "Level 3: Upper Intermediate", title: "Advanced Reporting & Modern Lookups", summary: "Pivot Table အနှစ်ချုပ်ခြင်း၊ SUMIFS, INDEX & MATCH, XLOOKUP နှင့် IFERROR စနစ်များ စစ်ဆေးခြင်း။", count: "20 Questions" },
    { no: "4", level: "Level 4: Advanced", title: "Modern Dynamic Array Formulas", summary: "Spill စနစ်၊ UNIQUE, FILTER, SORT, SORTBY နှင့် SEQUENCE dynamic array ဖော်မြူလာများ စစ်ဆေးခြင်း။", count: "20 Questions" },
    { no: "5", level: "Level 5: Professional Master", title: "Power Query Automation & M Language", summary: "Power Query ETL လုပ်ငန်းစဉ်၊ M language အခြေခံ၊ Data Transformation နှင့် အလိုအလျောက် သန့်စင်ခြင်း။", count: "20 Questions" }
  ];

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      ${tests.map((t) => `
        <div class="kpi-card p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#0D9488]/15 border border-[#0D9488]/30 text-[#0D9488]">${t.level}</span>
              <span class="text-[11px] text-slate-400 tabular-nums">${t.count}</span>
            </div>
            <h4 class="text-base font-bold text-[#F8FAFC] mb-2">${t.title}</h4>
            <p class="text-xs text-[#94A3B8] leading-relaxed mb-5">${t.summary}</p>
          </div>
          <button type="button" onclick="startExcelQuiz('${t.no}')"
                  class="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white text-xs font-semibold border border-[#38BDF8]/40 transition">
            စတင်ဖြေဆိုမည် (Start Quiz) ➔
          </button>
        </div>
      `).join("")}
    </div>
  `;
}

function renderMockPL300(container) {
  const tests = [
    { no: "1", part: "Part 1 • 30 Questions", title: "Prepare the Data (25-30%)", summary: "Power Query ETL, Data Profiling, Cleaning, Merging & Appending Queries စစ်ဆေးခြင်း။" },
    { no: "2", part: "Part 2 • 50 Questions", title: "Model the Data & DAX (25-30%)", summary: "Star Schema Relationships, Cardinality, DAX Measures, CALCULATE & Time Intelligence စစ်ဆေးခြင်း။" },
    { no: "3", part: "Part 3 • 20 Questions", title: "Visualize and Analyze (25-30%)", summary: "Visual Selection, Bookmarks, Drillthrough, AI Visuals & Anomaly Detection စစ်ဆေးခြင်း။" },
    { no: "4", part: "Part 4 • 20 Questions", title: "Deploy and Maintain Assets (15-20%)", summary: "Workspace Roles, Row-Level Security (RLS), Power BI Apps & Gateway Auto-Refresh စစ်ဆေးခြင်း။" },
    { no: "5", part: "Part 5 • 25 Questions", title: "Full PL-300 Exam Simulator", summary: "Domain ၄ ခုလုံးကို စုစည်းစစ်ဆေးထားသော စာမေးပွဲအစစ်ပုံစံ Multi-Domain Mock Test ။" }
  ];

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      ${tests.map((t) => `
        <div class="kpi-card p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#2F80ED]/15 border border-[#38BDF8]/30 text-[#38BDF8] tabular-nums">${t.part}</span>
            </div>
            <h4 class="text-base font-bold text-[#F8FAFC] mb-2">${t.title}</h4>
            <p class="text-xs text-[#94A3B8] leading-relaxed mb-5">${t.summary}</p>
          </div>
          <button type="button" onclick="startMockTest('${t.no}')"
                  class="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white text-xs font-semibold border border-[#38BDF8]/40 transition">
            Start PL-300 Mock Test ➔
          </button>
        </div>
      `).join("")}
    </div>
  `;
}

function toggleQuickNav() {
  const modal = document.getElementById("quickNavModal");
  if (!modal) return;
  if (modal.classList.contains("hidden")) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  } else {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  }
}


// =========================================================================
// 🔥 HOT CLASSES & ANNOUNCEMENTS MODAL (Synced with Ads Tab)
// =========================================================================
async function openHotAdsModal() {
  const modal = document.getElementById("hotAdsModal");
  const listEl = document.getElementById("hotAdsList");
  if (!modal || !listEl) return;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";

  const renderAds = (rows) => {
    const active = (rows || [])
      .filter((r) => r.Is_Active === true || String(r.Is_Active).toUpperCase() === "TRUE" || r.Is_Active === "" || r.Is_Active === undefined)
      .sort((a, b) => (parseInt(a.Order, 10) || 99) - (parseInt(b.Order, 10) || 99));

    if (!active.length) {
      listEl.innerHTML = `<div class="text-center py-8 text-sm text-slate-400">လက်ရှိ ကြော်ငြာများ မရှိသေးပါခင်ဗျာ။</div>`;
      return;
    }

    listEl.innerHTML = active.map((ad) => {
      const img = resolveMedia("courses", ad.Image_Name || "");
      const hasImg = ad.Image_Name && !String(ad.Image_Name).toLowerCase().includes("progress.webp");
      const link = ad.Action_Link || "viber://chat?number=%2B959425320949";
      const btnText = ad.Action_Text || "စုံစမ်းရန်";
      return `
        <div class="kpi-card p-4 flex flex-col sm:flex-row gap-4 items-start">
          ${hasImg ? `
            <div class="w-full sm:w-40 aspect-video rounded-xl overflow-hidden bg-[#0B1220] border border-slate-800 shrink-0 media-frame">
              <img src="${escapeHtml(img)}" alt="${escapeHtml(ad.Title)}" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.classList.remove('hidden');" class="w-full h-full object-contain" />
              <div class="hidden w-full h-full">${getMinimalPlaceholderHtml("Preview Coming Soon")}</div>
            </div>
          ` : ""}
          <div class="flex-1 min-w-0 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-400">🔥 Hot Class</span>
              ${ad.Location ? `<span class="text-[11px] text-slate-400">📍 ${escapeHtml(ad.Location)}</span>` : ""}
            </div>
            <h4 class="text-sm sm:text-base font-bold text-[#F8FAFC] leading-snug">${escapeHtml(ad.Title)}</h4>
            ${ad.Subtitle ? `<p class="text-xs text-[#94A3B8] leading-relaxed">${escapeHtml(ad.Subtitle)}</p>` : ""}
            <div class="pt-1">
              <a href="${escapeHtml(link)}" ${link.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}
                 class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] text-white border border-[#38BDF8]/40 transition">
                <span>💬 ${escapeHtml(btnText)}</span>
                <span>➔</span>
              </a>
            </div>
          </div>
        </div>
      `;
    }).join("");
  };

  const data = await fetchTabData("Ads", false, (liveData) => {
    if (!modal.classList.contains("hidden")) renderAds(liveData);
  });
  renderAds(data);
}

function closeHotAdsModal() {
  const modal = document.getElementById("hotAdsModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "";
}


// =========================================================================
// 🎬 YouTube-Style Video Hub (F_Videos + Playlist Column)
// =========================================================================
let videoGroups = {};
let videoPlaylistNames = [];
let activeVideoPlaylist = "";
let activeVideoIndex = 0;

function extractYouTubeInfo(rowOrRaw) {
  let raw = "";
  if (rowOrRaw && typeof rowOrRaw === "object") {
    const candidateKeys = [
      "YouTube_Embed_ID", "Youtube_Embed_ID", "YouTube_Embed_Id",
      "YouTube_ID", "Youtube_ID", "YouTube_URL", "Youtube_URL",
      "Video_URL", "Video_Link", "Embed_URL", "Embed_ID", "Link", "URL", "Notes_URL"
    ];
    for (const k of candidateKeys) {
      if (rowOrRaw[k] && String(rowOrRaw[k]).trim() !== "") {
        raw = String(rowOrRaw[k]).trim();
        break;
      }
    }
    if (!raw) {
      for (const [k, v] of Object.entries(rowOrRaw)) {
        if (v && /youtube|embed/i.test(k) && String(v).trim() !== "") {
          raw = String(v).trim();
          break;
        }
      }
    }
  } else {
    raw = String(rowOrRaw || "").trim();
  }

  if (!raw) return { type: "none", id: "" };

  // Handle pasted <iframe> snippet
  const iframeSrc = raw.match(/src=["']([^"']+)["']/i);
  if (iframeSrc && iframeSrc[1]) raw = iframeSrc[1].trim();

  // Handle video URL formats (watch?v=, youtu.be/, embed/, shorts/, live/, v/)
  const vidMatch = raw.match(/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,20})/);
  if (vidMatch && vidMatch[1]) return { type: "video", id: vidMatch[1] };

  // Handle playlist URL (list=PL...) without single video ID
  const listMatch = raw.match(/[?&]list=([a-zA-Z0-9_-]{10,})/);
  if (listMatch && listMatch[1]) return { type: "playlist", id: listMatch[1] };

  // Raw Video ID (clean alphanumeric + _ -)
  const cleaned = raw.split(/[?&#\s]/)[0];
  if (/^[a-zA-Z0-9_-]{6,20}$/.test(cleaned)) return { type: "video", id: cleaned };

  return { type: "none", id: "" };
}

async function renderVideoHubPage(container) {
  container.innerHTML = `<div class="p-8 text-center text-sm text-slate-400">⏳ Video Library ကို Load လုပ်နေပါသည်...</div>`;
  try {
    const rawRows = await fetchTabData("F_Videos", false, () => {});
    const activeRows = (Array.isArray(rawRows) ? rawRows : []).filter((r) => {
      const flag = r.Is_Active;
      return flag === true || String(flag).toUpperCase() === "TRUE" || flag === "" || flag === undefined;
    });

    if (!activeRows.length) {
      container.innerHTML = `<div class="rounded-2xl bg-[#131C31] border border-slate-800 p-8 text-center text-sm text-slate-400">🎬 Video Library ထဲတွင် ဗီဒီယိုများ မရှိသေးပါ။</div>`;
      return;
    }

    videoGroups = {};
    activeRows.forEach((r) => {
      const pl = String(r.Playlist || r.Topic || "General Tutorials").trim() || "General Tutorials";
      if (!videoGroups[pl]) videoGroups[pl] = [];
      videoGroups[pl].push(r);
    });

    videoPlaylistNames = Object.keys(videoGroups);
    videoPlaylistNames.forEach((pl) => {
      videoGroups[pl].sort((a, b) => Number(a.Order || 999) - Number(b.Order || 999));
    });

    if (!activeVideoPlaylist || !videoGroups[activeVideoPlaylist]) {
      activeVideoPlaylist = videoPlaylistNames[0];
      activeVideoIndex = 0;
    }

    paintVideoHub(container);
  } catch (err) {
    container.innerHTML = `<div class="rounded-2xl bg-[#131C31] border border-red-500/40 p-6 text-center text-sm text-red-300">⚠️ Video Library ကို Load လုပ်၍မရပါ။</div>`;
  }
}

function selectVideoPlaylist(plName) {
  if (!videoGroups[plName]) return;
  activeVideoPlaylist = plName;
  activeVideoIndex = 0;
  const view = document.getElementById("app-view");
  if (view) paintVideoHub(view);
}

function selectVideoEpisode(idx) {
  const list = videoGroups[activeVideoPlaylist] || [];
  if (idx < 0 || idx >= list.length) return;
  activeVideoIndex = idx;
  const ep = list[idx];
  if (ep) trackTisEvent("tis_video_play", { playlist: activeVideoPlaylist, video_title: ep.Title || ep.Video_ID || "" });
  const view = document.getElementById("app-view");
  if (view) paintVideoHub(view);
}

function paintVideoHub(container) {
  const episodes = videoGroups[activeVideoPlaylist] || [];
  const current = episodes[activeVideoIndex] || episodes[0];
  const ytInfo = extractYouTubeInfo(current);
  const notesUrl = String(current?.Notes_URL || "").trim();

  const embedSrc = ytInfo.type === "video"
    ? `https://www.youtube.com/embed/${escapeHtml(ytInfo.id)}?rel=0&modestbranding=1`
    : ytInfo.type === "playlist"
      ? `https://www.youtube.com/embed/videoseries?list=${escapeHtml(ytInfo.id)}&rel=0`
      : "";

  const playlistPills = videoPlaylistNames.map((pl) => {
    const isSel = pl === activeVideoPlaylist;
    const count = videoGroups[pl].length;
    return `
      <button type="button" onclick="selectVideoPlaylist('${escapeHtml(pl)}')"
              class="px-4 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-2 ${isSel ? 'bg-[#2F80ED] border-[#38BDF8] text-white shadow-lg shadow-[#2F80ED]/20' : 'bg-[#131C31] border-slate-800 text-slate-300 hover:border-[#38BDF8]/50 hover:text-white'}">
        <span>🎬</span>
        <span>${escapeHtml(pl)}</span>
        <span class="px-1.5 py-0.5 rounded-md text-[10px] ${isSel ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'}">${count}</span>
      </button>
    `;
  }).join("");

  const queueHtml = episodes.map((ep, idx) => {
    const isPlaying = idx === activeVideoIndex;
    const epYt = extractYouTubeInfo(ep);
    const imgName = String(ep.Image_Name || "").trim();
    const isPlaceholderImg = !imgName || imgName.toLowerCase() === "progress.webp" || imgName.toLowerCase() === "null";
    const ytThumb = epYt.type === "video" ? `https://img.youtube.com/vi/${escapeHtml(epYt.id)}/hqdefault.jpg` : "";
    const thumb = ytThumb || (!isPlaceholderImg ? `Media_Files/videos/${escapeHtml(imgName)}` : `Media_Files/branding/logo1.webp`);

    return `
      <button type="button" onclick="selectVideoEpisode(${idx})"
              class="w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition ${isPlaying ? 'bg-[#2F80ED]/20 border-[#38BDF8] text-white' : 'bg-[#0B1220]/70 border-slate-800/90 text-slate-300 hover:border-slate-600'}">
        <span class="w-5 text-center text-[11px] font-bold shrink-0 ${isPlaying ? 'text-[#38BDF8]' : 'text-slate-500'}">${isPlaying ? '▶' : idx + 1}</span>
        <div class="w-24 aspect-video rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0 relative">
          <img src="${thumb}" alt="${escapeHtml(ep.Title || '')}"
               onerror="this.src='Media_Files/branding/logo1.webp'"
               class="w-full h-full object-cover" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold line-clamp-2 ${isPlaying ? 'text-white' : 'text-slate-200'}">${escapeHtml(ep.Title || 'Untitled Video')}</p>
          <div class="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
            ${ep.Duration ? `<span>⏱️ ${escapeHtml(ep.Duration)}</span>` : ""}
            ${ep.Topic ? `<span>• ${escapeHtml(ep.Topic)}</span>` : ""}
          </div>
        </div>
      </button>
    `;
  }).join("");

  container.innerHTML = `
    <div class="space-y-5">
      <!-- Playlist Selector -->
      <div class="rounded-2xl bg-[#131C31]/80 border border-slate-800/90 p-4 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">Select Playlist</span>
          <span class="text-xs text-slate-400">${videoPlaylistNames.length} Playlists Available</span>
        </div>
        <div class="flex flex-wrap gap-2">${playlistPills}</div>
      </div>

      <!-- YouTube-Style 2-Column Player + Queue -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Left: 16:9 Video Player -->
        <div class="lg:col-span-8 rounded-2xl bg-[#131C31] border border-slate-800 overflow-hidden shadow-2xl">
          <div class="aspect-video w-full bg-black">
            ${embedSrc
              ? `<iframe class="w-full h-full" src="${embedSrc}" title="${escapeHtml(current?.Title || 'TIS Video')}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
              : `<div class="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400 text-sm">⚠️ ဤဗီဒီယိုအတွက် YouTube Video ID မထည့်သွင်းရသေးပါ။</div>`
            }
          </div>
          <div class="p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="px-2.5 py-0.5 rounded-full bg-[#2F80ED]/20 border border-[#38BDF8]/40 text-[#38BDF8] font-bold">${escapeHtml(activeVideoPlaylist)}</span>
                <span class="text-slate-400">Episode ${activeVideoIndex + 1} of ${episodes.length}</span>
                ${current?.Duration ? `<span class="text-slate-400">• ⏱️ ${escapeHtml(current.Duration)}</span>` : ""}
              </div>
              ${notesUrl && notesUrl.startsWith("http") && !/youtu\.?be/i.test(notesUrl) ? `
                <a href="${escapeHtml(notesUrl)}" target="_blank" rel="noopener"
                   class="px-3.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-400/40 text-emerald-300 hover:text-white text-xs font-bold transition">
                  📄 Lecture Notes / Files ↗
                </a>
              ` : ""}
            </div>
            <h3 class="text-lg sm:text-xl font-bold text-white">${escapeHtml(current?.Title || "")}</h3>
            <div class="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <button type="button" onclick="selectVideoEpisode(${activeVideoIndex - 1})" ${activeVideoIndex === 0 ? "disabled" : ""}
                      class="px-4 py-2 rounded-xl bg-[#0B1220] border border-slate-700 text-xs font-semibold text-slate-300 disabled:opacity-40 hover:border-[#38BDF8] transition">
                ← Previous Video
              </button>
              <button type="button" onclick="selectVideoEpisode(${activeVideoIndex + 1})" ${activeVideoIndex >= episodes.length - 1 ? "disabled" : ""}
                      class="px-4 py-2 rounded-xl bg-[#2F80ED] hover:bg-[#3B82F6] text-white text-xs font-bold disabled:opacity-40 transition">
                Next Video →
              </button>
            </div>
          </div>
        </div>

        <!-- Right: Ordered Playlist Queue -->
        <aside class="lg:col-span-4 rounded-2xl bg-[#131C31] border border-slate-800 p-4 space-y-3 shadow-xl">
          <div class="flex items-center justify-between pb-2 border-b border-slate-800">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-200">Playlist Queue</h4>
            <span class="text-[11px] font-bold text-[#38BDF8] tabular-nums">${activeVideoIndex + 1} / ${episodes.length}</span>
          </div>
          <div class="space-y-2 max-h-[520px] overflow-y-auto pr-1">${queueHtml}</div>
        </aside>
      </div>
    </div>
  `;
}


// =========================================================================
// 🔥 FLOATING & DRAGGABLE INTERACTIVE SQL WEB COURSE BADGE (course_sql only)
// =========================================================================
function ensureSqlFloaterStyles() {
  if (document.getElementById("tis-sql-floater-style")) return;
  const st = document.createElement("style");
  st.id = "tis-sql-floater-style";
  st.textContent = `
    @keyframes tisSqlAirFloat {
      0%   { transform: translate3d(0px, 0px, 0); }
      25%  { transform: translate3d(-16px, -10px, 0); }
      50%  { transform: translate3d(-4px, -18px, 0); }
      75%  { transform: translate3d(12px, -8px, 0); }
      100% { transform: translate3d(0px, 0px, 0); }
    }
    @keyframes tisSqlBlinkGlow {
      0%, 100% {
        box-shadow: 0 8px 24px rgba(245, 158, 11, 0.28), 0 0 0 1px rgba(251, 191, 36, 0.55);
        opacity: 1;
      }
      50% {
        box-shadow: 0 10px 30px rgba(244, 63, 94, 0.42), 0 0 0 2px rgba(251, 191, 36, 0.85);
        opacity: 0.78;
      }
    }
    #tis-sql-web-floater {
      position: fixed;
      z-index: 60;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 14px;
      border-radius: 9999px;
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.96), rgba(69, 26, 3, 0.92));
      border: 1px solid rgba(251, 191, 36, 0.65);
      color: #FDE68A;
      font-size: 12.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      backdrop-filter: blur(10px);
      transition: filter 0.15s ease;
    }
    #tis-sql-web-floater:hover {
      filter: brightness(1.12);
      color: #FFFFFF;
    }
    #tis-sql-web-floater.is-floating {
      animation: tisSqlAirFloat 6.5s ease-in-out infinite, tisSqlBlinkGlow 2.2s ease-in-out infinite;
    }
    #tis-sql-web-floater.is-parked {
      animation: tisSqlBlinkGlow 2.2s ease-in-out infinite;
    }
    #tis-sql-web-floater.is-dragging {
      animation: none !important;
      cursor: grabbing;
      opacity: 0.95;
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45), 0 0 0 2px rgba(251, 191, 36, 0.9);
    }
    #tis-sql-web-floater .tis-hot-pill {
      padding: 2px 6px;
      border-radius: 9999px;
      font-size: 9.5px;
      font-weight: 700;
      background: #F43F5E;
      color: #FFFFFF;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    #tis-sql-web-floater .tis-drag-dots {
      font-size: 11px;
      opacity: 0.55;
      margin-right: 1px;
      line-height: 1;
    }
  `;
  document.head.appendChild(st);
}

function syncFloatingSqlWebBadge(pageName) {
  const existing = document.getElementById("tis-sql-web-floater");
  if (pageName !== "course_sql") {
    if (existing) existing.remove();
    return;
  }

  ensureSqlFloaterStyles();
  if (existing) return;

  const badge = document.createElement("div");
  badge.id = "tis-sql-web-floater";
  badge.setAttribute("role", "button");
  badge.setAttribute("tabindex", "0");
  badge.setAttribute("title", "ဖိဆွဲ၍ နေရာရွှေ့နိုင်သည် • နှိပ်၍ Interactive SQL Web Course ဖွင့်ပါ");
  badge.innerHTML = `
    <span class="tis-drag-dots" aria-hidden="true">⋮⋮</span>
    <span>🔥</span>
    <span>Interactive SQL Web Course</span>
    <span class="tis-hot-pill">HOT</span>
  `;

  // Restore parked position if user already dragged it in this session; otherwise float freely
  let savedPos = null;
  try {
    const raw = sessionStorage.getItem("tis_sql_floater_pos");
    if (raw) savedPos = JSON.parse(raw);
  } catch (_) {}

  if (savedPos && typeof savedPos.left === "number" && typeof savedPos.top === "number") {
    badge.style.left = Math.max(12, Math.min(window.innerWidth - 250, savedPos.left)) + "px";
    badge.style.top = Math.max(72, Math.min(window.innerHeight - 54, savedPos.top)) + "px";
    badge.classList.add("is-parked");
  } else {
    badge.style.right = "28px";
    badge.style.bottom = "28px";
    badge.classList.add("is-floating");
  }

  let isDown = false;
  let moved = false;
  let startX = 0, startY = 0;
  let origLeft = 0, origTop = 0;

  badge.addEventListener("pointerdown", (e) => {
    isDown = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    const rect = badge.getBoundingClientRect();
    origLeft = rect.left;
    origTop = rect.top;
    badge.setPointerCapture(e.pointerId);
  });

  badge.addEventListener("pointermove", (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) > 5) {
      moved = true;
      badge.classList.remove("is-floating", "is-parked");
      badge.classList.add("is-dragging");
      badge.style.right = "auto";
      badge.style.bottom = "auto";
    }
    if (moved) {
      const maxL = Math.max(12, window.innerWidth - badge.offsetWidth - 12);
      const maxT = Math.max(72, window.innerHeight - badge.offsetHeight - 12);
      const nextL = Math.max(12, Math.min(maxL, origLeft + dx));
      const nextT = Math.max(72, Math.min(maxT, origTop + dy));
      badge.style.left = nextL + "px";
      badge.style.top = nextT + "px";
    }
  });

  const finishPointer = (e) => {
    if (!isDown) return;
    isDown = false;
    try { badge.releasePointerCapture(e.pointerId); } catch (_) {}
    if (moved) {
      badge.classList.remove("is-dragging");
      badge.classList.add("is-parked");
      const rect = badge.getBoundingClientRect();
      try {
        sessionStorage.setItem("tis_sql_floater_pos", JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
      } catch (_) {}
    } else {
      window.open("slides/sql_course.html", "_blank", "noopener");
    }
  };

  badge.addEventListener("pointerup", finishPointer);
  badge.addEventListener("pointercancel", finishPointer);
  badge.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      window.open("slides/sql_course.html", "_blank", "noopener");
    }
  });

  document.body.appendChild(badge);
}
