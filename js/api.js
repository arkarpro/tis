// =========================================================================
// 🌐 The Insights Solution (TIS V2) - Hybrid Static-JSON + Live Google Sheet Engine
// =========================================================================

const MASTER_API = (window.TIS_CONFIG && window.TIS_CONFIG.MASTER_API_URL) || "https://script.google.com/macros/s/AKfycbwuwM_avvTVZyYqgXVwzF_IAd5klnlvdmJ13JwBWiByUxXAq7dXKAiuLB5sjSornBfH/exec";
const DATA_CACHE = {};
const LIVE_SYNCED_TABS = {};

const TAB_TO_JSON = {
  "SITE_Config": "data/SITE_Config.json",
  "About": "data/About.json",
  "Projects": "data/Projects.json",
  "F_Hacks": "data/F_Hacks.json",
  "F_Videos": "data/F_Videos.json",
  "F_Article": "data/F_Article.json",
  "C_EBA": "data/C_EBA.json",
  "C_EFBM": "data/C_EFBM.json",
  "C_DAE": "data/C_DAE.json",
  "C_PBI": "data/C_PBI.json",
  "C_SQL": "data/C_SQL.json",
  "Reviews": "data/Reviews.json",
  "Q&A": "data/QNA.json",
  "QNA": "data/QNA.json",
  "Interview": "data/Interview.json",
  "Ads": "data/Ads.json"
};

// Direct Live Power BI Demo Links mapped to specific Power BI Course Modules
const PBI_MODULE_DEMOS = {
  "CRS-PBI-04B": {
    title: "360° Customer Analysis (Join Learning)",
    url: "https://app.powerbi.com/view?r=eyJrIjoiNjY2ODlmMTUtMDEyNi00NzE0LWFkMzgtYTQ4MjhiNmYwNGU2IiwidCI6ImVmMjkwZjQ4LWNmMDYtNDBiZi1iZjFlLTk0ZmJlNjhiMmNlNSJ9"
  },
  "CRS-PBI-05D": {
    title: "Financial Statement & Reconciliation Dashboard",
    url: "https://app.powerbi.com/view?r=eyJrIjoiZTVlMDQ2N2QtNTI3NC00YTdmLWE0MzktNmVhMDAxOTE0ZGY1IiwidCI6ImVmMjkwZjQ4LWNmMDYtNDBiZi1iZjFlLTk0ZmJlNjhiMmNlNSJ9"
  },
  "CRS-PBI-12": {
    title: "Executive Sales & Operations Dashboard",
    url: "https://app.powerbi.com/view?r=eyJrIjoiM2RhYmEwNTgtOWYzZC00MzM2LWJlNTQtM2NlOGIzZjBhYmRjIiwidCI6ImVmMjkwZjQ4LWNmMDYtNDBiZi1iZjFlLTk0ZmJlNjhiMmNlNSJ9"
  }
};

function getMinimalPlaceholderHtml(label = "Preview Coming Soon") {
  return `
    <div class="tis-media-fallback w-full h-full flex flex-col items-center justify-center gap-1.5 px-4 text-center select-none">
      <svg class="w-8 h-8 opacity-40 text-slate-400" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="34" width="9" height="18" rx="2.5" fill="currentColor" opacity="0.6"/>
        <rect x="27" y="22" width="9" height="30" rx="2.5" fill="currentColor" opacity="0.8"/>
        <rect x="44" y="12" width="9" height="40" rx="2.5" fill="#38BDF8" opacity="0.75"/>
      </svg>
      <span class="text-[11px] font-medium tracking-wide text-slate-400/75">${escapeHtml(label)}</span>
      <span class="text-[9px] uppercase tracking-widest text-slate-500/60">The Insights Solution</span>
    </div>
  `;
}

function resolveMedia(folder, filename) {
  if (!filename || filename === "" || filename === "null" || filename === "undefined" || String(filename).trim().toLowerCase() === "progress.webp") {
    return "";
  }
  let cleanName = String(filename).trim();
  if (cleanName.startsWith("http://") || cleanName.startsWith("https://") || cleanName.startsWith("data:")) {
    return cleanName;
  }
  // Normalize all local image extensions (.png, .jpg, .jpeg) to .webp
  cleanName = cleanName.replace(/\.(png|jpe?g)$/i, ".webp");
  if (cleanName.startsWith("Media_Files/")) return cleanName;
  if (cleanName.startsWith("media_folder/")) return cleanName.replace("media_folder/", "Media_Files/");
  if (cleanName.includes("/")) return "Media_Files/" + cleanName;
  return "Media_Files/" + folder + "/" + cleanName;
}

async function fetchTabData(tabName, forceRefresh = false, onLiveUpdate = null) {
  if (!forceRefresh && DATA_CACHE[tabName]) {
    if (onLiveUpdate && !LIVE_SYNCED_TABS[tabName]) {
      syncTabFromLiveSheet(tabName, onLiveUpdate);
    }
    return DATA_CACHE[tabName];
  }

  if (!forceRefresh) {
    try {
      const cached = sessionStorage.getItem(`tis_live_${tabName}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          DATA_CACHE[tabName] = parsed;
          if (onLiveUpdate && !LIVE_SYNCED_TABS[tabName]) {
            syncTabFromLiveSheet(tabName, onLiveUpdate);
          }
          return parsed;
        }
      }
    } catch (_) {}
  }

  if (forceRefresh) {
    const liveData = await fetchLiveSheetOnly(tabName);
    if (liveData && liveData.length > 0) {
      DATA_CACHE[tabName] = liveData;
      return liveData;
    }
  }

  const jsonPath = TAB_TO_JSON[tabName] || `data/${tabName}.json`;
  let staticData = [];
  try {
    const res = await fetch(jsonPath);
    if (res.ok) {
      const data = await res.json();
      staticData = Array.isArray(data) ? data : (data.data || []);
      DATA_CACHE[tabName] = staticData;
    }
  } catch (err) {
    console.warn(`Static JSON load warning (${jsonPath}):`, err);
  }

  if (onLiveUpdate && !LIVE_SYNCED_TABS[tabName]) {
    syncTabFromLiveSheet(tabName, onLiveUpdate);
  }

  return staticData;
}

async function fetchLiveSheetOnly(tabName) {
  try {
    const url = `${MASTER_API}?tab=${encodeURIComponent(tabName)}&nocache=1`;
    const res = await fetch(url);
    const json = await res.json();
    if (json && json.status === "success" && Array.isArray(json.data) && json.data.length > 0) {
      let rows = json.data;
      // Preserve new Projects from static JSON if not yet pasted into Google Sheet
      if (tabName === "Projects" && Array.isArray(DATA_CACHE["Projects"])) {
        const liveIds = new Set(rows.map((r) => r.Project_ID));
        const missingStatic = DATA_CACHE["Projects"].filter((r) => r.Project_ID && !liveIds.has(r.Project_ID));
        if (missingStatic.length > 0) rows = [...rows, ...missingStatic];
      }
      LIVE_SYNCED_TABS[tabName] = true;
      try {
        sessionStorage.setItem(`tis_live_${tabName}`, JSON.stringify(rows));
      } catch (_) {}
      return rows;
    }
  } catch (err) {
    console.warn(`Live Sheet sync skipped for [${tabName}]:`, err);
  }
  return null;
}

async function syncTabFromLiveSheet(tabName, onLiveUpdate) {
  LIVE_SYNCED_TABS[tabName] = true;
  const liveData = await fetchLiveSheetOnly(tabName);
  if (liveData && liveData.length > 0) {
    const prevStr = JSON.stringify(DATA_CACHE[tabName] || []);
    const nextStr = JSON.stringify(liveData);
    DATA_CACHE[tabName] = liveData;
    if (prevStr !== nextStr && typeof onLiveUpdate === "function") {
      onLiveUpdate(liveData);
    }
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMMK(val) {
  const num = Number(String(val || "").replace(/,/g, ""));
  if (!num || isNaN(num)) return "";
  return num.toLocaleString("en-US") + " MMK";
}

window.TIS_ITEM_REGISTRY = window.TIS_ITEM_REGISTRY || {};

function createUniversalCardHtml(item, folder, tabName = "") {
  const rawId = item.ID || item.Course_ID || item.Review_ID || item.Article_ID || item.Project_ID || item.Hack_No || item.Video_ID || item.Ad_ID || Math.random().toString(36).substring(2, 8);
  const id = String(rawId).trim();
  const regKey = `${tabName}__${id}`;
  window.TIS_ITEM_REGISTRY[regKey] = { item, folder, tabName };

  const title = item.Title || item.Headline || item.Question || item.Student_Name || "The Insights Solution";
  let badge = "";
  if (item.Rating_Stars) {
    badge = "⭐".repeat(Math.min(5, parseInt(item.Rating_Stars, 10) || 5));
  } else {
    badge = item.Batch_No || item.Category || item.Tech_Stack || item.Topic || item.Course_Taken || "TIS";
  }

  let summary = "";
  if (item.Role_Company && item.Course_Taken) {
    summary = `${item.Role_Company} • ${item.Course_Taken}`;
  } else {
    summary = item.Subtitle || item.Summary || item.Description || item.Problem_Statement || item.Role_Company || "";
  }

  const fullContent = item.Review_Text || item.Answer_MD || item.Content_Markdown || item.Detailed_MD || item.Solution_Steps_MD || item.Syllabus_Outline_MD || "";
  const rawImg = item.Photo_Name || item.Image_Name || item.Thumbnail_URL || "";
  const imgSrc = resolveMedia(folder, rawImg);
  const isProgressPlaceholder = String(rawImg).trim().toLowerCase() === "progress.webp" && tabName !== "Q&A" && tabName !== "QNA";
  const hasMedia = Boolean(imgSrc) && !isProgressPlaceholder && tabName !== "Q&A" && tabName !== "QNA";

  const localLikesKey = `tis_like_${regKey}`;
  const isLiked = localStorage.getItem(localLikesKey) === "1";
  const baseLikes = parseInt(String(item.Likes || item.Likes_Count || 0).replace(/,/g, ""), 10) || 0;
  const displayLikes = baseLikes + (isLiked ? 1 : 0);

  const actionUrl = item.Live_Demo_URL || item.Form_Link || item.Download_File_URL || item.CTA_Link || "viber://chat?number=%2B959425320949";
  const actionText = item.Action_Text || item.Button_Text || "အသေးစိတ်ကြည့်ရန်";
  const isPowerBiAction = String(actionUrl).includes("app.powerbi.com/view") || String(actionUrl).includes(".streamlit.app") || (tabName === "Projects" && String(actionUrl).includes("arkarpro.github.io"));
  const linkedDemo = PBI_MODULE_DEMOS[id] || null;

  return `
    <article class="kpi-card overflow-hidden flex flex-col justify-between group">
      <div>
        ${hasMedia ? `
          <div class="relative w-full aspect-video bg-[#0B1220] border-b border-slate-800/80 overflow-hidden cursor-pointer media-frame" onclick="openDetailModal('${escapeHtml(regKey)}')">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(title)}" loading="lazy"
                 onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.classList.remove('hidden');"
                 class="w-full h-full object-contain group-hover:scale-[1.02] transition duration-300" />
            <div class="hidden w-full h-full">${getMinimalPlaceholderHtml("Preview Coming Soon")}</div>
            <span class="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#0B1220]/85 border border-[#38BDF8]/30 text-[#38BDF8] backdrop-blur-sm">
              ${escapeHtml(badge)}
            </span>
          </div>
        ` : (isProgressPlaceholder ? `
          <div class="relative w-full aspect-video bg-[#0B1220] border-b border-slate-800/80 overflow-hidden cursor-pointer media-frame" onclick="openDetailModal('${escapeHtml(regKey)}')">
            ${getMinimalPlaceholderHtml("Content Updating...")}
            <span class="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#0B1220]/85 border border-[#38BDF8]/30 text-[#38BDF8] backdrop-blur-sm">
              ${escapeHtml(badge)}
            </span>
          </div>
        ` : `
          <div class="px-5 pt-5 flex items-center justify-between gap-2">
            <span class="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#2F80ED]/15 border border-[#38BDF8]/25 text-[#38BDF8]">
              ${escapeHtml(badge)}
            </span>
            ${item.Duration ? `<span class="text-[11px] text-slate-400 tabular-nums">${escapeHtml(item.Duration)}</span>` : ""}
          </div>
        `)}

        <div class="p-5">
          <h4 class="text-base font-bold text-[#F8FAFC] leading-snug mb-2 group-hover:text-[#38BDF8] transition cursor-pointer" onclick="openDetailModal('${escapeHtml(regKey)}')">
            ${escapeHtml(title)}
          </h4>
          ${summary ? `<p class="text-xs text-[#94A3B8] leading-relaxed line-clamp-3">${escapeHtml(summary)}</p>` : ""}
        </div>
      </div>

      <div class="px-5 pb-4 pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/60">
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="handleLike('${escapeHtml(regKey)}', this)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${isLiked ? 'bg-[#2F80ED]/20 border-[#38BDF8]/50 text-[#38BDF8]' : 'bg-[#0B1220]/60 border-slate-800 text-slate-400 hover:text-white'}">
            <span>👍</span>
            <span class="tabular-nums like-count">${displayLikes.toLocaleString("en-US")}</span>
          </button>
          ${fullContent ? `
            <button type="button" onclick="openDetailModal('${escapeHtml(regKey)}')"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B1220]/60 border border-slate-800 text-slate-300 hover:border-[#38BDF8]/50 hover:text-white transition">
              <span>📄</span>
              <span>အသေးစိတ်</span>
            </button>
          ` : ""}
          ${linkedDemo ? `
            <button type="button" onclick="openPowerBiModal('${escapeHtml(linkedDemo.url)}', '${escapeHtml(linkedDemo.title)}')"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0D9488]/20 border border-[#0D9488]/50 text-[#0D9488] hover:bg-[#0D9488] hover:text-white transition">
              <span>📊</span>
              <span>Live Demo</span>
            </button>
          ` : ""}
        </div>

        ${isPowerBiAction ? `
          <button type="button" onclick="openPowerBiModal('${escapeHtml(actionUrl)}', '${escapeHtml(title)}')"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white border border-[#38BDF8]/40 transition">
            <span>📊 Live Demo ကြည့်မည်</span>
            <span>➔</span>
          </button>
        ` : `
          <a href="${escapeHtml(actionUrl)}" ${actionUrl.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}
             class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white border border-[#38BDF8]/40 transition">
            <span>${escapeHtml(actionText)}</span>
            <span>➔</span>
          </a>
        `}
      </div>
    </article>
  `;
}

function handleLike(regKey, btn) {
  const localLikesKey = `tis_like_${regKey}`;
  const countEl = btn.querySelector(".like-count");
  let current = parseInt(String(countEl.textContent).replace(/,/g, ""), 10) || 0;
  const liked = localStorage.getItem(localLikesKey) === "1";

  if (liked) {
    localStorage.removeItem(localLikesKey);
    current = Math.max(0, current - 1);
    btn.className = "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition bg-[#0B1220]/60 border-slate-800 text-slate-400 hover:text-white";
  } else {
    localStorage.setItem(localLikesKey, "1");
    current += 1;
    btn.className = "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition bg-[#2F80ED]/20 border-[#38BDF8]/50 text-[#38BDF8]";
  }
  countEl.textContent = current.toLocaleString("en-US");
}

function openDetailModal(regKey) {
  const entry = window.TIS_ITEM_REGISTRY[regKey];
  if (!entry) return;
  const { item, folder } = entry;

  const modal = document.getElementById("detailModal");
  if (!modal) return;

  const rawId = String(item.Course_ID || item.Project_ID || "").trim();
  const title = item.Title || item.Headline || item.Question || item.Student_Name || "The Insights Solution";
  const badge = item.Batch_No || item.Category || item.Tech_Stack || item.Topic || (item.Rating_Stars ? "⭐".repeat(Math.min(5, parseInt(item.Rating_Stars, 10) || 5)) : "TIS");
  const subtitle = item.Subtitle || item.Summary || item.Problem_Statement || (item.Role_Company ? `${item.Role_Company} (${item.Course_Taken || ""})` : "");
  const bodyText = item.Syllabus_Outline_MD || item.Solution_Steps_MD || item.Detailed_MD || item.Content_Markdown || item.Review_Text || item.Answer_MD || "";
  const rawImg = item.Photo_Name || item.Image_Name || item.Thumbnail_URL || "";
  const resolvedModalImg = resolveMedia(folder, rawImg);
  const hasMedia = Boolean(resolvedModalImg);

  document.getElementById("detailModalBadge").textContent = badge;
  document.getElementById("detailModalTitle").textContent = title;
  document.getElementById("detailModalSubtitle").textContent = subtitle;
  document.getElementById("detailModalBody").textContent = bodyText || subtitle;

  const imgWrap = document.getElementById("detailModalImageWrap");
  const imgEl = document.getElementById("detailModalImage");
  if (hasMedia) {
    imgEl.src = resolvedModalImg;
    imgWrap.classList.remove("hidden");
  } else {
    imgWrap.classList.add("hidden");
  }

  const metaEl = document.getElementById("detailModalMeta");
  const metaParts = [];
  if (item.Duration) metaParts.push(`⏱️ ${item.Duration}`);
  if (item.Schedule) metaParts.push(`📅 ${item.Schedule}`);
  if (item.Promo_Fee_MMK) metaParts.push(`💳 သင်တန်းကြေး: ${formatMMK(item.Promo_Fee_MMK)}`);
  metaEl.textContent = metaParts.join("  •  ");

  const cta = document.getElementById("detailModalCta");
  const linkedDemo = PBI_MODULE_DEMOS[rawId] || null;
  const url = item.Live_Demo_URL || item.Form_Link || item.Download_File_URL || "viber://chat?number=%2B959425320949";
  const isPowerBiAction = String(url).includes("app.powerbi.com/view") || String(url).includes(".streamlit.app") || String(url).includes("arkarpro.github.io");

  if (isPowerBiAction) {
    cta.href = "#";
    cta.removeAttribute("target");
    cta.onclick = (e) => {
      e.preventDefault();
      closeDetailModal();
      openPowerBiModal(url, title);
    };
    cta.querySelector("span").textContent = "📊 Live Demo ကြည့်မည်";
  } else if (linkedDemo) {
    cta.href = "#";
    cta.removeAttribute("target");
    cta.onclick = (e) => {
      e.preventDefault();
      closeDetailModal();
      openPowerBiModal(linkedDemo.url, linkedDemo.title);
    };
    cta.querySelector("span").textContent = "📊 Live Demo စမ်းကြည့်မည်";
  } else {
    cta.onclick = null;
    cta.href = url;
    if (url.startsWith("http")) cta.setAttribute("target", "_blank");
    else cta.removeAttribute("target");
    cta.querySelector("span").textContent = item.Action_Text || item.Button_Text || "Viber ဖြင့် ဆက်သွယ်ရန်";
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
}

function closeDetailModal() {
  const modal = document.getElementById("detailModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "";
}

// =========================================================================
// 📊 IN-APP POWER BI INTERACTIVE MODAL VIEWER
// =========================================================================
function openPowerBiModal(url, title) {
  const modal = document.getElementById("pbiDemoModal");
  const iframe = document.getElementById("pbiModalIframe");
  const titleEl = document.getElementById("pbiModalTitle");
  const extEl = document.getElementById("pbiModalExternal");
  const loader = document.getElementById("pbiModalLoader");
  if (!modal || !iframe) return;

  if (loader) loader.classList.remove("hidden");
  if (titleEl) titleEl.textContent = title || "Power BI Interactive Dashboard";
  if (extEl) extEl.href = url;
  const embedUrl = (url.includes(".streamlit.app") && !url.includes("embed=true")) ? (url + (url.includes("?") ? "&" : "?") + "embed=true") : url;
  iframe.src = embedUrl;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
}

function closePowerBiModal() {
  const modal = document.getElementById("pbiDemoModal");
  const iframe = document.getElementById("pbiModalIframe");
  if (!modal) return;
  if (iframe) iframe.src = "";
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "";
}


function copyDetailShareLink(btn) {
  const shareUrl = `https://arkarpro.github.io/tis/#${typeof currentPage !== "undefined" ? currentPage : "about"}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(() => {
      const orig = btn.innerHTML;
      btn.innerHTML = "✅ Link Copied!";
      setTimeout(() => { btn.innerHTML = orig; }, 1800);
    }).catch(() => {
      prompt("Copy this link:", shareUrl);
    });
  } else {
    prompt("Copy this link:", shareUrl);
  }
}
