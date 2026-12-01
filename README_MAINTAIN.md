# The Insights Solution (TIS V2) — Setup & Maintenance Guide

## 1. GitHub `tisv2` Repo ထဲသို့ ထည့်သွင်းပုံ
1. ဆရာ့စက်ထဲတွင် `tisv2` ဖိုဒါတစ်ခု ဆောက်ပါ။
2. ဤ Zip ဖိုင် (`tisv2_package.zip`) ထဲမှ ဖိုင်များ (`index.html`, `js/`, `data/`, `README_MAINTAIN.md`) ကို `tisv2/` ထဲသို့ ဖြည်ထည့်ပါ။
3. မူလ `tis/` ဖိုဒါထဲရှိ **`Media_Files/`** ဖိုဒါတစ်ခုလုံးကို `tisv2/Media_Files/` အဖြစ် Copy ကူးထည့်ပါ။ (အသစ်ထည့်ထားသော `PBI_4.1.png`, `PBI_5.4.png` တို့ ပါဝင်ကြောင်း သေချာစစ်ဆေးပါ)
4. GitHub Desktop မှတစ်ဆင့် `tisv2` Repository အသစ်ဖြင့် Commit & Push လုပ်ပြီး **Settings -> Pages** တွင် Deploy လုပ်ပါ။

## 2. စာသားများကို Notepad / VS Code / GitHub မှ အလွယ်တကူ ပြင်ဆင်နည်း
Google Sheets Apps Script ကို ခေါ်စရာမလိုတော့ဘဲ `tisv2/data/` ထဲရှိ JSON ဖိုင်များကို တိုက်ရိုက်ပြင်ဆင်နိုင်ပါသည်-
- `data/C_PBI.json` — Power BI Basic to Master (22 Modules)
- `data/C_DAE.json` — Data Analysis Full Package in Excel (11 Modules)
- `data/C_EFBM.json` — Excel For Business Management (6 Modules)
- `data/C_SQL.json` — SQL Course
- `data/F_Hacks.json` — Excel 100+ Hacks & Formulas
- `data/Reviews.json` — Student Reviews (63 Reviews)
- `data/Projects.json` — Featured Data Projects
- `data/QNA.json` — Frequently Asked Questions

## 3. Login နှင့် Mock Tests (Google Sheets Backend)
- User Login / Google Sign-In / `Exam_Records` (`js/auth.js`) နှင့် PL-300 / Excel Mock Tests (`js/quiz.js`) တို့သည် မူလ Google Apps Script URL များအတိုင်း အလိုအလျောက် ဆက်လက်အလုပ်လုပ်ပါမည်။
