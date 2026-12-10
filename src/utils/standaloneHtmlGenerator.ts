/**
 * Generates a fully self-contained, zero-dependency offline HTML file
 * (`diagnostic_5kl_externat.html`) with the teacher's custom PIN embedded.
 */
export function generateStandaloneHtml(teacherPin: string): string {
  const safePin = teacherPin.replace(/[^a-zA-Z0-9_-]/g, '') || '2026';

  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Семестрова діагностична робота (5 клас, екстернат) — Історія та громадянська освіта</title>
  <style>
    :root {
      --bg: #f8fafc;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
      --primary: #1d4ed8;
      --primary-hover: #1e40af;
      --primary-soft: #eff6ff;
      --green: #059669;
      --green-soft: #ecfdf5;
      --amber: #b45309;
      --amber-soft: #fffbeb;
      --red: #dc2626;
      --red-soft: #fef2f2;
      --radius: 12px;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
    }

    .container {
      max-width: 920px;
      margin: 0 auto;
      padding: 20px 16px 60px;
    }

    header.app-header {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px 24px;
      margin-bottom: 18px;
    }

    .header-top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 14px;
      margin-bottom: 14px;
    }

    .brand h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.32rem;
      margin: 0 0 4px;
      color: var(--text);
    }

    .brand p {
      margin: 0;
      font-size: 0.88rem;
      color: var(--muted);
    }

    .mode-switcher {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    button, .btn {
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      padding: 9px 15px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--text);
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
    }

    button:hover { border-color: var(--primary); }

    .btn-primary {
      background: var(--primary);
      border-color: var(--primary);
      color: #fff;
    }
    .btn-primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); }

    .btn-success {
      background: var(--green);
      border-color: var(--green);
      color: #fff;
    }
    .btn-success:hover { background: #047857; }

    .btn-outline-danger {
      color: var(--red);
      border-color: #fecaca;
    }
    .btn-outline-danger:hover { background: var(--red-soft); border-color: var(--red); }

    .btn-active {
      background: var(--primary-soft);
      border-color: var(--primary);
      color: var(--primary);
    }

    .status-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      align-items: center;
      justify-content: space-between;
      font-size: 0.88rem;
      color: var(--muted);
    }

    .status-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }

    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }

    .progress-wrap {
      width: 100%;
      height: 6px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
      margin-top: 12px;
    }

    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--primary);
      transition: width 0.25s ease;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px 24px;
      margin-bottom: 16px;
    }

    .block-banner {
      border-bottom: 2px solid #cbd5e1;
      padding: 8px 0 10px;
      margin: 26px 0 14px;
    }

    .block-kicker {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 2px;
    }
    .block-banner.gr2 .block-kicker { color: #0f766e; }
    .block-banner.gr3 .block-kicker { color: #b45309; }

    .block-banner h2 {
      font-family: Georgia, "Times New Roman", serif;
      margin: 0 0 2px;
      font-size: 1.18rem;
    }
    .block-banner p {
      margin: 0;
      font-size: 0.85rem;
      color: var(--muted);
    }

    .task-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      margin-bottom: 12px;
    }

    .task-title {
      font-weight: 700;
      font-size: 1rem;
    }

    .task-pts {
      white-space: nowrap;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--muted);
    }

    .subq {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f1f5f9;
    }
    .subq:first-of-type { margin-top: 4px; padding-top: 0; border-top: none; }

    .option-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 8px;
    }

    label.opt {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
      background: #fff;
    }
    label.opt:hover { border-color: var(--primary); background: #f8fafc; }
    label.opt input { margin-top: 3px; flex-shrink: 0; }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
    }

    .field label {
      display: block;
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--muted);
      margin-bottom: 4px;
    }

    input[type="text"], input[type="number"], input[type="date"], input[type="password"], select, textarea {
      width: 100%;
      padding: 9px 11px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-family: inherit;
      font-size: 0.94rem;
      color: var(--text);
      background: #fff;
    }

    textarea { min-height: 110px; resize: vertical; }

    .sort-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 10px;
    }

    .sort-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #f8fafc;
    }

    .sort-num {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      background: var(--primary);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.85rem;
      flex-shrink: 0;
    }

    .sort-text { flex: 1; font-size: 0.93rem; }

    .sort-btns { display: flex; gap: 6px; flex-shrink: 0; }
    .sort-btns button { min-width: 38px; min-height: 38px; padding: 5px 10px; font-size: 0.85rem; }

    .match-row {
      display: grid;
      grid-template-columns: 1.2fr 1.4fr;
      gap: 10px;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #f1f5f9;
    }
    .match-row:last-child { border-bottom: none; }
    @media (max-width: 640px) {
      .match-row { grid-template-columns: 1fr; }
    }

    .quote-box {
      background: #f8fafc;
      border: 1px solid var(--border);
      padding: 12px 14px;
      border-radius: 8px;
      font-style: italic;
      margin: 10px 0 12px;
    }

    .meta-counter {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      color: var(--muted);
      margin-top: 5px;
    }

    .hidden { display: none !important; }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      margin: 14px 0;
    }

    .kpi-box {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      text-align: center;
      background: #f8fafc;
    }
    .kpi-box .val { font-size: 1.5rem; font-weight: 800; color: var(--primary); }
    .kpi-box .lbl { font-size: 0.8rem; color: var(--muted); margin-top: 3px; }

    .rubric-box {
      margin-top: 12px;
      padding: 14px;
      border-radius: 8px;
      background: var(--amber-soft);
      border: 1px solid #fde68a;
    }
    .rubric-box h4 { margin: 0 0 8px; font-size: 0.92rem; color: #92400e; }

    .rubric-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 6px;
      font-size: 0.9rem;
    }

    .answer-preview {
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      margin: 8px 0;
      white-space: pre-wrap;
      font-size: 0.92rem;
    }

    .review-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
      margin-top: 10px;
    }
    .review-table th, .review-table td {
      border: 1px solid var(--border);
      padding: 8px 10px;
      text-align: left;
    }
    .review-table th { background: #f8fafc; }

    .badge-ok { color: var(--green); font-weight: 700; }
    .badge-err { color: var(--red); font-weight: 700; }
    .badge-part { color: var(--amber); font-weight: 700; }

    .protocol-sign {
      display: none;
      margin-top: 24px;
      padding-top: 14px;
      border-top: 2px solid #0f172a;
    }

    @media print {
      body { background: #fff; }
      .no-print { display: none !important; }
      .container { max-width: 100%; padding: 0; }
      .card, header.app-header { border-color: #cbd5e1; break-inside: avoid; }
      .protocol-sign { display: block; }
    }
  </style>
</head>
<body>
<div class="container">

  <header class="app-header">
    <div class="header-top">
      <div class="brand">
        <h1>Семестрова діагностична робота (5 клас, екстернат)</h1>
        <p>Вступ до історії України та громадянської освіти • Розділи І–ІІ (І. Щупак та ін., 2022) • 2026/2027 н.р.</p>
      </div>
      <div class="mode-switcher no-print">
        <button id="btnModeStudent" class="btn-active" onclick="switchMode('student')">Режим екстерна</button>
        <button id="btnModeTeacher" onclick="openTeacherAuth()">Режим комісії / вчителя</button>
      </div>
    </div>

    <div class="status-bar no-print" id="studentStatusBar">
      <div class="status-meta">
        <span id="autosaveBadge" style="color:var(--green); font-weight:600;">Автозбереження активне</span>
        <span>·</span>
        <span id="timerBadge" class="mono">Таймер: 45:00</span>
      </div>
      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <label style="font-size:0.85rem; display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
          <input type="checkbox" id="oopNoTimer" onchange="toggleTimerMode()" /> Без таймера (ООП)
        </label>
        <button class="btn-outline-danger" style="padding:5px 10px; font-size:0.82rem;" onclick="resetAll()">Очистити бланк</button>
      </div>
    </div>

    <div class="progress-wrap no-print" id="progressWrap">
      <div class="progress-fill" id="progressFill"></div>
    </div>
  </header>

  <main id="studentView">
    <section class="card">
      <div class="task-head">
        <div class="task-title">Картка ідентифікації екстерна</div>
        <span class="task-pts mono">Максимум: 36 сирих балів → 12-бальна шкала</span>
      </div>
      <div class="grid-2">
        <div class="field">
          <label for="stName">Прізвище, ім’я, по батькові учня / учениці *</label>
          <input type="text" id="stName" placeholder="Наприклад: Коваленко Софія Олександрівна" oninput="saveState()" />
        </div>
        <div class="field">
          <label for="stSchool">Заклад освіти / Клас</label>
          <input type="text" id="stSchool" value="5 клас (екстернатна форма навчання)" oninput="saveState()" />
        </div>
        <div class="field">
          <label for="stDate">Дата виконання</label>
          <input type="date" id="stDate" oninput="saveState()" />
        </div>
        <div class="field">
          <label for="stNote">Примітка (за потреби: ІНП / за кордоном / ООП)</label>
          <input type="text" id="stNote" placeholder="Необов’язково" oninput="saveState()" />
        </div>
      </div>
      <p style="font-size:0.87rem; color:var(--muted); margin:12px 0 0;">
        <strong>Інструкція:</strong> Виконай усі 12 завдань. Опорний рік для задач — <strong>2026 р.</strong> Між 1 р. до н.е. та 1 р. н.е. немає нульового року. Після завершення натисни <em>«Завершити й показати попередній результат»</em>, завантаж JSON-файл і надішли його вчителю або голові атестаційної комісії.
      </p>
    </section>

    <div class="block-banner">
      <div class="block-kicker">Блок А · ГР1</div>
      <h2>Орієнтуюся в історичному часі та просторі</h2>
      <p>Розділ ІІ «Історичний час і простір» • 4 завдання • 12 балів (автоматична перевірка)</p>
    </div>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 1. Обери одну правильну відповідь у кожному підпитанні</div>
        <span class="task-pts mono">2 бали</span>
      </div>
      <div class="subq">
        <div><strong>1а (1 б.).</strong> Який календар, запроваджений Папою Римським Григорієм XIII у 1582 році, є основою сучасного міжнародного літочислення?</div>
        <div class="option-list">
          <label class="opt"><input type="radio" name="q1a" value="A" onchange="saveState()" /> А) Юліанський календар</label>
          <label class="opt"><input type="radio" name="q1a" value="B" onchange="saveState()" /> Б) Григоріанський календар</label>
          <label class="opt"><input type="radio" name="q1a" value="C" onchange="saveState()" /> В) Давньоєгипетський календар</label>
          <label class="opt"><input type="radio" name="q1a" value="D" onchange="saveState()" /> Г) Мусульманський календар</label>
        </div>
      </div>
      <div class="subq">
        <div><strong>1б (1 б.).</strong> Яка з наведених історичних дат є найдавнішою (відбулася раніше за інші)?</div>
        <div class="option-list">
          <label class="opt"><input type="radio" name="q1b" value="A" onchange="saveState()" /> А) 753 р. до н.е.</label>
          <label class="opt"><input type="radio" name="q1b" value="B" onchange="saveState()" /> Б) 484 р. до н.е.</label>
          <label class="opt"><input type="radio" name="q1b" value="C" onchange="saveState()" /> В) 150 р. н.е.</label>
          <label class="opt"><input type="radio" name="q1b" value="D" onchange="saveState()" /> Г) 476 р. н.е.</label>
        </div>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 2. Розташуй події у хронологічній послідовності — від найдавнішої (1) до найновішої (4)</div>
        <span class="task-pts mono">3 бали</span>
      </div>
      <p style="font-size:0.86rem; color:var(--muted); margin:0 0 8px;">Використовуй кнопки <strong>▲</strong> та <strong>▼</strong> праворуч, щоб переставити картки у правильному порядку.</p>
      <div class="sort-list" id="q2List"></div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 3. Визначення століть та хронологічна задача через межу ер</div>
        <span class="task-pts mono">4 бали</span>
      </div>
      <div class="subq grid-2">
        <div class="field">
          <label for="q3_1">3.1 (1 б.). 1700 рік — це яке століття та яка його половина?</label>
          <select id="q3_1" onchange="saveState()">
            <option value="">— Обери відповідь —</option>
            <option value="XVII_1">XVII ст., перша половина</option>
            <option value="XVII_2">XVII ст., друга половина</option>
            <option value="XVIII_1">XVIII ст., перша половина</option>
            <option value="XVI_2">XVI ст., друга половина</option>
          </select>
        </div>
        <div class="field">
          <label for="q3_2">3.2 (1 б.). 1582 рік — це яке століття та яка його половина?</label>
          <select id="q3_2" onchange="saveState()">
            <option value="">— Обери відповідь —</option>
            <option value="XV_2">XV ст., друга половина</option>
            <option value="XVI_1">XVI ст., перша половина</option>
            <option value="XVI_2">XVI ст., друга половина</option>
            <option value="XVII_1">XVII ст., перша половина</option>
          </select>
        </div>
      </div>
      <div class="subq">
        <div><strong>3.3 (2 б.). Задача:</strong> Традиційною датою заснування Рима вважають <strong>753 р. до н.е.</strong> Скільки повних років минуло від цієї події до <strong>2026 р. н.е.</strong>?</div>
        <div class="grid-2" style="margin-top:10px;">
          <div class="field">
            <label for="q3_formula">Обери правильний вираз (формулу) для обчислення (1 б.)</label>
            <select id="q3_formula" onchange="saveState()">
              <option value="">— Обери формулу —</option>
              <option value="sub">2026 − 753</option>
              <option value="add">753 + 2026</option>
              <option value="add_minus_1">753 + 2026 − 1 (урахування відсутності 0-го року)</option>
              <option value="add_plus_1">753 + 2026 + 1</option>
            </select>
          </div>
          <div class="field">
            <label for="q3_num">Введи точну відповідь числом (кількість років, 1 б.)</label>
            <input type="number" id="q3_num" placeholder="Наприклад: 2500" oninput="saveState()" />
          </div>
        </div>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 4. Установи відповідність між картографічною пам’яткою чи поняттям та характеристикою</div>
        <span class="task-pts mono">3 бали</span>
      </div>
      <div class="match-row">
        <div><strong>1.</strong> Найдавніша карта на теренах України (Межиріцька стоянка)</div>
        <select id="q4_1" onchange="saveState()"></select>
      </div>
      <div class="match-row">
        <div><strong>2.</strong> «Генеральна карта України» Г. де Боплана</div>
        <select id="q4_2" onchange="saveState()"></select>
      </div>
      <div class="match-row">
        <div><strong>3.</strong> Легенда історичної карти</div>
        <select id="q4_3" onchange="saveState()"></select>
      </div>
    </article>

    <div class="block-banner gr2">
      <div class="block-kicker">Блок Б · ГР2</div>
      <h2>Працюю з історичною інформацією та джерелами</h2>
      <p>Розділ І «Науки, що вивчають минуле» • 4 завдання • 12 балів (8 б. автоперевірка + 4 б. комісія)</p>
    </div>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 5. Обери одну правильну відповідь у кожному підпитанні</div>
        <span class="task-pts mono">2 бали</span>
      </div>
      <div class="subq">
        <div><strong>5а (1 б.).</strong> Як археологи називають шари землі, що містять суміш ґрунту з рештками матеріальної культури давніх людей?</div>
        <div class="option-list">
          <label class="opt"><input type="radio" name="q5a" value="A" onchange="saveState()" /> А) Археологічна культура</label>
          <label class="opt"><input type="radio" name="q5a" value="B" onchange="saveState()" /> Б) Культурний шар</label>
          <label class="opt"><input type="radio" name="q5a" value="C" onchange="saveState()" /> В) Писемний архів</label>
          <label class="opt"><input type="radio" name="q5a" value="D" onchange="saveState()" /> Г) Хронологічна таблиця</label>
        </div>
      </div>
      <div class="subq">
        <div><strong>5б (1 б.).</strong> Хто з українських археологів наприкінці ХІХ ст. відкрив поселення трипільської культури біля с. Трипілля на Київщині?</div>
        <div class="option-list">
          <label class="opt"><input type="radio" name="q5b" value="A" onchange="saveState()" /> А) Вікентій Хвойка</label>
          <label class="opt"><input type="radio" name="q5b" value="B" onchange="saveState()" /> Б) Клавдій Птолемей</label>
          <label class="opt"><input type="radio" name="q5b" value="C" onchange="saveState()" /> В) Абрагам Ортелій</label>
          <label class="opt"><input type="radio" name="q5b" value="D" onchange="saveState()" /> Г) Йоганн-Баптист Гоманн</label>
        </div>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 6. Установи відповідність між допоміжною історичною дисципліною та предметом її вивчення</div>
        <span class="task-pts mono">3 бали</span>
      </div>
      <div class="match-row">
        <div><strong>1.</strong> Нумізматика</div>
        <select id="q6_1" onchange="saveState()"></select>
      </div>
      <div class="match-row">
        <div><strong>2.</strong> Геральдика</div>
        <select id="q6_2" onchange="saveState()"></select>
      </div>
      <div class="match-row">
        <div><strong>3.</strong> Сфрагістика</div>
        <select id="q6_3" onchange="saveState()"></select>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 7. Визнач вид історичного джерела для кожного прикладу</div>
        <span class="task-pts mono">3 бали</span>
      </div>
      <div class="match-row">
        <div><strong>1.</strong> Розписна глиняна посудина трипільської культури</div>
        <select id="q7_1" onchange="saveState()"></select>
      </div>
      <div class="match-row">
        <div><strong>2.</strong> Українська народна дума «В Цареграді на риночку»</div>
        <select id="q7_2" onchange="saveState()"></select>
      </div>
      <div class="match-row">
        <div><strong>3.</strong> Світлина чернігівських вишивальниць 1914 року</div>
        <select id="q7_3" onchange="saveState()"></select>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 8. Критичний аналіз медіаповідомлення (перевіряє комісія)</div>
        <span class="task-pts mono">4 бали</span>
      </div>
      <div class="quote-box">
        «Сенсація! Щойно в Карпатах знайшли давню дерев’яну табличку, яка на 100% доводить, що трипільці у 3500 р. до н.е. мали власну абетку та друкували паперові книжки. Науковці нібито приховують це відкриття, а сам оригінал таблички вже безслідно зник».
      </div>
      <p style="font-size:0.9rem; margin:0 0 8px;">
        Дай розгорнуту відповідь на три пункти: <strong>(1)</strong> Це факт чи фейк? Поясни, що таке «фейк». <strong>(2)</strong> Наведи дві конкретні ознаки сумнівності тексту. <strong>(3)</strong> Запропонуй один надійний спосіб перевірки такої новини.
      </p>
      <textarea id="q8" placeholder="Запиши свою відповідь тут (повними реченнями)..." oninput="updateCounter('q8'); saveState();"></textarea>
      <div class="meta-counter mono">
        <span id="q8_cnt">Слів: 0 • Речень: 0</span>
        <span>Рекомендовано: 3–5 речень</span>
      </div>
    </article>

    <div class="block-banner gr3">
      <div class="block-kicker">Блок В · ГР3</div>
      <h2>Виявляю громадянську позицію та культуру дослідження</h2>
      <p>Інтеграція Розділів І–ІІ • 4 завдання • 12 балів (4 б. автоперевірка + 8 б. комісія)</p>
    </div>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 9. Обери ДВА правильні твердження про роль родинної історії</div>
        <span class="task-pts mono">2 бали</span>
      </div>
      <p style="font-size:0.86rem; color:var(--muted); margin:0 0 6px;">Можна обрати рівно 2 варіанти.</p>
      <div class="option-list">
        <label class="opt"><input type="checkbox" name="q9" value="A" onchange="limitCheckboxes('q9', 2, this); saveState();" /> А) Родинні фотографії, листи й спогади старших поколінь є цінними історичними джерелами про побут і події минулого.</label>
        <label class="opt"><input type="checkbox" name="q9" value="B" onchange="limitCheckboxes('q9', 2, this); saveState();" /> Б) Історія України вивчає лише вчинки правителів і полководців, тому історія звичайних родин не має значення.</label>
        <label class="opt"><input type="checkbox" name="q9" value="C" onchange="limitCheckboxes('q9', 2, this); saveState();" /> В) Дослідження родинної та краєзнавчої історії виховує повагу до Малої Батьківщини й усвідомлення себе частиною українського суспільства.</label>
        <label class="opt"><input type="checkbox" name="q9" value="D" onchange="limitCheckboxes('q9', 2, this); saveState();" /> Г) Родинні усні спогади завжди абсолютно точні, тому їх ніколи не потрібно зіставляти з іншими джерелами.</label>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 10. Обери ДВІ дії, що відповідають правилам роботи з контурною картою</div>
        <span class="task-pts mono">2 бали</span>
      </div>
      <p style="font-size:0.86rem; color:var(--muted); margin:0 0 6px;">Можна обрати рівно 2 варіанти.</p>
      <div class="option-list">
        <label class="opt"><input type="checkbox" name="q10" value="A" onchange="limitCheckboxes('q10', 2, this); saveState();" /> А) Оформити легенду карти, зафарбовувати території кольоровими олівцями блідим тоном і підписувати назви друкованими літерами.</label>
        <label class="opt"><input type="checkbox" name="q10" value="B" onchange="limitCheckboxes('q10', 2, this); saveState();" /> Б) Обвести кордони України товстим фломастером і пропустити легенду, щоб заощадити час.</label>
        <label class="opt"><input type="checkbox" name="q10" value="C" onchange="limitCheckboxes('q10', 2, this); saveState();" /> В) Працювати послідовно після вивчення параграфа й атласу, перевіряючи назву карти, кордони та відповідність умовних позначень.</label>
        <label class="opt"><input type="checkbox" name="q10" value="D" onchange="limitCheckboxes('q10', 2, this); saveState();" /> Г) Переписати з атласу всі наявні географічні назви, навіть якщо вони не стосуються завдання.</label>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 11. Ситуаційний кейс: охорона археологічної спадщини (перевіряє комісія)</div>
        <span class="task-pts mono">4 бали</span>
      </div>
      <div class="quote-box">
        Під час земляних робіт на околиці твого населеного пункту знайшли фрагменти давньої розписної глиняної посудини та кілька старовинних монет. Знайомий пропонує нікому не розповідати про знахідку, викопати все самотужки лопатою і продати речі на інтернет-аукціоні.
      </div>
      <p style="font-size:0.9rem; margin:0 0 8px;">
        Відповідай послідовно: <strong>(1)</strong> Оціни пропозицію знайомого. <strong>(2)</strong> Поясни, чому самовільне вилучення знахідок із культурного шару завдає шкоди науці. <strong>(3)</strong> Опиши правильний алгоритм дій у цій ситуації.
      </p>
      <textarea id="q11" placeholder="Запиши свою відповідь тут..." oninput="updateCounter('q11'); saveState();"></textarea>
      <div class="meta-counter mono">
        <span id="q11_cnt">Слів: 0 • Речень: 0</span>
        <span>Рекомендовано: 3–5 речень</span>
      </div>
    </article>

    <article class="card">
      <div class="task-head">
        <div class="task-title">Завдання 12. Мініесе «Як моя родинна або краєзнавча історія поєднує час і простір?» (перевіряє комісія)</div>
        <span class="task-pts mono">4 бали</span>
      </div>
      <p style="font-size:0.9rem; margin:0 0 8px;">
        Напиши <strong>4–6 зв’язних речень</strong>, обов’язково включивши: <strong>(1)</strong> одну реальну подію чи пам’ятку родини/краю/України; <strong>(2)</strong> її рік, століття й місце; <strong>(3)</strong> одне історичне джерело та його вид; <strong>(4)</strong> висновок про важливість збереження цієї пам’яті.
      </p>
      <textarea id="q12" placeholder="Напиши мініесе тут..." oninput="updateCounter('q12'); saveState();"></textarea>
      <div class="meta-counter mono">
        <span id="q12_cnt">Слів: 0 • Речень: 0</span>
        <span>Вимога: 4–6 речень</span>
      </div>
    </article>

    <section class="card no-print">
      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between;">
        <div>
          <strong>Готово до здачі?</strong> Перевір усі 12 завдань і сформуй файл для вчителя.
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn-primary" onclick="finishStudentWork()">Завершити й показати попередній результат</button>
          <button class="btn-success" onclick="exportStudentJSON()">Завантажити JSON для вчителя</button>
        </div>
      </div>

      <div id="studentResultPanel" class="hidden" style="margin-top:16px; padding-top:16px; border-top:1px solid var(--border);">
        <h3 style="margin:0 0 8px;">Попередній підсумок (автоматична частина)</h3>
        <div class="summary-grid" id="studentSummaryGrid"></div>
        <p style="font-size:0.9rem; color:var(--muted); margin:6px 0 0;">
          Остаточну 12-бальну семестрову оцінку виставляє вчитель / атестаційна комісія після перевірки відкритих завдань № 8, 11 та 12 (ще до 12 сирих балів). Обов’язково натисни <strong>«Завантажити JSON для вчителя»</strong> та надішли файл на перевірку.
        </p>
      </div>
    </section>
  </main>

  <section id="teacherView" class="hidden">
    <div class="card no-print">
      <div class="task-head">
        <div class="task-title">Панель перевірки атестаційної комісії (Режим вчителя)</div>
        <span class="task-pts mono">Переведення 36 → 12 балів</span>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
        <label class="btn btn-primary" style="display:inline-block;">
          Завантажити JSON-файл екстерна
          <input type="file" id="jsonUpload" accept=".json" style="display:none;" onchange="importStudentJSON(event)" />
        </label>
        <button onclick="loadCurrentSessionToTeacher()">Перевірити поточний заповнений бланк</button>
        <button class="btn-success" onclick="window.print()">Друк / Зберегти Протокол PDF</button>
      </div>
      <p style="font-size:0.84rem; color:var(--muted); margin:10px 0 0;">
        Порада: після завантаження JSON-файлу автоматичні 24 бали вже пораховано. Відмітьте критерії у трьох рубриках нижче (завдання № 8, 11, 12) — система миттєво оновить 12-бальну оцінку та підготує протокол для друку.
      </p>
    </div>

    <div id="teacherReportArea" class="hidden">
      <div class="card">
        <h2 style="margin:0 0 10px; font-size:1.18rem; font-family:Georgia,serif;">Протокол результатів семестрової діагностичної роботи (5 клас, екстернат)</h2>
        <div class="grid-2" id="protocolMeta" style="font-size:0.92rem; margin-bottom:12px;"></div>
        <div class="summary-grid" id="teacherSummaryGrid"></div>

        <h3 style="margin:16px 0 6px; font-size:1rem;">1. Деталізація автоматично перевірених завдань (макс. 24 б.)</h3>
        <table class="review-table" id="autoReviewTable">
          <thead>
            <tr>
              <th>№</th>
              <th>ГР</th>
              <th>Відповідь екстерна</th>
              <th>Еталон</th>
              <th>Бали</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>

      <div class="card">
        <h3 style="margin:0 0 10px; font-size:1rem;">2. Комісійна перевірка відкритих завдань за рубриками (макс. 12 б.)</h3>
        <div id="openGradingContainer"></div>
      </div>

      <div class="card protocol-sign">
        <p style="margin:0 0 12px;"><strong>Рішення атестаційної комісії:</strong> за результатами семестрової діагностичної роботи з інтегрованого курсу «Вступ до історії України та громадянської освіти» (Розділи І–ІІ) виставити оцінку <strong id="printFinalGrade">—</strong> балів (<span id="printFinalLevel">—</span> рівень).</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:18px; margin-top:18px; font-size:0.92rem;">
          <div>Голова комісії: _______________________ / _______________ /</div>
          <div>Член комісії (вчитель): ________________ / _______________ /</div>
          <div>Член комісії: ________________________ / _______________ /</div>
          <div>Дата засідання: «____» ________________ 202__ р.</div>
        </div>
      </div>
    </div>
  </section>

</div>

<script>
  const STORAGE_KEY = 'externat_history_5kl_2026_v1';
  const TEACHER_PIN = '${safePin}';

  const Q2_ITEMS = {
    A: 'А. Вихід у Франції книги Гійома Левассера де Боплана «Опис України» (1651 р.)',
    B: 'Б. Створення карти світу давньогрецьким ученим Клавдієм Птолемеєм (бл. 150 р. н.е.)',
    C: 'В. Традиційна дата заснування міста Рима (753 р. до н.е.)',
    D: 'Г. Падіння Західної Римської імперії — межа Стародавнього світу й Середньовіччя (476 р. н.е.)'
  };
  const Q2_CORRECT = ['C', 'B', 'D', 'A'];

  const Q3_CENTURY_LABELS = {
    XV_2: 'XV ст., 2-га пол.',
    XVI_1: 'XVI ст., 1-ша пол.',
    XVI_2: 'XVI ст., 2-га пол.',
    XVII_1: 'XVII ст., 1-ша пол.',
    XVII_2: 'XVII ст., 2-га пол.',
    XVIII_1: 'XVIII ст., 1-ша пол.'
  };

  const Q3_FORMULA_LABELS = {
    sub: '2026 − 753',
    add: '753 + 2026',
    add_minus_1: '753 + 2026 − 1',
    add_plus_1: '753 + 2026 + 1'
  };

  const Q4_OPTIONS = [
    { val: '', text: '— Обери характеристику —' },
    { val: 'A', text: 'А) Перша детальна карта України (993 н.п., 160 річок, південна орієнтація)' },
    { val: 'B', text: 'Б) Вимога зафарбовувати контурну карту фломастерами без легенди' },
    { val: 'C', text: 'В) Зображення місцевості, вирізьблене на бивні мамонта понад 14 тис. років тому' },
    { val: 'D', text: 'Г) Система умовних позначень і пояснень, що дозволяє «прочитати» карту' }
  ];

  const Q6_OPTIONS = [
    { val: '', text: '— Обери предмет вивчення —' },
    { val: 'A', text: 'А) Герби та кольорові емблеми держав, міст, родів' },
    { val: 'B', text: 'Б) Паперові грошові знаки' },
    { val: 'C', text: 'В) Давні монети, гроші та медалі' },
    { val: 'D', text: 'Г) Стародавні печатки та штемпелі' }
  ];

  const Q7_OPTIONS = [
    { val: '', text: '— Обери вид джерела —' },
    { val: 'material', text: 'Речове джерело' },
    { val: 'written', text: 'Писемне джерело' },
    { val: 'oral', text: 'Усне джерело' },
    { val: 'visual', text: 'Візуальне джерело (фотодокумент)' }
  ];

  const OPEN_RUBRICS = [
    {
      id: 'q8',
      gr: 'ГР2',
      title: 'Завдання 8. Критичний аналіз медіаповідомлення (факт чи фейк)',
      model: 'Фейк (навмисно вигадана/спотворена інформація). Ознаки: трипільці не мали писемності й друкарства; маніпулятивні формулювання («сенсація», «приховують», «зник оригінал»). Перевірка: наукові ресурси, музеї, підручник.',
      criteria: [
        { key: 'c1', pts: 1, text: 'Правильно визначено як фейк і коректно пояснено поняття «фейк» (1 б.)' },
        { key: 'c2', pts: 1, text: 'Наведено 1-шу обґрунтовану ознаку сумнівності (історична або медійна) (1 б.)' },
        { key: 'c3', pts: 1, text: 'Наведено 2-гу обґрунтовану ознаку сумнівності (1 б.)' },
        { key: 'c4', pts: 1, text: 'Запропоновано реалістичний надійний спосіб перевірки інформації (1 б.)' }
      ]
    },
    {
      id: 'q11',
      gr: 'ГР3',
      title: 'Завдання 11. Кейс зі збереження археологічної спадщини',
      model: 'Оцінка: пропозиція неприпустима. Шкода: руйнування культурного шару, втрата контексту й датування. Алгоритм: не чіпати/не продавати, повідомити музей, владу чи археологів.',
      criteria: [
        { key: 'c1', pts: 1, text: 'Надано чітку громадянську оцінку пропозиції як неприпустимої (1 б.)' },
        { key: 'c2', pts: 1, text: 'Пояснено поняття/роль культурного шару або контексту знахідки (1 б.)' },
        { key: 'c3', pts: 1, text: 'Обґрунтовано непоправну наукову чи суспільну шкоду від самовільного вилучення (1 б.)' },
        { key: 'c4', pts: 1, text: 'Описано коректний алгоритм дій (звернення до музею / археологів / влади) (1 б.)' }
      ]
    },
    {
      id: 'q12',
      gr: 'ГР3',
      title: 'Завдання 12. Мініесе (синтез часу, простору й джерел)',
      model: '4–6 зв’язних речень: реальна подія/пам’ятка, рік і століття + локація, реальне джерело та його вид, громадянський висновок про збереження пам’яті.',
      criteria: [
        { key: 'c1', pts: 1, text: 'Названо реальну подію чи пам’ятку родини, громади або України (1 б.)' },
        { key: 'c2', pts: 1, text: 'Коректно вказано час (рік і століття) та простір (населений пункт/регіон) (1 б.)' },
        { key: 'c3', pts: 1, text: 'Указано конкретне історичне джерело й правильно названо його вид (1 б.)' },
        { key: 'c4', pts: 1, text: 'Сформульовано зв’язний висновок про значення збереження пам’яті (4–6 речень) (1 б.)' }
      ]
    }
  ];

  let q2Order = ['A', 'B', 'C', 'D'];
  let timerSeconds = 45 * 60;
  let timerInterval = null;
  let teacherSubmission = null;
  let teacherRubricMarks = {
    q8: { c1: false, c2: false, c3: false, c4: false },
    q11: { c1: false, c2: false, c3: false, c4: false },
    q12: { c1: false, c2: false, c3: false, c4: false }
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function populateSelect(id, opts) {
    const sel = document.getElementById(id);
    sel.innerHTML = opts.map(o => '<option value="' + o.val + '">' + o.text + '</option>').join('');
  }

  function renderQ2() {
    const wrap = document.getElementById('q2List');
    wrap.innerHTML = q2Order.map((key, idx) => (
      '<div class="sort-item">' +
        '<span class="sort-num mono">' + (idx + 1) + '</span>' +
        '<div class="sort-text">' + Q2_ITEMS[key] + '</div>' +
        '<div class="sort-btns">' +
          '<button type="button" onclick="moveQ2(' + idx + ', -1)" ' + (idx === 0 ? 'disabled' : '') + ' aria-label="Вгору">▲</button>' +
          '<button type="button" onclick="moveQ2(' + idx + ', 1)" ' + (idx === q2Order.length - 1 ? 'disabled' : '') + ' aria-label="Вниз">▼</button>' +
        '</div>' +
      '</div>'
    )).join('');
  }

  function moveQ2(idx, delta) {
    const target = idx + delta;
    if (target < 0 || target >= q2Order.length) return;
    const tmp = q2Order[idx];
    q2Order[idx] = q2Order[target];
    q2Order[target] = tmp;
    renderQ2();
    saveState();
  }

  function limitCheckboxes(name, maxAllowed, clickedEl) {
    const boxes = Array.from(document.querySelectorAll('input[name="' + name + '"]'));
    const checked = boxes.filter(b => b.checked);
    if (checked.length > maxAllowed) {
      if (clickedEl) clickedEl.checked = false;
      alert('У цьому завданні потрібно обрати рівно ' + maxAllowed + ' варіанти.');
    }
  }

  function updateCounter(id) {
    const text = (document.getElementById(id).value || '').trim();
    const words = text ? text.split(/\\s+/).length : 0;
    const sentences = text ? text.split(/[.!?]+/).filter(s => s.trim().length > 2).length : 0;
    document.getElementById(id + '_cnt').textContent = 'Слів: ' + words + ' • Речень: ' + sentences;
  }

  function getRadio(name) {
    const el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function getChecks(name) {
    return Array.from(document.querySelectorAll('input[name="' + name + '"]:checked')).map(el => el.value).sort();
  }

  function collectData() {
    return {
      schemaVersion: '1.0',
      exportedAt: new Date().toISOString(),
      student: {
        name: document.getElementById('stName').value.trim(),
        school: document.getElementById('stSchool').value.trim(),
        date: document.getElementById('stDate').value,
        note: document.getElementById('stNote').value.trim(),
        oopNoTimer: document.getElementById('oopNoTimer').checked
      },
      answers: {
        q1a: getRadio('q1a'),
        q1b: getRadio('q1b'),
        q2: q2Order.slice(),
        q3_1: document.getElementById('q3_1').value,
        q3_2: document.getElementById('q3_2').value,
        q3_formula: document.getElementById('q3_formula').value,
        q3_num: document.getElementById('q3_num').value.trim(),
        q4_1: document.getElementById('q4_1').value,
        q4_2: document.getElementById('q4_2').value,
        q4_3: document.getElementById('q4_3').value,
        q5a: getRadio('q5a'),
        q5b: getRadio('q5b'),
        q6_1: document.getElementById('q6_1').value,
        q6_2: document.getElementById('q6_2').value,
        q6_3: document.getElementById('q6_3').value,
        q7_1: document.getElementById('q7_1').value,
        q7_2: document.getElementById('q7_2').value,
        q7_3: document.getElementById('q7_3').value,
        q8: document.getElementById('q8').value.trim(),
        q9: getChecks('q9'),
        q10: getChecks('q10'),
        q11: document.getElementById('q11').value.trim(),
        q12: document.getElementById('q12').value.trim()
      }
    };
  }

  function updateProgress(data) {
    const a = data.answers;
    let done = 0;
    if (a.q1a && a.q1b) done++;
    if (a.q2.join('') !== 'ABCD') done++; else done += 0.5;
    if (a.q3_1 && a.q3_2 && a.q3_formula && a.q3_num) done++;
    if (a.q4_1 && a.q4_2 && a.q4_3) done++;
    if (a.q5a && a.q5b) done++;
    if (a.q6_1 && a.q6_2 && a.q6_3) done++;
    if (a.q7_1 && a.q7_2 && a.q7_3) done++;
    if (a.q8.length >= 20) done++;
    if (a.q9.length === 2) done++;
    if (a.q10.length === 2) done++;
    if (a.q11.length >= 20) done++;
    if (a.q12.length >= 30) done++;
    const pct = Math.min(100, Math.round((done / 12) * 100));
    document.getElementById('progressFill').style.width = pct + '%';
  }

  function saveState() {
    const data = collectData();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      document.getElementById('autosaveBadge').textContent = 'Збережено локально ✓';
    } catch (e) {}
    updateProgress(data);
  }

  function restoreState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.student) {
        document.getElementById('stName').value = d.student.name || '';
        document.getElementById('stSchool').value = d.student.school || '5 клас (екстернатна форма навчання)';
        document.getElementById('stDate').value = d.student.date || new Date().toISOString().slice(0, 10);
        document.getElementById('stNote').value = d.student.note || '';
        document.getElementById('oopNoTimer').checked = !!d.student.oopNoTimer;
        toggleTimerMode();
      }
      if (d.answers) {
        const a = d.answers;
        ['q1a', 'q1b', 'q5a', 'q5b'].forEach(n => {
          if (a[n]) {
            const r = document.querySelector('input[name="' + n + '"][value="' + a[n] + '"]');
            if (r) r.checked = true;
          }
        });
        if (Array.isArray(a.q2) && a.q2.length === 4) { q2Order = a.q2; renderQ2(); }
        ['q3_1','q3_2','q3_formula','q3_num','q4_1','q4_2','q4_3','q6_1','q6_2','q6_3','q7_1','q7_2','q7_3','q8','q11','q12'].forEach(id => {
          if (a[id] !== undefined) document.getElementById(id).value = a[id];
        });
        ['q9','q10'].forEach(n => {
          if (Array.isArray(a[n])) {
            a[n].forEach(val => {
              const c = document.querySelector('input[name="' + n + '"][value="' + val + '"]');
              if (c) c.checked = true;
            });
          }
        });
        ['q8','q11','q12'].forEach(updateCounter);
      }
      updateProgress(collectData());
    } catch (e) {}
  }

  function resetAll() {
    if (!confirm('Очистити всі відповіді на бланку? Цю дію неможливо скасувати.')) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (document.getElementById('oopNoTimer').checked) return;
      if (timerSeconds > 0) timerSeconds--;
      const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
      const s = String(timerSeconds % 60).padStart(2, '0');
      const badge = document.getElementById('timerBadge');
      badge.textContent = timerSeconds > 0 ? 'Таймер: ' + m + ':' + s : 'Рекомендований час вичерпано (можна завершити)';
    }, 1000);
  }

  function toggleTimerMode() {
    const noTimer = document.getElementById('oopNoTimer').checked;
    const badge = document.getElementById('timerBadge');
    badge.textContent = noTimer ? 'Режим без таймера (ООП)' : 'Таймер: ' + String(Math.floor(timerSeconds/60)).padStart(2,'0') + ':' + String(timerSeconds%60).padStart(2,'0');
    saveState();
  }

  function gradeAuto(ans) {
    const rows = [];
    let gr1 = 0, gr2 = 0, gr3 = 0;
    const mapUk = { A: 'А', B: 'Б', C: 'В', D: 'Г' };

    const p1a = ans.q1a === 'B' ? 1 : 0;
    const p1b = ans.q1b === 'A' ? 1 : 0;
    gr1 += p1a + p1b;
    rows.push({ id: '1а', gr: 'ГР1', got: mapUk[ans.q1a] || '—', key: 'Б (Григоріанський)', pts: p1a, max: 1 });
    rows.push({ id: '1б', gr: 'ГР1', got: mapUk[ans.q1b] || '—', key: 'А (753 р. до н.е.)', pts: p1b, max: 1 });

    const seq = Array.isArray(ans.q2) ? ans.q2 : [];
    let p2 = 0;
    if (seq.join('') === Q2_CORRECT.join('')) p2 = 3;
    else if (seq[0] === 'C' && seq[3] === 'A') p2 = 2;
    else if (seq[0] === 'C' || seq[3] === 'A') p2 = 1;
    gr1 += p2;
    rows.push({ id: '2', gr: 'ГР1', got: seq.map(k => mapUk[k] || k).join('→'), key: 'В→Б→Г→А', pts: p2, max: 3 });

    const p3_1 = ans.q3_1 === 'XVII_2' ? 1 : 0;
    const p3_2 = ans.q3_2 === 'XVI_2' ? 1 : 0;
    const p3_f = ans.q3_formula === 'add_minus_1' ? 1 : 0;
    const p3_n = Number(ans.q3_num) === 2778 ? 1 : 0;
    gr1 += p3_1 + p3_2 + p3_f + p3_n;
    rows.push({
      id: '3.1–3.2',
      gr: 'ГР1',
      got: (Q3_CENTURY_LABELS[ans.q3_1] || '—') + '; ' + (Q3_CENTURY_LABELS[ans.q3_2] || '—'),
      key: 'XVII ст., 2-га пол.; XVI ст., 2-га пол.',
      pts: p3_1 + p3_2,
      max: 2
    });
    rows.push({
      id: '3.3',
      gr: 'ГР1',
      got: (Q3_FORMULA_LABELS[ans.q3_formula] || '—') + ' = ' + (escapeHtml(ans.q3_num) || '—'),
      key: '753 + 2026 − 1 = 2778',
      pts: p3_f + p3_n,
      max: 2
    });

    const p4 = (ans.q4_1 === 'C' ? 1 : 0) + (ans.q4_2 === 'A' ? 1 : 0) + (ans.q4_3 === 'D' ? 1 : 0);
    gr1 += p4;
    rows.push({ id: '4', gr: 'ГР1', got: '1-' + (mapUk[ans.q4_1]||'—') + ', 2-' + (mapUk[ans.q4_2]||'—') + ', 3-' + (mapUk[ans.q4_3]||'—'), key: '1-В, 2-А, 3-Г', pts: p4, max: 3 });

    const p5a = ans.q5a === 'B' ? 1 : 0;
    const p5b = ans.q5b === 'A' ? 1 : 0;
    gr2 += p5a + p5b;
    rows.push({ id: '5а–5б', gr: 'ГР2', got: (mapUk[ans.q5a]||'—') + '; ' + (mapUk[ans.q5b]||'—'), key: '5а-Б; 5б-А', pts: p5a + p5b, max: 2 });

    const p6 = (ans.q6_1 === 'C' ? 1 : 0) + (ans.q6_2 === 'A' ? 1 : 0) + (ans.q6_3 === 'D' ? 1 : 0);
    gr2 += p6;
    rows.push({ id: '6', gr: 'ГР2', got: '1-' + (mapUk[ans.q6_1]||'—') + ', 2-' + (mapUk[ans.q6_2]||'—') + ', 3-' + (mapUk[ans.q6_3]||'—'), key: '1-В, 2-А, 3-Г', pts: p6, max: 3 });

    const p7 = (ans.q7_1 === 'material' ? 1 : 0) + (ans.q7_2 === 'oral' ? 1 : 0) + (ans.q7_3 === 'visual' ? 1 : 0);
    gr2 += p7;
    const srcUk = { material: 'Речове', written: 'Писемне', oral: 'Усне', visual: 'Візуальне' };
    rows.push({ id: '7', gr: 'ГР2', got: (srcUk[ans.q7_1]||'—') + ', ' + (srcUk[ans.q7_2]||'—') + ', ' + (srcUk[ans.q7_3]||'—'), key: 'Речове, Усне, Візуальне', pts: p7, max: 3 });

    const c9 = Array.isArray(ans.q9) ? ans.q9 : [];
    const p9 = c9.length <= 2 ? (c9.includes('A') ? 1 : 0) + (c9.includes('C') ? 1 : 0) : 0;
    gr3 += p9;
    rows.push({ id: '9', gr: 'ГР3', got: c9.map(k => mapUk[k]).join(', ') || '—', key: 'А, В', pts: p9, max: 2 });

    const c10 = Array.isArray(ans.q10) ? ans.q10 : [];
    const p10 = c10.length <= 2 ? (c10.includes('A') ? 1 : 0) + (c10.includes('C') ? 1 : 0) : 0;
    gr3 += p10;
    rows.push({ id: '10', gr: 'ГР3', got: c10.map(k => mapUk[k]).join(', ') || '—', key: 'А, В', pts: p10, max: 2 });

    return { rows, gr1, gr2, gr3, totalAuto: gr1 + gr2 + gr3 };
  }

  function rawTo12(raw) {
    if (raw <= 0) return { grade: 0, level: 'Не виконано' };
    const grade = Math.max(1, Math.min(12, Math.floor((raw / 36) * 12 + 0.5)));
    let level = 'Початковий';
    if (grade >= 10) level = 'Високий';
    else if (grade >= 7) level = 'Достатній';
    else if (grade >= 4) level = 'Середній';
    return { grade, level };
  }

  function simpleChecksum(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return 'CHK-' + Math.abs(hash).toString(16).toUpperCase();
  }

  function finishStudentWork() {
    const data = collectData();
    if (!data.student.name) {
      alert('Будь ласка, вкажи своє прізвище та ім’я у верхній картці перед завершенням.');
      document.getElementById('stName').focus();
      return;
    }
    const res = gradeAuto(data.answers);
    const panel = document.getElementById('studentResultPanel');
    panel.classList.remove('hidden');
    document.getElementById('studentSummaryGrid').innerHTML =
      '<div class="kpi-box"><div class="val mono">' + res.totalAuto + ' / 24</div><div class="lbl">Автоперевірка (9 завдань)</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + res.gr1 + ' / 12</div><div class="lbl">ГР1: Час і простір</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + res.gr2 + ' / 8</div><div class="lbl">ГР2 (авточастина)</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + res.gr3 + ' / 4</div><div class="lbl">ГР3 (авточастина)</div></div>';
    panel.scrollIntoView({ behavior: 'smooth' });
  }

  function exportStudentJSON() {
    const data = collectData();
    if (!data.student.name) {
      alert('Вкажи ПІБ учня перед завантаженням JSON-файлу.');
      document.getElementById('stName').focus();
      return;
    }
    const payload = Object.assign({}, data, { autoSummary: gradeAuto(data.answers) });
    payload.checksum = simpleChecksum(JSON.stringify(data.answers) + data.student.name);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const safeName = data.student.name.replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9]/g, '_').slice(0, 32);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'externat_5kl_' + (safeName || 'uchen') + '_' + (data.student.date || '2026') + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function switchMode(mode) {
    const isTeacher = mode === 'teacher';
    document.getElementById('studentView').classList.toggle('hidden', isTeacher);
    document.getElementById('studentStatusBar').classList.toggle('hidden', isTeacher);
    document.getElementById('progressWrap').classList.toggle('hidden', isTeacher);
    document.getElementById('teacherView').classList.toggle('hidden', !isTeacher);
    document.getElementById('btnModeStudent').classList.toggle('btn-active', !isTeacher);
    document.getElementById('btnModeTeacher').classList.toggle('btn-active', isTeacher);
  }

  function openTeacherAuth() {
    const pin = prompt('Введіть код доступу до Режиму комісії / вчителя:');
    if (pin === null) return;
    if (pin.trim() === TEACHER_PIN) {
      switchMode('teacher');
    } else {
      alert('Неправильний код доступу.');
    }
  }

  function importStudentJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed.answers || !parsed.student) throw new Error('Некоректний формат');
        const expected = simpleChecksum(JSON.stringify(parsed.answers) + parsed.student.name);
        parsed._integrityOk = !parsed.checksum || parsed.checksum === expected;
        loadSubmissionForGrading(parsed);
      } catch (err) {
        alert('Помилка читання JSON-файлу. Переконайтеся, що це файл результатів діагностичної роботи.');
      }
    };
    reader.readAsText(file);
  }

  function loadCurrentSessionToTeacher() {
    const data = collectData();
    data._integrityOk = true;
    loadSubmissionForGrading(data);
  }

  function loadSubmissionForGrading(sub) {
    teacherSubmission = sub;
    teacherRubricMarks = {
      q8: { c1: false, c2: false, c3: false, c4: false },
      q11: { c1: false, c2: false, c3: false, c4: false },
      q12: { c1: false, c2: false, c3: false, c4: false }
    };
    document.getElementById('teacherReportArea').classList.remove('hidden');
    renderTeacherReport();
  }

  function toggleRubric(qid, ckey, checked) {
    teacherRubricMarks[qid][ckey] = checked;
    updateTeacherTotals();
  }

  function renderTeacherReport() {
    const sub = teacherSubmission;
    const auto = gradeAuto(sub.answers);

    document.getElementById('protocolMeta').innerHTML =
      '<div><strong>Учень / учениця:</strong> ' + (escapeHtml(sub.student.name) || 'Не вказано') + '</div>' +
      '<div><strong>Клас / форма:</strong> ' + (escapeHtml(sub.student.school) || '5 клас (екстернат)') + '</div>' +
      '<div><strong>Дата виконання:</strong> ' + (escapeHtml(sub.student.date) || '—') + '</div>' +
      '<div><strong>Примітка / Цілісність:</strong> ' + (escapeHtml(sub.student.note) || 'Без приміток') + ' • ' +
      (sub._integrityOk ? '<span class="badge-ok">JSON цілісний ✓</span>' : '<span class="badge-err">Увага: контрольна сума не збігається!</span>') + '</div>';

    const tbody = document.querySelector('#autoReviewTable tbody');
    tbody.innerHTML = auto.rows.map(r => {
      const cls = r.pts === r.max ? 'badge-ok' : (r.pts > 0 ? 'badge-part' : 'badge-err');
      return '<tr><td><strong>' + r.id + '</strong></td><td>' + r.gr + '</td><td>' + r.got + '</td><td>' + r.key + '</td><td class="mono ' + cls + '">' + r.pts + ' / ' + r.max + '</td></tr>';
    }).join('');

    const openWrap = document.getElementById('openGradingContainer');
    openWrap.innerHTML = OPEN_RUBRICS.map(item => (
      '<div style="margin-bottom:18px; padding-bottom:14px; border-bottom:1px solid var(--border);">' +
        '<div class="task-head">' +
          '<div class="task-title">' + item.title + ' (' + item.gr + ')</div>' +
          '<span class="task-pts mono" id="pts_' + item.id + '">0 / 4 б.</span>' +
        '</div>' +
        '<div class="answer-preview">' + (escapeHtml(sub.answers[item.id]) || '(Відповідь не надано)') + '</div>' +
        '<div style="font-size:0.84rem; color:var(--muted);"><strong>Еталонний орієнтир:</strong> ' + item.model + '</div>' +
        '<div class="rubric-box">' +
          '<h4>Критерії нарахування балів (відмітьте виконані пункти):</h4>' +
          item.criteria.map(c => (
            '<label class="rubric-item">' +
              '<input type="checkbox" onchange="toggleRubric(\\'' + item.id + '\\', \\'' + c.key + '\\', this.checked)" />' +
              '<span>' + c.text + '</span>' +
            '</label>'
          )).join('') +
        '</div>' +
      '</div>'
    )).join('');

    updateTeacherTotals();
  }

  function updateTeacherTotals() {
    const auto = gradeAuto(teacherSubmission.answers);
    let openQ8 = 0, openQ11 = 0, openQ12 = 0;
    Object.values(teacherRubricMarks.q8).forEach(v => { if (v) openQ8++; });
    Object.values(teacherRubricMarks.q11).forEach(v => { if (v) openQ11++; });
    Object.values(teacherRubricMarks.q12).forEach(v => { if (v) openQ12++; });

    document.getElementById('pts_q8').textContent = openQ8 + ' / 4 б.';
    document.getElementById('pts_q11').textContent = openQ11 + ' / 4 б.';
    document.getElementById('pts_q12').textContent = openQ12 + ' / 4 б.';

    const gr1 = auto.gr1;
    const gr2 = auto.gr2 + openQ8;
    const gr3 = auto.gr3 + openQ11 + openQ12;
    const totalRaw = gr1 + gr2 + gr3;
    const conv = rawTo12(totalRaw);
    const pct = Math.round((totalRaw / 36) * 100);

    document.getElementById('teacherSummaryGrid').innerHTML =
      '<div class="kpi-box"><div class="val mono" style="color:var(--green);">' + conv.grade + ' балів</div><div class="lbl">Семестрова оцінка (' + conv.level + ')</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + totalRaw + ' / 36</div><div class="lbl">Сирі бали (' + pct + '%)</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + gr1 + ' / 12</div><div class="lbl">Профіль ГР1 (Час і простір)</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + gr2 + ' / 12</div><div class="lbl">Профіль ГР2 (Джерела)</div></div>' +
      '<div class="kpi-box"><div class="val mono">' + gr3 + ' / 12</div><div class="lbl">Профіль ГР3 (Громадянськість)</div></div>';

    document.getElementById('printFinalGrade').textContent = conv.grade;
    document.getElementById('printFinalLevel').textContent = conv.level.toLowerCase();
  }

  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('stDate').value = new Date().toISOString().slice(0, 10);
    ['q4_1','q4_2','q4_3'].forEach(id => populateSelect(id, Q4_OPTIONS));
    ['q6_1','q6_2','q6_3'].forEach(id => populateSelect(id, Q6_OPTIONS));
    ['q7_1','q7_2','q7_3'].forEach(id => populateSelect(id, Q7_OPTIONS));
    renderQ2();
    restoreState();
    startTimer();
  });
</script>
</body>
</html>`;
}
