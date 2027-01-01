// =========================================================================
// 🎓 The Insights Solution (TIS) - Gated Certification Exam Engine
// Shared across all 5 standalone exam HTMLs in slides/
// =========================================================================

const EXAM_MASTER_API = "https://script.google.com/macros/s/AKfycbyciO0J7fJyfeBGJ34O2TuJ_3u6sR-Gje24ryB_5VAV8j7R8xZvf-T0uJIJrf56RAW1/exec";

const COURSE_EXAM_CONFIGS = {
  EXCEL_BASIC: {
    id: "EXCEL_BASIC",
    code: "EXB",
    title: "Microsoft Excel Basic to Advance",
    subtitle: "Microsoft Excel Basic to Advance — Official Certification Exam",
    sheetTab: "Exam_Q_ExcelBasic",
    totalQuestions: 40,
    mcqQuota: 40,
    labQuota: 0,
    durationMins: 45,
    passPercent: 70,
    accent: "#10B981",
    backUrl: "https://arkarpro.github.io/tis/#course_excel_basic"
  },
  EXCEL_BIZ: {
    id: "EXCEL_BIZ",
    code: "EFBM",
    title: "Excel For Business Management",
    subtitle: "Excel For Business Management — Official Certification Exam",
    sheetTab: "Exam_Q_ExcelBiz",
    totalQuestions: 40,
    mcqQuota: 40,
    labQuota: 0,
    durationMins: 50,
    passPercent: 70,
    accent: "#0D9488",
    backUrl: "https://arkarpro.github.io/tis/#course_excel_biz"
  },
  EXCEL_AUTO: {
    id: "EXCEL_AUTO",
    code: "DAE",
    title: "Data Analysis Full Package in Excel",
    subtitle: "Data Analysis Full Package in Excel — Official Certification Exam",
    sheetTab: "Exam_Q_ExcelAuto",
    totalQuestions: 45,
    mcqQuota: 45,
    labQuota: 0,
    durationMins: 60,
    passPercent: 75,
    accent: "#38BDF8",
    backUrl: "https://arkarpro.github.io/tis/#course_data_analysis"
  },
  POWER_BI: {
    id: "POWER_BI",
    code: "PBI",
    title: "Power BI Basic to Master",
    subtitle: "Power BI Basic to Master — Official Certification Exam",
    sheetTab: "Exam_Q_PBI",
    totalQuestions: 50,
    mcqQuota: 50,
    labQuota: 0,
    durationMins: 60,
    passPercent: 75,
    accent: "#F59E0B",
    backUrl: "https://arkarpro.github.io/tis/#course_powerbi"
  },
  SQL: {
    id: "SQL",
    code: "SQL",
    title: "SQL for Data Exploration & Data Warehouse",
    subtitle: "SQL for Data Exploration & Data Warehouse — Official Certification Exam",
    sheetTab: "Exam_Q_SQL",
    totalQuestions: 45,
    mcqQuota: 45,
    labQuota: 0,
    durationMins: 60,
    passPercent: 75,
    accent: "#818CF8",
    backUrl: "https://arkarpro.github.io/tis/#course_sql"
  }
};

const examState = {
  config: null,
  student: null, // { fullName, email, studentId }
  questions: [],
  answers: {}, // { index: userAnswer }
  currentIndex: 0,
  secondsLeft: 0,
  timerInterval: null,
  startTimestamp: null,
  result: null,
  certEmailSent: false
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveExamImageUrl(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!url) return "";

  // Google Drive /file/d/<ID>/view -> lh3 direct embeddable image URL
  const fileIdMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileIdMatch && fileIdMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${fileIdMatch[1]}`;
  }

  // Google Drive open?id=<ID> or uc?id=<ID>
  const queryIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryIdMatch && queryIdMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${queryIdMatch[1]}`;
  }

  // Full URL သို့မဟုတ် Relative path ပါပြီးသားဖြစ်လျှင် မူလအတိုင်းသုံးမည်
  if (/^(https?:\/\/|data:|\/|\.\.\/)/i.test(url)) {
    return url;
  }

  // ဖိုင်အမည်သက်သက် (ဥပမာ EBA_001.webp) ဆိုလျှင် Media_Files/quizzes/ မှ ယူမည်
  return `../Media_Files/quizzes/${url}`;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function initExamPortal(courseId) {
  const cfg = COURSE_EXAM_CONFIGS[courseId];
  if (!cfg) {
    document.body.innerHTML = `<div class="p-10 text-center text-red-400">Invalid Course Exam Configuration.</div>`;
    return;
  }
  examState.config = cfg;
  document.title = `${cfg.title} | TIS Certification Exam`;
  renderShell();
  renderLoginGate();
}

function renderShell() {
  const cfg = examState.config;
  document.body.className = "bg-[#0B1220] text-[#F8FAFC] min-h-screen antialiased selection:bg-[#38BDF8]/30";
  document.body.innerHTML = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <!-- Top Bar -->
      <header class="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800/90">
        <div class="flex items-center gap-3">
          <img src="../Media_Files/branding/logo1.webp" onerror="this.style.display='none'" alt="TIS" class="w-10 h-10 rounded-xl border border-slate-700 object-cover" />
          <div>
            <span class="text-[10px] font-bold uppercase tracking-widest text-[#38BDF8] block">The Insights Solution • Certification Portal</span>
            <h1 class="text-base sm:text-xl font-bold text-[#F8FAFC]">${esc(cfg.title)}</h1>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div id="examTimerBadge" class="hidden px-3.5 py-1.5 rounded-xl bg-[#131C31] border border-[#38BDF8]/40 text-sm font-bold text-[#38BDF8] tabular-nums">
            ⏱️ 00:00
          </div>
          <a href="${esc(cfg.backUrl)}" class="px-3.5 py-1.5 rounded-xl bg-[#131C31] hover:bg-[#18243E] border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition">
            ← Course Page
          </a>
        </div>
      </header>

      <!-- Main Stage -->
      <main id="examStage"></main>
    </div>

    <!-- Click-to-Zoom Reference Image Lightbox -->
    <div id="examImageModal" class="hidden fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6" onclick="closeExamImageModal()">
      <div class="relative max-w-4xl w-full flex flex-col items-center" onclick="event.stopPropagation()">
        <button type="button" onclick="closeExamImageModal()"
                class="self-end mb-2 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-600 transition">
          ✕ Close
        </button>
        <img id="examImageModalImg" src="" alt="Reference Zoom" class="max-h-[82vh] w-auto max-w-full rounded-xl border border-slate-700 shadow-2xl bg-[#0B1220] object-contain" />
      </div>
    </div>
  `;

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeExamImageModal();
  });
}

function openExamImageModal(src) {
  const modal = document.getElementById("examImageModal");
  const img = document.getElementById("examImageModalImg");
  if (!modal || !img || !src) return;
  img.src = src;
  modal.classList.remove("hidden");
}

function closeExamImageModal() {
  const modal = document.getElementById("examImageModal");
  const img = document.getElementById("examImageModalImg");
  if (modal) modal.classList.add("hidden");
  if (img) img.src = "";
}

function renderLoginGate() {
  const cfg = examState.config;
  const stage = document.getElementById("examStage");
  stage.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Exam Blueprint -->
      <div class="lg:col-span-5 rounded-2xl bg-[#131C31] border border-slate-800 p-6 space-y-5 shadow-xl">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#2F80ED]/15 border border-[#38BDF8]/30 text-[#38BDF8]">Official Exam Blueprint</span>
          <h2 class="text-lg font-bold text-white mt-3">${esc(cfg.subtitle)}</h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
          <div class="p-3.5 rounded-xl bg-[#0B1220] border border-slate-800">
            <span class="text-[11px] text-slate-400 block">Questions</span>
            <strong class="text-lg font-bold text-[#F8FAFC]">${cfg.totalQuestions} Items</strong>
            <span class="text-[10px] text-slate-400 block">${cfg.totalQuestions} MCQs</span>
          </div>
          <div class="p-3.5 rounded-xl bg-[#0B1220] border border-slate-800">
            <span class="text-[11px] text-slate-400 block">Time Limit</span>
            <strong class="text-lg font-bold text-[#38BDF8]">${cfg.durationMins} Mins</strong>
            <span class="text-[10px] text-slate-400 block">Auto-submit on timeout</span>
          </div>
          <div class="p-3.5 rounded-xl bg-[#0B1220] border border-slate-800">
            <span class="text-[11px] text-slate-400 block">Passing Score</span>
            <strong class="text-lg font-bold text-emerald-400">${cfg.passPercent}%</strong>
            <span class="text-[10px] text-slate-400 block">E-Certificate Unlocked</span>
          </div>
        </div>

        <div class="p-4 rounded-xl bg-[#0B1220]/70 border border-slate-800 text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <p class="font-semibold text-[#F8FAFC]">📋 စာမေးပွဲ စည်းကမ်းချက်များ —</p>
          <p>• TIS မှ ထုတ်ပေးထားသော တရားဝင် <strong>Email</strong> နှင့် <strong>Password</strong> ရှိသူသာ ဖြေဆိုခွင့်ရှိပါသည်။</p>
          <p>• Certificate ပေါ်တွင် ဖော်ပြမည့် အမည်ကို TIS Database ထဲမှ တိုက်ရိုက်ရယူပါမည်။</p>
          <p>• မေးခွန်းများတွင် Reference Image ပါဝင်ပါက ပုံကို ကြည့်ရှုပြီး (နှိပ်၍ Zoom ချဲ့ကြည့်နိုင်ပါသည်) အကောင်းဆုံး အဖြေ (A, B, C, D) ကို ရွေးချယ်ဖြေဆိုပါ။</p>
        </div>
      </div>

      <!-- Right: Student Gate Form -->
      <div class="lg:col-span-7 rounded-2xl bg-[#131C31] border border-[#38BDF8]/30 p-6 sm:p-8 shadow-2xl">
        <div class="mb-6">
          <h3 class="text-xl font-bold text-white">🔐 Student Verification Gate</h3>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">TIS မှ ရရှိထားသော Email Address နှင့် Exam Password ကို ထည့်သွင်းပါ။</p>
        </div>

        <form id="examLoginForm" onsubmit="handleExamLogin(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1.5">Registered Email Address</label>
            <input type="email" id="gateEmail" required placeholder="student@example.com"
                   class="w-full px-4 py-3 rounded-xl bg-[#0B1220] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8] transition" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1.5">Exam Access Password</label>
            <input type="password" id="gatePassword" required placeholder="TIS မှ ပေးထားသော Password"
                   class="w-full px-4 py-3 rounded-xl bg-[#0B1220] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8] transition" />
          </div>

          <div id="gateErrorBox" class="hidden p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-xs text-red-300"></div>

          <button type="submit" id="gateSubmitBtn"
                  class="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#2F80ED] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white text-sm font-bold border border-[#38BDF8]/50 shadow-lg shadow-[#2F80ED]/25 transition">
            🔓 Verify &amp; Load Exam Questions ➔
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>Password မရှိသေးပါက TIS သို့ ဆက်သွယ်တောင်းခံပါ —</span>
          <a href="viber://chat?number=%2B959425320949" class="px-3 py-1.5 rounded-lg bg-purple-600/20 border border-purple-400/40 text-purple-300 hover:bg-purple-600 hover:text-white font-semibold transition">
            💬 Viber: 09 425 320 949
          </a>
        </div>
      </div>
    </div>
  `;
}

async function handleExamLogin(e) {
  e.preventDefault();
  const email = document.getElementById("gateEmail").value.trim();
  const password = document.getElementById("gatePassword").value.trim();
  const errBox = document.getElementById("gateErrorBox");
  const btn = document.getElementById("gateSubmitBtn");
  errBox.classList.add("hidden");

  btn.disabled = true;
  btn.textContent = "⏳ Verifying with TIS Database...";

  try {
    const cfg = examState.config;
    const verifyUrl = `${EXAM_MASTER_API}?action=verifyExamStudent&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&courseId=${encodeURIComponent(cfg.id)}`;
    const res = await fetch(verifyUrl);
    const json = await res.json();

    if (!json || json.status !== "success" || !json.allowed) {
      throw new Error(json?.message || "Email သို့မဟုတ် Password မှားယွင်းနေပါသည် (သို့မဟုတ် ဤသင်တန်းအတွက် ဖြေဆိုခွင့် မရှိသေးပါ)။");
    }

    examState.student = {
      studentId: json.studentId || "",
      fullName: json.fullName || email.split("@")[0],
      email: email
    };

    btn.textContent = "📥 Loading Randomized Question Bank...";
    await loadAndStartExam();
  } catch (err) {
    errBox.textContent = `❌ ${err.message}`;
    errBox.classList.remove("hidden");
    btn.disabled = false;
    btn.textContent = "🔓 Verify & Load Exam Questions ➔";
  }
}

async function loadAndStartExam() {
  const cfg = examState.config;
  const qUrl = `${EXAM_MASTER_API}?action=getExamQuestions&tab=${encodeURIComponent(cfg.sheetTab)}&courseId=${encodeURIComponent(cfg.id)}`;
  const res = await fetch(qUrl);
  const json = await res.json();

  const pool = Array.isArray(json) ? json : (json?.data || []);
  const activePool = pool.filter((q) => q.Is_Active === true || String(q.Is_Active).toUpperCase() === "TRUE" || q.Is_Active === "" || q.Is_Active === undefined);

  if (!activePool.length) {
    throw new Error("Question Bank ထဲတွင် မေးခွန်းများ မရှိသေးပါ။ Admin သို့ ဆက်သွယ်ပါ။");
  }

  const mcqs = shuffleArray(activePool.filter((q) => String(q.Type || "MCQ").toUpperCase() !== "LAB"));
  const labs = shuffleArray(activePool.filter((q) => String(q.Type || "").toUpperCase() === "LAB"));

  const selectedLabs = labs.slice(0, Math.min(cfg.labQuota, labs.length));
  const remainingNeeded = Math.max(0, cfg.totalQuestions - selectedLabs.length);
  const selectedMcqs = mcqs.slice(0, Math.min(remainingNeeded, mcqs.length));

  const combined = shuffleArray([...selectedMcqs, ...selectedLabs]).map((q, idx) => {
    const type = String(q.Type || "MCQ").toUpperCase() === "LAB" ? "LAB" : "MCQ";
    const imageUrl = resolveExamImageUrl(q.Image_URL || q.image_url || q.imageUrl || "");

    if (type === "MCQ") {
      // Preserve correct option text across option shuffle
      const rawOpts = [
        { key: "A", text: q.Option_A },
        { key: "B", text: q.Option_B },
        { key: "C", text: q.Option_C },
        { key: "D", text: q.Option_D }
      ].filter((o) => o.text !== undefined && String(o.text).trim() !== "");

      const correctRaw = String(q.Correct_Answer || "").trim().toUpperCase();
      let correctText = "";
      if (["A", "B", "C", "D", "1", "2", "3", "4"].includes(correctRaw)) {
        const idxMap = { A: 0, "1": 0, B: 1, "2": 1, C: 2, "3": 2, D: 3, "4": 3 };
        correctText = String(rawOpts[idxMap[correctRaw]]?.text || "").trim();
      } else {
        correctText = String(q.Correct_Answer || "").trim();
      }

      const shuffledOpts = shuffleArray(rawOpts).map((o) => String(o.text).trim());
      return {
        idx,
        id: q.Q_ID || `Q-${idx + 1}`,
        type: "MCQ",
        module: q.Module || "General",
        question: q.Question_Text || "",
        labContext: q.Lab_Context || "",
        imageUrl,
        options: shuffledOpts,
        correctText,
        explanation: q.Explanation || ""
      };
    }

    return {
      idx,
      id: q.Q_ID || `LAB-${idx + 1}`,
      type: "LAB",
      module: q.Module || "Practical Lab",
      question: q.Question_Text || "",
      labContext: q.Lab_Context || "",
      imageUrl,
      options: [],
      correctText: String(q.Correct_Answer || "").trim(),
      explanation: q.Explanation || ""
    };
  });

  examState.questions = combined;
  examState.answers = {};
  examState.currentIndex = 0;
  examState.secondsLeft = cfg.durationMins * 60;
  examState.startTimestamp = Date.now();

  startTimer();
  renderQuestionView();
}

function startTimer() {
  const badge = document.getElementById("examTimerBadge");
  if (badge) badge.classList.remove("hidden");

  const update = () => {
    const mins = Math.floor(examState.secondsLeft / 60);
    const secs = examState.secondsLeft % 60;
    if (badge) {
      badge.textContent = `⏱️ ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      if (examState.secondsLeft <= 300) {
        badge.className = "px-3.5 py-1.5 rounded-xl bg-red-500/20 border border-red-400/50 text-sm font-bold text-red-300 tabular-nums animate-pulse";
      }
    }
    if (examState.secondsLeft <= 0) {
      clearInterval(examState.timerInterval);
      finishExam(true);
      return;
    }
    examState.secondsLeft -= 1;
  };
  update();
  examState.timerInterval = setInterval(update, 1000);
}

function renderQuestionView() {
  const q = examState.questions[examState.currentIndex];
  const total = examState.questions.length;
  const currentNum = examState.currentIndex + 1;
  const progressPct = Math.round((currentNum / Math.max(1, total)) * 100);
  const answeredCount = Object.keys(examState.answers).filter((k) => String(examState.answers[k] || "").trim() !== "").length;
  const stage = document.getElementById("examStage");

  const labBoxHtml = q.labContext ? `
    <div class="rounded-xl bg-[#0B1220] border border-amber-400/35 p-4 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-[10px] font-bold uppercase tracking-wider text-amber-400">🧪 Practical Lab Scenario / Dataset</span>
        <span class="text-[10px] text-slate-500">${esc(q.module)}</span>
      </div>
      <pre class="text-xs text-slate-200 font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed">${esc(q.labContext)}</pre>
    </div>
  ` : "";

  const currentVal = examState.answers[examState.currentIndex] || "";
  const inputHtml = q.type === "MCQ"
    ? `<div class="space-y-2.5">
        ${q.options.map((opt, idx) => {
          const letter = ["A", "B", "C", "D"][idx] || String(idx + 1);
          const selected = currentVal === opt;
          return `
            <button type="button" onclick="selectMcqOption(${examState.currentIndex}, ${idx})"
                    class="w-full p-4 rounded-xl border text-left flex items-start gap-3 transition ${selected ? 'bg-[#2F80ED]/20 border-[#38BDF8] text-white' : 'bg-[#0B1220]/80 border-slate-800 text-slate-300 hover:border-slate-600'}">
              <span class="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${selected ? 'bg-[#38BDF8] text-[#0B1220]' : 'bg-slate-800 text-slate-300'}">${letter}</span>
              <span class="text-sm leading-relaxed">${esc(opt)}</span>
            </button>
          `;
        }).join("")}
      </div>`
    : `<div class="space-y-2">
        <label class="block text-xs font-semibold text-[#38BDF8]">✍️ သင်၏ Practical Lab အဖြေ (Formula / Query / Value) ကို ရိုက်ထည့်ပါ —</label>
        <input type="text" id="labAnswerInput" value="${esc(currentVal)}" oninput="saveLabInput(${examState.currentIndex}, this.value)"
               placeholder="ဥပမာ- =SUMIFS(...) သို့မဟုတ် SELECT ... သို့မဟုတ် တန်ဖိုးအတိအကျ"
               class="w-full px-4 py-3.5 rounded-xl bg-[#0B1220] border border-[#38BDF8]/40 font-mono text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]" />
      </div>`;

  const referencePanelHtml = q.imageUrl
    ? `
      <div class="rounded-2xl bg-[#131C31] border border-slate-800 p-4 sm:p-5 space-y-3 shadow-xl">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-slate-200">🖼️ Reference Visual</span>
          <span class="text-[11px] text-[#38BDF8] font-medium">🔍 Click to Zoom</span>
        </div>
        <div onclick="openExamImageModal('${esc(q.imageUrl)}')"
             class="aspect-square w-full rounded-xl overflow-hidden bg-[#0B1220] border border-slate-800 cursor-zoom-in group relative flex items-center justify-center">
          <img src="${esc(q.imageUrl)}" alt="Question Reference Image"
               onerror="this.parentElement.innerHTML='<div class=\\'p-4 text-center text-xs text-amber-300\\'>⚠️ Reference ပုံကို Load လုပ်၍မရပါ။</div>'"
               class="w-full h-full object-contain transition duration-200 group-hover:scale-[1.02]" />
        </div>
      </div>
    `
    : `
      <!-- Mobile: compact 1-line notice banner -->
      <div class="lg:hidden rounded-xl bg-[#131C31] border border-slate-800 px-3.5 py-2.5 text-xs text-slate-400 flex items-center gap-2">
        <span>ℹ️</span>
        <span>ဤမေးခွန်းအတွက် Reference ပုံ မလိုအပ်ပါ</span>
      </div>
      <!-- Desktop (lg+): balanced 1:1 placeholder -->
      <div class="hidden lg:flex rounded-2xl bg-[#131C31] border border-slate-800 p-5 flex-col space-y-3 shadow-xl">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-slate-400">🖼️ Reference Visual</span>
          <span class="text-[11px] text-slate-500">1:1 Frame</span>
        </div>
        <div class="aspect-square w-full rounded-xl bg-[#0B1220]/60 border border-dashed border-slate-800 flex flex-col items-center justify-center p-6 text-center gap-2">
          <span class="text-2xl opacity-70">ℹ️</span>
          <p class="text-xs font-medium text-slate-300 leading-relaxed">ဤမေးခွန်းအတွက် Reference ပုံ မလိုအပ်ပါ</p>
          <p class="text-[11px] text-slate-500">No reference image required for this question</p>
        </div>
      </div>
    `;

  stage.innerHTML = `
    <div class="space-y-4">
      <!-- Top Progress Bar -->
      <div class="rounded-2xl bg-[#131C31] border border-slate-800 px-4 sm:px-5 py-3.5 shadow-lg space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-[#38BDF8] uppercase">Question ${currentNum} of ${total}</span>
            <span class="text-slate-500">•</span>
            <span class="text-emerald-400 font-semibold tabular-nums">${answeredCount} / ${total} Answered</span>
            <span class="hidden sm:inline text-slate-500">•</span>
            <span class="hidden sm:inline text-slate-400">Candidate: <strong class="text-white">${esc(examState.student.fullName)}</strong></span>
          </div>
          <span class="font-bold text-slate-200 tabular-nums">${currentNum}/${total} <span class="text-[#38BDF8]">(${progressPct}%)</span></span>
        </div>
        <div class="flex items-center gap-3">
          <div class="flex-1 h-2 rounded-full bg-[#0B1220] border border-slate-800 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r from-[#2F80ED] to-[#38BDF8] transition-all duration-300" style="width: ${progressPct}%"></div>
          </div>
        </div>
      </div>

      <!-- Main 2-Column Workspace (Mobile: Ref Image -> Question -> Options; Desktop: Question+Options Left | 1:1 Ref Image Right) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Question & Options -->
        <div class="lg:col-span-7 order-2 lg:order-1 rounded-2xl bg-[#131C31] border border-slate-800 p-5 sm:p-7 space-y-5 shadow-xl">
          <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <span class="text-[11px] font-semibold text-slate-400">${esc(q.module)}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded ${q.type === 'LAB' ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : 'bg-slate-800 text-slate-300'}">${q.type === 'LAB' ? '🧪 PRACTICAL LAB' : 'MCQ'}</span>
          </div>

          <h2 class="text-base sm:text-lg font-bold text-white leading-relaxed">${esc(q.question)}</h2>

          ${labBoxHtml}
          ${inputHtml}

          <div class="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <button type="button" onclick="jumpToQuestion(${examState.currentIndex - 1})" ${examState.currentIndex === 0 ? "disabled" : ""}
                    class="px-4 py-2.5 rounded-xl bg-[#0B1220] border border-slate-700 text-xs font-semibold text-slate-300 disabled:opacity-40 hover:border-[#38BDF8] transition">
              ← Previous
            </button>
            <div class="flex flex-wrap items-center gap-2 ml-auto">
              ${examState.currentIndex < total - 1
                ? `<button type="button" onclick="confirmSubmitExam()" class="px-3.5 py-2.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600 border border-emerald-400/40 text-emerald-300 hover:text-white text-xs font-bold transition">🏁 Finish &amp; Submit</button>
                   <button type="button" onclick="jumpToQuestion(${examState.currentIndex + 1})" class="px-5 py-2.5 rounded-xl bg-[#2F80ED] hover:bg-[#3B82F6] text-white text-xs font-bold transition">Next Question →</button>`
                : `<button type="button" onclick="confirmSubmitExam()" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg">✅ Finish &amp; Submit Exam</button>`
              }
            </div>
          </div>
        </div>

        <!-- 1:1 Reference Image Panel -->
        <aside class="lg:col-span-5 order-1 lg:order-2">
          ${referencePanelHtml}
        </aside>
      </div>
    </div>
  `;
}

function selectMcqOption(qIdx, optIdx) {
  const q = examState.questions[qIdx];
  if (!q) return;
  examState.answers[qIdx] = q.options[optIdx];
  renderQuestionView();
}

function saveLabInput(qIdx, val) {
  examState.answers[qIdx] = val;
}

function jumpToQuestion(idx) {
  if (idx < 0 || idx >= examState.questions.length) return;
  examState.currentIndex = idx;
  renderQuestionView();
}

function confirmSubmitExam() {
  const total = examState.questions.length;
  const answered = Object.keys(examState.answers).filter((k) => String(examState.answers[k] || "").trim() !== "").length;
  if (answered < total && !confirm(`မေးခွန်း ${total - answered} ခု မဖြေရသေးပါ (${answered}/${total} ခုသာ ဖြေထားပါသည်)။ စာမေးပွဲ အပြီးတင်တော့မည်လား?`)) {
    return;
  }
  finishExam(false);
}

function normalizeLabAnswer(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/;+$/, "");
}

async function finishExam(isTimeout) {
  clearInterval(examState.timerInterval);
  const cfg = examState.config;
  let mcqCorrect = 0, mcqTotal = 0, labCorrect = 0, labTotal = 0;

  examState.questions.forEach((q, i) => {
    const userAns = String(examState.answers[i] || "").trim();
    if (q.type === "MCQ") {
      mcqTotal += 1;
      if (userAns === q.correctText) mcqCorrect += 1;
    } else {
      labTotal += 1;
      const normUser = normalizeLabAnswer(userAns);
      const accepted = q.correctText.split("||").map(normalizeLabAnswer).filter(Boolean);
      if (normUser && accepted.includes(normUser)) labCorrect += 1;
    }
  });

  const totalCorrect = mcqCorrect + labCorrect;
  const totalQ = examState.questions.length;
  const scorePercent = Math.round((totalCorrect / Math.max(1, totalQ)) * 100);
  const passed = scorePercent >= cfg.passPercent;
  const elapsedSec = Math.max(1, Math.round((Date.now() - examState.startTimestamp) / 1000));
  const certId = passed ? `TIS-${cfg.code}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` : "";

  examState.result = {
    scorePercent,
    totalCorrect,
    totalQ,
    mcqCorrect,
    mcqTotal,
    labCorrect,
    labTotal,
    passed,
    certId,
    isTimeout,
    elapsedMins: Math.max(1, Math.round(elapsedSec / 60)),
    dateStr: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
  };

  // Log attempt to Google Sheet silently
  fetch(EXAM_MASTER_API, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      action: "submitExamResult",
      courseId: cfg.id,
      courseTitle: cfg.title,
      studentId: examState.student.studentId,
      fullName: examState.student.fullName,
      email: examState.student.email,
      scorePercent,
      totalCorrect,
      totalQ,
      passed,
      certId,
      elapsedMins: examState.result.elapsedMins
    })
  }).catch(() => {});

  renderResultsView();
}

function renderResultsView() {
  const r = examState.result;
  const cfg = examState.config;
  const st = examState.student;
  const stage = document.getElementById("examStage");

  stage.innerHTML = `
    <div class="max-w-3xl mx-auto space-y-6">
      <div class="rounded-2xl bg-[#131C31] border ${r.passed ? 'border-emerald-400/50' : 'border-red-400/40'} p-6 sm:p-8 text-center space-y-4 shadow-2xl">
        <div class="text-4xl">${r.passed ? "🎉" : "📚"}</div>
        <span class="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${r.passed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-red-500/15 text-red-300 border border-red-400/40'}">
          ${r.passed ? "PASSED • CERTIFICATION UNLOCKED" : `NOT PASSED (Need ${cfg.passPercent}%)`}
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-white">${esc(st.fullName)}</h2>
        <p class="text-sm text-slate-400">${esc(cfg.title)}</p>

        <div class="grid grid-cols-3 gap-3 max-w-lg mx-auto pt-2 tabular-nums">
          <div class="p-3.5 rounded-xl bg-[#0B1220] border border-slate-800">
            <span class="text-[11px] text-slate-400 block">Final Score</span>
            <strong class="text-2xl font-bold ${r.passed ? 'text-emerald-400' : 'text-red-400'}">${r.scorePercent}%</strong>
          </div>
          <div class="p-3.5 rounded-xl bg-[#0B1220] border border-slate-800">
            <span class="text-[11px] text-slate-400 block">MCQ Score</span>
            <strong class="text-lg font-bold text-[#38BDF8]">${r.mcqCorrect}/${r.mcqTotal}</strong>
          </div>
          <div class="p-3.5 rounded-xl bg-[#0B1220] border border-slate-800">
            <span class="text-[11px] text-slate-400 block">Time Taken</span>
            <strong class="text-lg font-bold text-amber-400">${r.elapsedMins} Mins</strong>
          </div>
        </div>

        ${r.passed ? `
          <div class="pt-4 space-y-3">
            <button type="button" id="btnRequestCert" onclick="requestCertificateAndGenerate()"
                    class="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold shadow-lg transition">
              📩 Request Certificate (Email Sayar Arkar) &amp; Generate E-Certificate
            </button>
            <p id="certStatusMsg" class="text-xs text-slate-400"></p>
          </div>
        ` : `
          <p class="text-xs text-slate-400 pt-2">လိုအပ်သောအမှတ် (${cfg.passPercent}%) မပြည့်မီသေးပါသဖြင့် သင်ခန်းစာများ ပြန်လည်လေ့လာပြီး ထပ်မံကြိုးစားကြည့်ပါ ခင်ဗျာ။</p>
        `}
      </div>

      <!-- E-Certificate & Social Share Container -->
      <div id="certificateSection" class="hidden rounded-2xl bg-[#131C31] border border-[#38BDF8]/40 p-6 space-y-5 shadow-2xl">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-white">🏆 Official TIS E-Certificate</h3>
            <p class="text-xs text-slate-400">Certificate ID: <strong class="text-[#38BDF8]">${esc(r.certId)}</strong></p>
          </div>
          <button type="button" onclick="downloadCertificatePng()" class="px-4 py-2 rounded-xl bg-[#2F80ED] hover:bg-[#3B82F6] text-white text-xs font-bold transition">
            ⬇️ Download PNG Certificate
          </button>
        </div>

        <div class="rounded-xl overflow-hidden border border-slate-700 bg-white">
          <canvas id="tisCertCanvas" width="1600" height="1131" class="w-full h-auto block"></canvas>
        </div>

        <div class="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs font-semibold text-slate-300">📢 Share your achievement:</span>
          <div class="flex flex-wrap gap-2.5">
            <a href="${buildLinkedInCertUrl()}" target="_blank" rel="noopener"
               class="px-4 py-2 rounded-xl bg-[#0A66C2] hover:brightness-110 text-white text-xs font-bold transition">
              in Add to LinkedIn Profile
            </a>
            <button type="button" onclick="shareToFacebook()" class="px-4 py-2 rounded-xl bg-[#1877F2] hover:brightness-110 text-white text-xs font-bold transition">
              📘 Share on Facebook
            </button>
            <button type="button" onclick="copyAchievementCaption(this)" class="px-4 py-2 rounded-xl bg-[#0B1220] border border-slate-700 hover:border-[#38BDF8] text-xs font-semibold text-slate-200 transition">
              📋 Copy Post Caption
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function requestCertificateAndGenerate() {
  const btn = document.getElementById("btnRequestCert");
  const msg = document.getElementById("certStatusMsg");
  const r = examState.result;
  const cfg = examState.config;
  const st = examState.student;

  if (!examState.certEmailSent) {
    btn.disabled = true;
    btn.textContent = "⏳ Sending Certificate Request to arkarlinn1988@gmail.com...";
    try {
      await fetch(EXAM_MASTER_API, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "requestCertificateEmail",
          toEmail: "arkarlinn1988@gmail.com",
          fullName: st.fullName,
          studentEmail: st.email,
          courseTitle: cfg.title,
          scorePercent: r.scorePercent,
          certId: r.certId,
          dateStr: r.dateStr
        })
      });
      examState.certEmailSent = true;
      msg.innerHTML = `<span class="text-emerald-400">✅ arkarlinn1988@gmail.com သို့ Certificate Request Email ပေးပို့ပြီးပါပြီ။ အောက်တွင် E-Certificate ကို Download &amp; Share လုပ်နိုင်ပါပြီ။</span>`;
      btn.textContent = "✅ Request Sent & E-Certificate Ready";
    } catch (_) {
      msg.innerHTML = `<span class="text-amber-300">⚠️ Email request sent. E-Certificate ကို အောက်တွင် Download ရယူနိုင်ပါသည်။</span>`;
    }
  }

  document.getElementById("certificateSection").classList.remove("hidden");
  drawCertificateCanvas();
}

function drawCertificateCanvas() {
  const canvas = document.getElementById("tisCertCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const r = examState.result;
  const cfg = examState.config;
  const st = examState.student;

  // V4 Warm Ivory Background
  ctx.fillStyle = "#FAFBFD";
  ctx.fillRect(0, 0, 1600, 1131);

  // Executive Midnight Navy + Champagne Gold + Hairline Frame
  ctx.strokeStyle = "#0B132B";
  ctx.lineWidth = 12;
  ctx.strokeRect(30, 30, 1540, 1071);

  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, 1492, 1023);

  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, 1472, 1003);

  // Top Header Centered
  ctx.textAlign = "center";
  ctx.fillStyle = "#0B132B";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("THE INSIGHTS SOLUTION", 800, 135);

  ctx.fillStyle = "#64748B";
  ctx.font = "15px sans-serif";
  ctx.fillText("DATA STRATEGY  •  EXCEL AUTOMATION  •  POWER BI  •  SQL ACADEMY", 800, 168);

  ctx.fillStyle = "#C5A059";
  ctx.fillRect(720, 192, 160, 4);

  // Main Title
  ctx.fillStyle = "#0B132B";
  ctx.font = "bold 60px Georgia, serif";
  ctx.fillText("CERTIFICATE OF COMPLETION", 800, 290);

  ctx.fillStyle = "#64748B";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("THIS IS TO CERTIFY THAT", 800, 348);

  // Recipient Name (auto-fit width if long)
  let nameSize = 86;
  ctx.font = `bold ${nameSize}px Georgia, serif`;
  while (ctx.measureText(st.fullName).width > 1200 && nameSize > 44) {
    nameSize -= 4;
    ctx.font = `bold ${nameSize}px Georgia, serif`;
  }
  ctx.fillStyle = "#1E3A8A";
  ctx.fillText(st.fullName, 800, 455);

  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(430, 485);
  ctx.lineTo(1170, 485);
  ctx.stroke();

  // Course Info
  ctx.fillStyle = "#475569";
  ctx.font = "25px sans-serif";
  ctx.fillText("has successfully passed the official certification examination for", 800, 555);

  ctx.fillStyle = "#0B132B";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText(cfg.title, 800, 630);

  // Score Pill
  const pillX = 535, pillY = 678, pillW = 530, pillH = 52, pillR = 8;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, pillR);
  ctx.fillStyle = "#F1F5F9";
  ctx.fill();
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#0F766E";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(`Final Score: ${r.scorePercent}% (${r.totalCorrect}/${r.totalQ})`, 800, 711);

  // Footer Divider
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 820);
  ctx.lineTo(1440, 820);
  ctx.stroke();

  // Left Signature
  ctx.textAlign = "center";
  ctx.fillStyle = "#0B132B";
  ctx.font = "italic bold 44px Georgia, serif";
  ctx.fillText("Arkar Linn", 310, 925);

  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 944);
  ctx.lineTo(460, 944);
  ctx.stroke();

  ctx.fillStyle = "#0B132B";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("Arkar Linn", 310, 980);
  ctx.fillStyle = "#64748B";
  ctx.font = "16px sans-serif";
  ctx.fillText("Founder & Lead Instructor, TIS", 310, 1006);

  // Center Subtle Champagne-Gold Line-Art Seal (NO solid fill, watermark-like elegance)
  const sx = 800, sy = 942;
  ctx.beginPath();
  for (let i = 0; i < 44; i++) {
    const angle = (i * 360 / 44) * Math.PI / 180;
    const rad = i % 2 === 0 ? 76 : 70;
    const px = sx + rad * Math.cos(angle);
    const py = sy + rad * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sx, sy, 62, 0, Math.PI * 2);
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sx, sy, 53, 0, Math.PI * 2);
  ctx.strokeStyle = "#D4B87A";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#B58E43";
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("TIS", sx, sy - 2);
  ctx.fillStyle = "#9A7634";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("CERTIFIED", sx, sy + 24);

  // Right Issue Date & Credential ID (NO website URL)
  ctx.textAlign = "right";
  ctx.fillStyle = "#0B132B";
  ctx.font = "bold 19px sans-serif";
  ctx.fillText(`Issued: ${r.dateStr}`, 1440, 940);
  ctx.fillStyle = "#1E3A8A";
  ctx.font = "bold 17px monospace";
  ctx.fillText(`Credential ID: ${r.certId}`, 1440, 978);
}

function downloadCertificatePng() {
  const canvas = document.getElementById("tisCertCanvas");
  if (!canvas) return;
  const link = document.createElement("a");
  link.download = `${examState.result.certId}_${examState.student.fullName.replace(/\s+/g, "_")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function buildLinkedInCertUrl() {
  const now = new Date();
  const r = examState.result;
  const cfg = examState.config;
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: `${cfg.title} Certification`,
    organizationName: "The Insights Solution",
    issueYear: String(now.getFullYear()),
    issueMonth: String(now.getMonth() + 1),
    certId: r.certId,
    certUrl: "https://arkarpro.github.io/tis/"
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function shareToFacebook() {
  const url = encodeURIComponent("https://arkarpro.github.io/tis/");
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener");
}

function copyAchievementCaption(btn) {
  const r = examState.result;
  const cfg = examState.config;
  const text = `🎉 I just passed the "${cfg.title}" Certification Exam at The Insights Solution (TIS) with a score of ${r.scorePercent}%!\nCertificate ID: ${r.certId}\nLearn practical Data Analytics, Excel Automation, Power BI & SQL at https://arkarpro.github.io/tis/\n#TheInsightsSolution #DataAnalytics #Myanmar`;
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = "✅ Caption Copied!";
    setTimeout(() => { btn.textContent = old; }, 2000);
  });
}
