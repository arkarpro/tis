# The Insights Solution (TIS) — Production Repository Guide

Live Website: https://arkarpro.github.io/tis/

## 1. Repository Structure (`tis/`)
- `index.html` — Main Academy Portal (Courses, Free Resources, Videos, Community, Study Guides)
- `enroll.html` — Course Enrollment Popup Modal (`TIS_Users_DB > Enroll_Courses` & `Enrollments`)
- `workshop_agenda.html` — Live Workshop Agenda Priority Voting App
- `js/` — Core frontend modules (`main.js`, `api.js`, `auth.js`, `quiz.js`, `exam_engine.js`, `study_guides.js`, `engagement.js`)
- `slides/` — Interactive SQL Course (`sql_course.html`), Study Guides (`study_guide.html`), Workshop Player (`workshop.html`), Reference Labs (`excel_formulas.html`, `dax_functions.html`, `sql_commands.html`), and Certification Exams (`exam_*.html`)
- `data/` — Static JSON fallback datasets (`C_PBI.json`, `C_DAE.json`, `C_EFBM.json`, `C_SQL.json`, `F_Hacks.json`, `Reviews.json`, `Projects.json`, `QNA.json`)
- `Media_Files/` — Optimized WebP images (`branding/logo1.webp`, `courses/`, `ads/`, `projects/`, `hacks/`, `articles/`, `reviews/`, `quizzes/`)

## 2. Reference Lab Canonical URLs
- Excel Formulas: `slides/excel_formulas.html` (`slides/excel_lab.html` redirects here)
- DAX Functions (382): `slides/dax_functions.html` (`slides/dax_lab.html` redirects here)
- SQL Commands: `slides/sql_commands.html` (`slides/sql_lab.html` redirects here)

## 3. Maintenance Hygiene Rules
- Do **not** store Google Apps Script `.txt`/`.gs` backups or OAuth secrets inside this public GitHub repository; keep all Apps Script backups privately in Google Drive (`📝 Scripts & Documentation`).
- Standard branding logo path: `Media_Files/branding/logo1.webp`.
