// =================================================================
// 🎓 Quiz & Mock Test System (PL-300 & Excel)
// =================================================================

// ⚠️ API URLs
const PL300_API_URL = "https://script.google.com/macros/s/AKfycbxzOG_B4J9cX-MJAhDdNzJHMcCNFYOfVoNQcxkjx31XKEGIBR9zPXbt324JScLuBgki/exec";
const EXCEL_API_URL = "https://script.google.com/macros/s/AKfycbxMCcQCXzK-aiPrw5ZFGNUQ2mSFO4eRuNvyjkAJsfRuZJMXb4U2PcNXALFc-sWCAdHf/exec";

// Global Variables
let currentApiUrl = "";
let currentTestName = "";
let currentTestNo = "1";
let questions = [];
let currentQuestionIndex = 0;
let userAnswers = {}; 
let quizTimer;
let secondsElapsed = 0;

// Level နာမည်များ Mapping
const levelNames = {
    '1': 'Elementary',
    '2': 'Intermediate',
    '3': 'Upper Intermediate',
    '4': 'Advanced',
    '5': 'Professional Master'
};

// --------------------------------------------------
// ၁။ Quiz စတင်ခြင်း (Trigger Functions)
// --------------------------------------------------

// PL-300 ခလုတ်နှိပ်လျှင်
async function startMockTest(sheetName = "1") {
    currentApiUrl = PL300_API_URL;
    currentTestName = "PL-300 Mock Test";
    currentTestNo = sheetName;
    await initializeQuiz();
}

// Excel Quiz ခလုတ်နှိပ်လျှင်
async function startExcelQuiz(sheetName = "1") {
    currentApiUrl = EXCEL_API_URL;
    currentTestName = "Excel Daily Quiz";
    currentTestNo = sheetName;
    await initializeQuiz();
}

// အဓိက Data လှမ်းဆွဲမည့် Function
async function initializeQuiz() {
    if (typeof checkLoginStatus === 'function' && !checkLoginStatus()) {
        alert("စာမေးပွဲဖြေဆိုရန် Login အရင်ဝင်ပေးပါခင်ဗျာ။");
        if (typeof openLoginModal === 'function') openLoginModal();
        return;
    }

    document.getElementById('quizModal').classList.remove('hidden');
    document.getElementById('quizModal').classList.add('flex');
    
    // Loading ပြမည်
    const loadingDiv = document.getElementById('quizLoading');
    loadingDiv.classList.remove('hidden');
    loadingDiv.innerHTML = `
        <div class="flex flex-col items-center justify-center mt-20 opacity-80">
            <div class="w-10 h-10 border-[3px] border-gray-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <p class="text-sm font-semibold text-gray-400 tracking-wide uppercase">မေးခွန်းများ ဆွဲယူနေပါသည်...</p>
        </div>
    `;
    
    document.getElementById('questionContainer').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
    
    const displayLevel = levelNames[currentTestNo] || currentTestNo;
    document.getElementById('quizTitle').innerText = `${currentTestName} (${displayLevel})`;
    
    questions = [];
    currentQuestionIndex = 0;
    userAnswers = {};
    secondsElapsed = 0;
    clearInterval(quizTimer);
    document.getElementById('quizTimer').innerText = "00:00";
    document.getElementById('quizTimer').classList.remove('text-red-600', 'animate-pulse');

    try {
        const response = await fetch(`${currentApiUrl}?action=get_questions&sheetName=${currentTestNo}`);
        const result = await response.json();
        
        // 🔴 Data ရှိ/မရှိ စစ်ဆေးခြင်း
        if (result.status === "success" && result.data && result.data.length > 0) {
            questions = result.data;
            loadingDiv.classList.add('hidden');
            document.getElementById('questionContainer').classList.remove('hidden');
            
            // Timer စတင်ခြင်း
            if (currentTestName === "Excel Daily Quiz") {
                startTimer(); // 30 မိနစ် Limit ပါဝင်သော Timer
            } else {
                startTimerStandard(); // PL-300 အတွက် ပုံမှန် Timer
            }
            
            renderQuestion(); 
        } else {
            loadingDiv.innerHTML = `
                <div class="flex flex-col items-center justify-center mt-20 p-10 bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] text-center">
                    <div class="text-6xl mb-6 animate-pulse">🚧</div>
                    <h3 class="text-2xl font-extrabold text-gray-800 mb-2">We're Preparing for this Test!</h3>
                    <p class="text-gray-500 text-sm">မကြာမီ လာမည်... ဤစာမေးပွဲ မေးခွန်းများကို ပြင်ဆင်နေဆဲဖြစ်ပါသည်။</p>
                </div>
            `;
        }
    } catch (error) {
        loadingDiv.innerHTML = `
            <div class="flex flex-col items-center justify-center mt-20 p-8 bg-red-50 rounded-3xl text-center">
                <p class="font-bold text-red-500">ချိတ်ဆက်မှု ချို့ယွင်းနေပါသည်။ (Internet Connection စစ်ဆေးပါ)</p>
            </div>
        `;
    }
}

// --------------------------------------------------
// ၂။ မေးခွန်း ဖော်ပြခြင်း (Render)
// --------------------------------------------------
function renderQuestion() {
    try {
        const q = questions[currentQuestionIndex];
        
        // Data အလွတ်ဖြစ်နေလျှင် (သို့) မှားယွင်းနေလျှင် Error မတက်အောင် String ဖြင့် သေချာပြောင်းမည်
        const correctAnsStr = String(q['Correct Answer (အဖြေမှန်)'] || q['Correct Answer'] || '').trim().toUpperCase();
        const isMultiSelect = correctAnsStr.includes(',');
        
        document.getElementById('qNumber').innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
        document.getElementById('qId').innerText = q['Question ID'] || `Q-${currentQuestionIndex + 1}`;
        
        // မေးခွန်းစာသား ထုတ်ခြင်း
        let questionText = q['Question Text (မေးခွန်း)'] || 'Question text missing';
        if (isMultiSelect) {
            const requiredCount = correctAnsStr.split(',').filter(s => s.trim() !== '').length;
            questionText += ` <br><span class="inline-block mt-2 bg-blue-50 text-blue-600 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">(အဖြေမှန် ${requiredCount} ခု ရွေးချယ်ပါ)</span>`;
        }
        document.getElementById('qText').innerHTML = questionText; 
        
        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = ''; 

        const options = [
            { key: 'A', text: q['Option A'] },
            { key: 'B', text: q['Option B'] },
            { key: 'C', text: q['Option C'] },
            { key: 'D', text: q['Option D'] }
        ];

        // 💡 လက်ရှိ User ရွေးထားသော အဖြေများကို Array အဖြစ် သေချာစွာ ယူမည်
        const currentUserAns = String(userAnswers[currentQuestionIndex] || '').toUpperCase();
        const selectedArr = currentUserAns ? currentUserAns.split(',').map(s => s.trim()) : [];

        options.forEach(opt => {
            if (!opt.text) return; 
            
            // လက်ရှိ Option ကို ရွေးထားခြင်း ရှိ/မရှိ စစ်ဆေးမည်
            const isSelected = selectedArr.includes(opt.key);
            
            const bgClass = isSelected 
                ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-500 shadow-md' 
                : 'bg-slate-50 border-transparent hover:bg-slate-100 hover:border-gray-200 shadow-sm';
                
            const shapeClass = isMultiSelect ? 'rounded-md' : 'rounded-full';
            const circleClass = isSelected 
                ? `bg-blue-600 text-white shadow-sm ${shapeClass}` 
                : `bg-white text-gray-500 shadow-sm border border-gray-200 ${shapeClass}`;

            optionsContainer.innerHTML += `
                <div onclick="selectOption('${opt.key}')" class="cursor-pointer border ${bgClass} rounded-2xl p-4 transition-all duration-200 flex items-center group mb-3">
                    <div class="w-9 h-9 flex-shrink-0 flex items-center justify-center font-bold text-sm mr-4 transition-colors ${circleClass}">${opt.key}</div>
                    <div class="text-gray-800 font-medium text-[15px] leading-relaxed">${opt.text}</div>
                </div>
            `;
        });
    } catch (error) {
        console.error("Error in renderQuestion:", error);
    } finally {
        if (typeof updateNavigationButtons === 'function') {
            updateNavigationButtons();
        }
    }
}

// --------------------------------------------------
// ၃။ အဖြေရွေးချယ်ခြင်း နှင့် ခလုတ်များ ထိန်းချုပ်ခြင်း
// --------------------------------------------------
function selectOption(optionKey) {
    const q = questions[currentQuestionIndex];
    const correctAnsStr = String(q['Correct Answer (အဖြေမှန်)'] || q['Correct Answer'] || '').trim().toUpperCase();
    const isMultiSelect = correctAnsStr.includes(',');

    if (isMultiSelect) {
        // Multi-Select (၂ ခုရွေးရမည်ဆိုပါက Toggle လုပ်မည်)
        const currentUserAns = String(userAnswers[currentQuestionIndex] || '').toUpperCase();
        let currentAnswers = currentUserAns ? currentUserAns.split(',').map(s => s.trim()) : [];
        
        if (currentAnswers.includes(optionKey)) {
            currentAnswers = currentAnswers.filter(k => k !== optionKey); // ရွေးပြီးသားကို ထပ်နှိပ်ပါက ဖျက်မည်
        } else {
            currentAnswers.push(optionKey); // မရွေးရသေးပါက ထည့်မည်
            currentAnswers.sort(); // A, B စသဖြင့် အစဉ်လိုက်ဖြစ်အောင် စီမည်
        }
        
        userAnswers[currentQuestionIndex] = currentAnswers.join(', ');
    } else {
        // Single Select (၁ ခုတည်းဆိုပါက)
        userAnswers[currentQuestionIndex] = optionKey;
    }
    
    renderQuestion(); 
}

function updateNavigationButtons() {
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const btnSubmit = document.getElementById('btnSubmitQuiz');
    
    if (btnPrev) btnPrev.style.display = currentQuestionIndex > 0 ? 'block' : 'none';
    
    if (currentQuestionIndex === questions.length - 1) {
        if (btnNext) btnNext.style.display = 'none';
        if (btnSubmit) btnSubmit.style.display = 'block';
    } else {
        if (btnNext) btnNext.style.display = 'block';
        if (btnSubmit) btnSubmit.style.display = 'none';
    }
    
    // ခလုတ်များ ပါဝင်သော အကွက်ကြီးကို သေချာပေါက် ပြန်ဖော်ပေးမည်
    const actionButtons = btnPrev?.parentElement?.parentElement;
    if (actionButtons) actionButtons.classList.remove('hidden');
}

function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    }
}

function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
}

// --------------------------------------------------
// ၄။ အဖြေလွှာ တင်ခြင်း နှင့် အမှတ်တွက်ခြင်း (Submit)
// --------------------------------------------------
async function submitQuiz() {
    const answeredCount = Object.keys(userAnswers).filter(k => userAnswers[k] && userAnswers[k].trim() !== '').length;
    if (answeredCount < questions.length) {
        const confirmSubmit = confirm(`မေးခွန်း ${questions.length} ခုတွင် ${answeredCount} ခုသာ ဖြေဆိုရပါသေးသည်။ တကယ် Submit လုပ်မှာ သေချာပါသလား?`);
        if (!confirmSubmit) return;
    }

    clearInterval(quizTimer); 
    document.getElementById('questionContainer').classList.add('hidden');
    
    const actionButtons = document.getElementById('btnPrev')?.parentElement?.parentElement;
    if(actionButtons) actionButtons.classList.add('hidden');
    
    const resultsDiv = document.getElementById('quizResults');
    resultsDiv.classList.remove('hidden');
    
    resultsDiv.innerHTML = `
        <div class="flex flex-col items-center justify-center mt-10">
            <div class="w-10 h-10 border-[3px] border-gray-100 border-t-green-500 rounded-full animate-spin mb-4"></div>
            <div class="text-sm font-bold text-gray-500 uppercase tracking-widest">အမှတ်တွက်ချက်နေပါသည်...</div>
        </div>
    `;

    let score = 0;
    let maxPossibleScore = 0; 
    
    questions.forEach((q, index) => {
        const correctAnsStr = String(q['Correct Answer (အဖြေမှန်)'] || q['Correct Answer'] || '').trim().toUpperCase();
        const userAnsStr = String(userAnswers[index] || '').trim().toUpperCase();
        const questionPoints = Number(q['Points'] || 1);
        
        maxPossibleScore += questionPoints;
        
        const correctArr = correctAnsStr.split(',').map(s => s.trim()).filter(s => s);
        const userArr = userAnsStr.split(',').map(s => s.trim()).filter(s => s);
        
        if (correctArr.length === 1) {
            // 💡 အဖြေ (၁) ခုတည်း ရွေးရမည့် မေးခွန်းများ (Single Choice)
            if (userArr[0] === correctArr[0] || q[`Option ${userArr[0]}`] === q['Correct Answer (အဖြေမှန်)']) {
                score += questionPoints;
            }
        } else if (correctArr.length > 1) {
            // 💡 Multi-Select: Partial Scoring စနစ် (PL-300 Standard)
            let correctMatches = 0;
            let wrongMatches = 0;
            
            userArr.forEach(ans => {
                if (correctArr.includes(ans)) {
                    correctMatches++; 
                } else {
                    wrongMatches++;   
                }
            });
            
            let pointPerOption = questionPoints / correctArr.length;
            let earned = (correctMatches - wrongMatches) * pointPerOption;
            
            if (earned > 0) {
                score += earned;
            }
        }
    });

    const percentage = maxPossibleScore > 0 ? Math.round((score / maxPossibleScore) * 100) : 0;
    const status = percentage >= 70 ? 'Pass' : 'Fail';

    try {
        const isPl300 = String(currentTestName || '').includes('PL-300');
        const overallKey = isPl300 ? 'tis_best_pl300_mock' : 'tis_best_excel_quiz';
        const perTestKey = `${overallKey}_${currentTestNo}`;
        const prevOverall = parseInt(localStorage.getItem(overallKey) || '0', 10) || 0;
        const prevPerTest = parseInt(localStorage.getItem(perTestKey) || '0', 10) || 0;
        if (percentage > prevOverall) localStorage.setItem(overallKey, String(percentage));
        if (percentage > prevPerTest) localStorage.setItem(perTestKey, String(percentage));
    } catch (_) {}
    
    let takenM = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
    let takenS = (secondsElapsed % 60).toString().padStart(2, '0');
    const timeTaken = `${takenM}:${takenS}`;

    try {
        const userEmail = localStorage.getItem('tis_user_email') || 'Unknown';
        const userName = localStorage.getItem('tis_user_name') || 'Student';
        
        // ၁။ Questions Sheet API သို့ ပို့ခြင်း
        if (currentApiUrl) {
            await fetch(currentApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'submit_report',
                    email: userEmail,
                    name: userName,
                    testNo: currentTestNo, 
                    attemptCount: 1, 
                    score: score,
                    totalQuestions: questions.length,
                    percentage: `${percentage}%`,
                    status: status,
                    timeTaken: timeTaken
                })
            });
        }

        // ၂။ TIS_Users_DB (Exam_Records Tab) သို့ တိုက်ရိုက် သိမ်းဆည်းခြင်း
        const USERS_DB_API = "https://script.google.com/macros/s/AKfycbwKjSsZdC1B1_ciKrxO48btuP9HF5-XiPWOKaaS2MAWIaeVVgyNIdsHloMtc8DCiatd8A/exec";
        await fetch(USERS_DB_API, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                action: 'submit_exam_record',
                email: userEmail,
                name: userName,
                examTitle: currentTestName || 'Mock Test',
                examNo: currentTestNo,
                score: score,
                totalQuestions: questions.length,
                percentage: `${percentage}%`,
                status: status,
                timeTaken: timeTaken,
                certificateId: typeof certId !== 'undefined' ? certId : 'N/A'
            })
        });
    } catch (e) {
        console.error("Report Save Error", e);
    }

    // Results UI
    resultsDiv.innerHTML = `
        <div class="bg-white p-8 md:p-10 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50 max-w-lg mx-auto animate-fade-in mt-4">
            <h2 class="text-3xl font-extrabold mb-2 ${status === 'Pass' ? 'text-green-600' : 'text-red-500'}">
                ${status === 'Pass' ? '🎉 Congratulations!' : '💪 Keep Practicing!'}
            </h2>
            <p class="text-gray-500 mb-8 text-sm font-medium">You have completed the <strong>${currentTestName} (${levelNames[currentTestNo] || 'Part ' + currentTestNo})</strong>.</p>
            
            <div class="grid grid-cols-2 gap-3 mb-8 text-left">
                <div class="bg-slate-50 p-5 rounded-2xl border border-gray-100">
                    <div class="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Your Score</div>
                    <div id="finalScore" class="text-2xl font-extrabold text-gray-800">${score} <span class="text-lg text-gray-400">/ ${maxPossibleScore}</span></div>
                </div>
                <div class="bg-slate-50 p-5 rounded-2xl border border-gray-100">
                    <div class="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Percentage</div>
                    <div class="text-2xl font-extrabold text-gray-800">${percentage}%</div>
                </div>
                <div class="bg-slate-50 p-5 rounded-2xl border border-gray-100 col-span-2 flex justify-between items-center">
                    <div class="text-xs text-gray-400 font-bold uppercase tracking-wider">Time Taken</div>
                    <div class="text-xl font-extrabold text-gray-800">${timeTaken}</div>
                </div>
            </div>
            
            <div class="space-y-3">
                ${currentTestName === "Excel Daily Quiz" && status === 'Pass' ? `
                    <button id="btn-cert" onclick="downloadCertificate()" class="w-full bg-blue-900 text-white font-bold py-3.5 px-4 rounded-xl hover:bg-blue-800 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2">
                        📥 Download Certificate
                    </button>
                ` : ``}
                <button onclick="closeQuiz()" class="w-full bg-slate-100 text-slate-700 font-bold py-3.5 px-4 rounded-xl hover:bg-slate-200 transition-all duration-200">
                    စာမေးပွဲမှ ထွက်မည်
                </button>
            </div>
        </div>
    `;
}

// --------------------------------------------------
// ၅။ Timer Functions များ
// --------------------------------------------------
function startTimerStandard() {
    secondsElapsed = 0;
    quizTimer = setInterval(() => {
        secondsElapsed++;
        let m = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
        let s = (secondsElapsed % 60).toString().padStart(2, '0');
        document.getElementById('quizTimer').innerText = `${m}:${s}`;
    }, 1000);
}

function startTimer() {
    let timeLeft = 30 * 60; 
    secondsElapsed = 0; 
    
    quizTimer = setInterval(() => {
        timeLeft--;
        secondsElapsed++; 
        
        let m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
        let s = (timeLeft % 60).toString().padStart(2, '0');
        
        let timerDisplay = document.getElementById('quizTimer');
        timerDisplay.innerText = `${m}:${s}`;

        if (timeLeft <= 300) {
            timerDisplay.classList.add('text-red-600', 'animate-pulse');
        }

        if (timeLeft <= 0) {
            clearInterval(quizTimer);
            alert("အချိန်စေ့သွားပါပြီ။ အဖြေလွှာကို အလိုအလျောက် ပို့ပေးပါမည်။");
            submitQuiz(); 
        }
    }, 1000);
}

// --------------------------------------------------
// ၆။ Modal ပိတ်ရန် Function
// --------------------------------------------------
function closeQuiz() {
    clearInterval(quizTimer);
    
    const actionButtons = document.getElementById('btnPrev')?.parentElement?.parentElement;
    if(actionButtons) actionButtons.classList.remove('hidden');

    document.getElementById('quizModal').classList.add('hidden');
    document.getElementById('quizModal').classList.remove('flex');
    
    document.getElementById('questionContainer').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
}

// --------------------------------------------------
// ၇။ Certificate Download လုပ်ရန် Function
// --------------------------------------------------
function downloadCertificate() {
    const certBtn = document.getElementById('btn-cert');
    if(certBtn) {
        certBtn.disabled = true;
        certBtn.innerHTML = `Downloading... ⏳`;
        certBtn.classList.add('opacity-80', 'cursor-not-allowed');
    }

    const userName = localStorage.getItem('tis_user_name') || 'Student';
    const displayLevel = levelNames[currentTestNo] || currentTestNo;
    const testName = currentTestName; 

    const percentageElements = document.querySelectorAll('#quizResults .text-2xl');
    let finalPercentage = "100%";
    if(percentageElements.length >= 2) {
        finalPercentage = percentageElements[1].innerText;
    }

    const dateStr = new Date().toISOString().slice(2,10).replace(/-/g, '');
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const certId = `TIS-EX-${dateStr}-${randomNum}`;

    const certNode = document.getElementById('certificate');
    if (!certNode) {
        alert("Certificate template ကို ရှာမတွေ့ပါ။ index.html ထဲတွင် ထည့်သွင်းထားရန် လိုအပ်ပါသည်။");
        if(certBtn) { certBtn.disabled = false; certBtn.innerHTML = `📥 Download Certificate`; certBtn.classList.remove('opacity-80', 'cursor-not-allowed'); }
        return;
    }

    document.getElementById('cert-student-name').innerText = userName;
    document.getElementById('cert-level-name').innerText = `${testName} (${displayLevel})`;
    document.getElementById('cert-score').innerText = finalPercentage;
    const certDateEl = document.getElementById('cert-date');
    if (certDateEl) {
        const formattedDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        certDateEl.innerText = `Issued: ${formattedDate}`;
    }
    document.getElementById('cert-id').innerText = `ID: ${certId}`;

    html2canvas(certNode, { scale: 2, useCORS: true }).then(canvas => {
        const image = canvas.toDataURL("image/png");
        const link = document.createElement('a');
        link.download = `${userName}_TIS_Certificate.png`;
        link.href = image;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        if(certBtn) {
            certBtn.disabled = false;
            certBtn.innerHTML = `✅ Downloaded Successfully`;
            certBtn.classList.remove('opacity-80', 'cursor-not-allowed', 'bg-blue-900');
            certBtn.classList.add('bg-green-600');
        }
        
    }).catch(error => {
        console.error("Certificate Generation Error:", error);
        alert("Certificate ထုတ်ပေးရာတွင် အခက်အခဲရှိနေပါသည်။");
        if(certBtn) { certBtn.disabled = false; certBtn.innerHTML = `📥 Try Again`; certBtn.classList.remove('opacity-80', 'cursor-not-allowed'); }
    });
}

// --------------------------------------------------
// ၈။ Home သို့ ပြန်သွားရန် Function 
// --------------------------------------------------
function goHome() {
    closeQuiz();
}