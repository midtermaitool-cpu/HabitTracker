/* main.js - core logic for Habit Tracker */

// Global namespace for HabitTracker
window.HabitTracker = {
    // Constants and configuration will be initialized here
    version: '1.0.0',
    debug: true,
    
    log(message) {
        if (this.debug) {
            console.log(`HabitTracker: ${message}`);
        }
    },
    
    error(message) {
        console.error(`HabitTracker Error: ${message}`);
    }

// Global namespace for shared functionality
window.HabitTracker = {
    HABITS_BASE: [
        { id: 'h1', title: 'Прочитал книгу', category: 'Учёба / Работа' },
        { id: 'h2', title: 'Сделал план дня', category: 'Учёба / Работа' },
        { id: 'h3', title: 'Выполнил главную задачу дня', category: 'Учёба / Работа' },
    
        { id: 'h4', title: 'Зарядка / тренировка', category: 'Здоровье / Спорт' },
        { id: 'h5', title: 'Прогулка на свежем воздухе', category: 'Здоровье / Спорт' },
        { id: 'h6', title: 'Выпил 2 литра воды', category: 'Здоровье / Спорт' },
    
        { id: 'h7', title: 'Медитация / дыхательные упражнения', category: 'Ментальное здоровье / Релакс' },
        { id: 'h8', title: 'Вечер без соцсетей', category: 'Ментальное здоровье / Релакс' },
        { id: 'h9', title: 'Ведение дневника благодарности', category: 'Ментальное здоровье / Релакс' },
    
        { id: 'h10', title: 'Выучил новое слово / навык', category: 'Общее развитие' },
        { id: 'h11', title: 'Прослушал образовательный подкаст / лекцию', category: 'Общее развитие' },
        { id: 'h12', title: 'Дополнительное полезное действие', category: 'Общее развитие' }
    ],
    HABITS: [], // текущий список привычек
    LS_KEYS: {
        RECORDS: 'habitTracker.records',
        THEME: 'habitTracker.theme',
        CUSTOM: 'habitTracker.customHabits',
        BONUS: 'habitTracker.bonusPoints'
    },
    
    // Экспортируемые функции
    loadRecords: function() {
        try {
            return JSON.parse(localStorage.getItem(this.LS_KEYS.RECORDS) || '{}');
        } catch(e) {
            console.error('Failed to parse records', e);
            return {};
        }
    },
    
    loadCustomHabits: function() {
        try {
            return JSON.parse(localStorage.getItem(this.LS_KEYS.CUSTOM) || '[]');
        } catch(e) {
            console.error('Failed to parse custom habits', e);
            return [];
        }
    },
    
    getHabitById: function(id) {
        const fromBase = this.HABITS_BASE.find(h => h.id === id);
        if(fromBase) return fromBase;
        const custom = this.loadCustomHabits().find(h => h.id === id);
        if(custom) return custom;
        return null;
    },
    
    computeStreak: function(habitId, records) {
        let streak = 0;
        let d = new Date();
        for(;;) {
            const key = this.formatDate(d);
            const dayRec = records[key];
            if(dayRec && dayRec[habitId]) {
                streak++;
                d.setDate(d.getDate()-1);
            } else break;
        }
        return streak;
    },
    
    formatDate: function(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth()+1).padStart(2,'0');
        const day = String(d.getDate()).padStart(2,'0');
        return `${y}-${m}-${day}`;
    }
};

// Immediately-invoked function to handle internal logic
(function(){
  const HABITS_BASE = [
    { id: 'h1', title: 'Прочитал книгу', category: 'Учёба / Работа' },
    { id: 'h2', title: 'Сделал план дня', category: 'Учёба / Работа' },
    { id: 'h3', title: 'Выполнил главную задачу дня', category: 'Учёба / Работа' },

    { id: 'h4', title: 'Зарядка / тренировка', category: 'Здоровье / Спорт' },
    { id: 'h5', title: 'Прогулка на свежем воздухе', category: 'Здоровье / Спорт' },
    { id: 'h6', title: 'Выпил 2 литра воды', category: 'Здоровье / Спорт' },

    { id: 'h7', title: 'Медитация / дыхательные упражнения', category: 'Ментальное здоровье / Релакс' },
    { id: 'h8', title: 'Вечер без соцсетей', category: 'Ментальное здоровье / Релакс' },
    { id: 'h9', title: 'Ведение дневника благодарности', category: 'Ментальное здоровье / Релакс' },

    { id: 'h10', title: 'Выучил новое слово / навык', category: 'Общее развитие' },
    { id: 'h11', title: 'Прослушал образовательный подкаст / лекцию', category: 'Общее развитие' },
    { id: 'h12', title: 'Дополнительное полезное действие', category: 'Общее развитие' }
  ];

  // localStorage keys
  const LS_KEYS = {
    RECORDS: 'habitTracker.records',    // { 'YYYY-MM-DD': {id:true,...}, ... }
    THEME: 'habitTracker.theme',        // 'dark' or 'light'
    CUSTOM: 'habitTracker.customHabits', // array of custom habit objects {id,title,category}
    BONUS: 'habitTracker.bonusPoints'   // bonus points awarded for streaks
  };

  // current runtime list (base + custom) — will be rebuilt on demand
  let HABITS = [...HABITS_BASE];

  // motivational lines shown randomly on check
  const MOTIVATIONS = [
    'Отлично! Продолжай в том же духе 💪',
    'Маленькие шаги приводят к большим изменениям 🌱',
    'Ты справляешься — ещё чуть-чуть! ✨',
    'Каждый день — прогресс. Горжусь тобой! 🚀',
    'Фокусируйся на процессе, не на результате ❤️'
  ];

  // helper: format date as YYYY-MM-DD
  function formatDate(d){
    const y = d.getFullYear();
    const m = String(d.getMonth()+1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  }

  // load records from localStorage
  function loadRecords(){
    try{
      return JSON.parse(localStorage.getItem(LS_KEYS.RECORDS) || '{}');
    }catch(e){
      console.error('Failed to parse records', e);
      return {};
    }
  }

  // save records to localStorage
  function saveRecords(r){
    localStorage.setItem(LS_KEYS.RECORDS, JSON.stringify(r));
  }

  // Load and save custom habits
  function loadCustomHabits(){
    try{ return JSON.parse(localStorage.getItem(LS_KEYS.CUSTOM) || '[]'); }
    catch(e){ console.error('Failed to parse custom habits', e); return []; }
  }
  function saveCustomHabits(arr){
    localStorage.setItem(LS_KEYS.CUSTOM, JSON.stringify(arr));
  }

  // Rebuild HABITS by merging base and custom (custom shown under "Пользовательские")
  function rebuildHabits(){
    const custom = loadCustomHabits();
    HABITS = [...HABITS_BASE];
    // append each custom habit using stored category
    custom.forEach(c => HABITS.push({ id: c.id, title: c.title, category: c.category || 'Пользовательские', custom: true }));
  }

  // Utility: find habit title by id (searches base and custom)
  function getHabitById(id){
    const fromBase = HABITS_BASE.find(h=>h.id===id);
    if(fromBase) return fromBase;
    const custom = loadCustomHabits().find(h=>h.id===id);
    if(custom) return custom;
    return null;
  }

  // get total points (stored) or compute
  // Compute total points by summing completed habits across all saved days.
  function getTotalPoints(){
    const records = loadRecords();
    let total = 0;
    Object.values(records).forEach(dayRec => {
      total += Object.values(dayRec || {}).filter(Boolean).length;
    });
    // include bonus points
    const bonus = Number(localStorage.getItem(LS_KEYS.BONUS) || 0);
    return total + bonus;
  }

  function getBonusPoints(){
    return Number(localStorage.getItem(LS_KEYS.BONUS) || 0);
  }
  function addBonusPoints(n){
    const curr = getBonusPoints();
    localStorage.setItem(LS_KEYS.BONUS, String(curr + n));
    return curr + n;
  }

  // Theme handling
  function applyTheme(theme){
    if(theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem(LS_KEYS.THEME, theme);
  }
  function toggleTheme(){
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem(LS_KEYS.THEME, isDark ? 'dark' : 'light');
  }

  // Notifications (simple toast)
  function showToast(text){
    const t = document.getElementById('toast');
    if(!t) return;
    t.textContent = text;
    t.style.display = 'block';
    t.style.opacity = '1';
    clearTimeout(t._timeout);
    t._timeout = setTimeout(()=>{ t.style.opacity='0'; t.style.display='none'; }, 2200);
  }

  // compute streak for a habit: consecutive days ending today
  function computeStreak(habitId, records){
    let streak = 0;
    let d = new Date();
    for(;;){
      const key = formatDate(d);
      const dayRec = records[key];
      if(dayRec && dayRec[habitId]){
        streak++;
        // go to previous day
        d.setDate(d.getDate()-1);
      }else break;
    }
    return streak;
  }

  // render mini sparkline for habit (last 7 days) on a small canvas element
  function renderMiniChart(canvas, habitId, records){
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.clientWidth * devicePixelRatio;
    const height = canvas.height = canvas.clientHeight * devicePixelRatio;
    // gather last 7 days values (0/1)
    const vals = [];
    const d = new Date();
    for(let i=6;i>=0;i--){
      const day = new Date(d);
      day.setDate(d.getDate()-i);
      const key = formatDate(day);
      vals.push(records[key] && records[key][habitId] ? 1 : 0);
    }
    // clear
    ctx.clearRect(0,0,width,height);
    const barW = width / vals.length;
    for(let i=0;i<vals.length;i++){
      const v = vals[i];
      ctx.fillStyle = v ? getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() : '#e5e7eb';
      const h = v ? height*0.9 : height*0.28;
      ctx.fillRect(i*barW + barW*0.12, height - h, barW*0.76, h);
    }
  }

    // Add a new custom habit (prevents duplicates by title, case-insensitive)
    // Accepts title and category
    function addCustomHabit(title, category){
      title = String(title || '').trim();
      // Ensure we use the provided category or fallback to 'Пользовательские'
      category = String(category || '').trim() || 'Пользовательские';
      if(!title) return { ok:false, msg: 'Название пустое' };
      // check duplicates across base and custom
      const lower = title.toLowerCase();
      const existsBase = HABITS_BASE.some(h => h.title.toLowerCase() === lower);
      const existsCustom = loadCustomHabits().some(h => h.title.toLowerCase() === lower);
      if(existsBase || existsCustom) return { ok:false, msg: 'Привычка с таким названием уже существует' };
      // create id and persist (store category)
      const id = 'c' + Date.now();
      const custom = loadCustomHabits();
      custom.push({ id, title, category });
      saveCustomHabits(custom);
      // rebuild and highlight the new habit in UI
      buildDashboard();
      // add fade-in to the new card
      setTimeout(()=>{
        const el = document.querySelector(`.checkbox[data-id="${id}"]`);
        if(el){ const card = el.closest('.card'); card && card.classList.add('fade-in'); }
      },50);
      return { ok:true, id };
    }

    // Delete a custom habit by id: remove from custom list and remove from all saved records
    // delete with undo: we keep lastDeleted in memory for a short period
    let _lastDeleted = null; // { habit, removedRecords }
    function deleteCustomHabit(id){
      // find habit object
      const custom = loadCustomHabits();
      const habit = custom.find(h=>h.id===id);
      if(!habit) return;
      // remove from custom list immediately for UI
      const newCustom = custom.filter(h=>h.id!==id);
      saveCustomHabits(newCustom);
      // remove occurrences from records but keep them in memory for undo
      const records = loadRecords();
      const removedRecords = {};
      Object.keys(records).forEach(day => {
        if(records[day] && records[day][id] !== undefined){
          removedRecords[day] = records[day][id];
          delete records[day][id];
        }
      });
      saveRecords(records);
      buildDashboard();

      // store for undo
      _lastDeleted = { habit, removedRecords, when: Date.now() };

      // show toast with Undo action
      showToastAction('Привычка удалена', 'Отменить', ()=>{
        // restore habit
        const cur = loadCustomHabits();
        cur.push(habit);
        saveCustomHabits(cur);
        const recs = loadRecords();
        Object.keys(_lastDeleted.removedRecords).forEach(day => {
          recs[day] = recs[day] || {};
          recs[day][habit.id] = _lastDeleted.removedRecords[day];
        });
        saveRecords(recs);
        buildDashboard();
        showToast('Восстановлено');
        _lastDeleted = null;
      }, 6000);

      // finalize deletion after timeout if not undone
      setTimeout(()=>{ if(_lastDeleted && _lastDeleted.habit.id===id) _lastDeleted = null; }, 6100);
    }

    // showToast with an action button — used for undo
    function showToastAction(text, actionLabel, actionCallback, duration=2200){
      const t = document.getElementById('toast');
      if(!t) return;
      t.innerHTML = '';
      const span = document.createElement('span'); span.textContent = text;
      t.appendChild(span);
      if(actionLabel && actionCallback){
        const btn = document.createElement('button');
        btn.className = 'action';
        btn.textContent = actionLabel;
        btn.addEventListener('click', ()=>{ actionCallback(); clearTimeout(t._timeout); t.style.opacity='0'; t.style.display='none'; });
        t.appendChild(btn);
      }
      t.style.display = 'block'; t.style.opacity='1';
      clearTimeout(t._timeout);
      t._timeout = setTimeout(()=>{ t.style.opacity='0'; t.style.display='none'; }, duration);
    }

    // ---------- Modal editor for custom habits ----------
    // Provides a nicer UX than prompt() for editing habit title and category.
    const modal = {
      el: null,
      open(habit){
        if(!modal.el) modal.el = document.getElementById('habitModal');
        const title = document.getElementById('modalTitle');
        const input = document.getElementById('modalHabitTitle');
        const select = document.getElementById('modalHabitCategory');
        title.textContent = habit ? 'Редактировать привычку' : 'Добавить привычку';
        input.value = habit ? habit.title : '';
        select.value = habit ? (habit.category || 'Пользовательские') : 'Пользовательские';
        modal.el.setAttribute('aria-hidden','false');
        input.focus();
        modal._current = habit || null; // habit object for edit, or null for new
      },
      close(){ if(modal.el) modal.el.setAttribute('aria-hidden','true'); modal._current = null; }
    };

    // wire modal buttons
    function initModalHandlers(){
      const modalEl = document.getElementById('habitModal');
      if(!modalEl) return;
      const btnClose = document.getElementById('modalClose');
      const btnCancel = document.getElementById('modalCancel');
      const btnSave = document.getElementById('modalSave');
      const input = document.getElementById('modalHabitTitle');
      const select = document.getElementById('modalHabitCategory');
      btnClose.addEventListener('click', ()=> modal.close());
      btnCancel.addEventListener('click', ()=> modal.close());
      btnSave.addEventListener('click', ()=>{
        const title = input.value.trim();
        const category = select.value || 'Пользовательские';
        if(!title) return showToast('Название пустое');
        if(modal._current){
          // editing existing habit
          const custom = loadCustomHabits();
          const idx = custom.findIndex(h=>h.id===modal._current.id);
          if(idx===-1) return showToast('Ошибка');
          // check duplicates
          const lower = title.toLowerCase();
          const existsBase = HABITS_BASE.some(h => h.title.toLowerCase() === lower);
          const existsCustom = custom.some(h => h.title.toLowerCase() === lower && h.id !== modal._current.id);
          if(existsBase || existsCustom) return showToast('Привычка с таким названием уже существует');
          custom[idx].title = title; custom[idx].category = category;
          saveCustomHabits(custom);
          modal.close(); buildDashboard(); showToast('Изменения сохранены');
        }else{
          // adding new via modal
          const res = addCustomHabit(title, category);
          if(!res.ok) return showToast(res.msg);
          modal.close(); buildDashboard(); showToast('Привычка добавлена');
        }
      });

      // close on overlay click
      modalEl.addEventListener('click', (e)=>{ if(e.target === modalEl) modal.close(); });
    }

      // Edit a custom habit (prompt-based). Edits title and category, persists to localStorage.
      function editCustomHabit(id){
        const custom = loadCustomHabits();
        const idx = custom.findIndex(h=>h.id===id);
        if(idx===-1) return showToast('Не найдена привычка');
        const habit = custom[idx];
        const newTitle = prompt('Новое название привычки:', habit.title);
        if(newTitle === null) return; // cancelled
        const title = String(newTitle).trim();
        if(!title) return showToast('Название не может быть пустым');
        // check duplicates (except itself)
        const lower = title.toLowerCase();
        const existsBase = HABITS_BASE.some(h => h.title.toLowerCase() === lower);
        const existsCustom = custom.some(h => h.title.toLowerCase() === lower && h.id !== id);
        if(existsBase || existsCustom) return showToast('Привычка с таким названием уже существует');
        // optional: edit category
        const newCat = prompt('Категория (напр., Учёба / Работа). Оставьте пустым, чтобы сохранить текущую:', habit.category || 'Пользовательские');
        const category = (newCat === null) ? habit.category : (String(newCat).trim() || habit.category);
        // apply changes
        custom[idx].title = title;
        custom[idx].category = category;
        saveCustomHabits(custom);
        buildDashboard();
        showToast('Привычка обновлена');
      }


    // Update circular progress and total points in UI
  function updateProgressUI(){
    const todayKey = formatDate(new Date());
    const records = loadRecords();
    const todays = records[todayKey] || {};
    // total habits count is number of habit items currently visible (base + custom)
    rebuildHabits();
    // count actual habit IDs (exclude category placeholders)
    const habitIds = HABITS.filter(h=>!h.isCategory).map(h=>h.id);
    const total = habitIds.length || 1;
    const done = habitIds.filter(id=>todays[id]).length;
    const pct = Math.round((done/total)*100);
    // update SVG meter
    const meter = document.querySelector('.circle-progress .meter');
    if(meter) meter.style.strokeDasharray = `${pct}, 100`;
    const lbl = document.getElementById('todayPercent');
    if(lbl) lbl.textContent = `${pct}%`;
    // update total points display
    const totalPointsEl = document.getElementById('totalPoints');
    if(totalPointsEl) totalPointsEl.textContent = String(getTotalPoints());

    // Update statistics if they exist
    if (typeof updateStatistics === 'function') {
        updateStatistics();
    }
  }

  // Build Dashboard (index.html)
  function buildDashboard(){
    const grid = document.getElementById('habitsGrid');
    if(!grid) return;
    // rebuild merged habit list (base + custom) and get today's records
    rebuildHabits();
    const records = loadRecords();
    const todayKey = formatDate(new Date());
    const todays = records[todayKey] || {};

    // Group HABITS by category for rendering. Note: HABITS array may include a category placeholder for custom section.
    const groups = {};
    HABITS.forEach(h => {
      const cat = h.category || (h.isCategory ? h.title : 'Без категории');
      groups[cat] = groups[cat] || [];
      if(!h.isCategory) groups[cat].push(h);
    });

    grid.innerHTML = '';
    Object.keys(groups).forEach(cat => {
      const column = document.createElement('div');
      column.className = 'category-column';
      column.innerHTML = `<h3 class="category-title">${cat}</h3>`;
      grid.appendChild(column);

      const categoryColumn = grid.lastElementChild;
      groups[cat].forEach(habit => {
        const card = document.createElement('div');
        card.className = 'card';

        const checked = !!todays[habit.id];

        // if this is a custom habit, add edit and delete buttons next to title
        const actionButtons = habit.custom ?
          `<div style="display:flex;gap:6px">
             <button class="edit-btn" data-edit-id="${habit.id}" title="Редактировать">✎</button>
             <button class="delete-btn" data-delete-id="${habit.id}" title="Удалить привычку">✕</button>
           </div>` : '';

        card.innerHTML = `
          <div class="habit-title">
            <div style="display:flex;align-items:center;justify-content:space-between;width:100%">
              <div style="display:flex;align-items:center;gap:12px">
                <div class="checkbox ${checked ? 'checked' : ''}" data-id="${habit.id}"></div>
                <div>
                  <div>${habit.title}</div>
                  <div class="meta">${habit.category}</div>
                </div>
              </div>
              ${actionButtons}
            </div>
          </div>
          <div class="habit-row">
            <div class="habit-left">
              <div class="streak">Streak: <span data-streak="${habit.id}">0</span></div>
            </div>
            <canvas class="mini-canvas" data-mini="${habit.id}"></canvas>
          </div>
        `;

        categoryColumn.appendChild(card);
      });
    });

    // Attach listeners to checkboxes — update persisted today's state immediately so checkbox state survives reload
    // Attach listeners to checkboxes
    grid.addEventListener('click', (e) => {
      const checkbox = e.target.closest('.checkbox');
      if (!checkbox) return;

      const id = checkbox.getAttribute('data-id');
      if (!id) return;

      const isChecked = checkbox.classList.toggle('checked');
      checkbox.textContent = '';

      // persist this toggle for today immediately
      const records = loadRecords();
      const todayKey = formatDate(new Date());
      records[todayKey] = records[todayKey] || {};
      records[todayKey][id] = isChecked;
      saveRecords(records);

      // update mini chart & streaks & progress UI
      const canvas = document.querySelector(`canvas[data-mini="${id}"]`);
      if(canvas) renderMiniChart(canvas, id, records);
      
      // update streak displayed for this habit
      const sEl = document.querySelector(`[data-streak="${id}"]`);
      if(sEl) sEl.textContent = computeStreak(id, records);
      updateProgressUI();
      
      // show a motivating toast
      showToast(MOTIVATIONS[Math.floor(Math.random()*MOTIVATIONS.length)]);

      // check streak milestone and grant mini-reward on multiples of 7
      const streak = computeStreak(id, records);
      if(streak > 0 && streak % 7 === 0){
        const bonus = 5; // mini reward points
        addBonusPoints(bonus);
        updateProgressUI();
        showToastAction(`🎉 Награда! ${streak}-дневный стрик — +${bonus} очков`, 'Окей', ()=>{}, 4000);
      }
    });

    // Attach listeners to delete buttons for custom habits
    grid.querySelectorAll('.delete-btn').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const id = btn.getAttribute('data-delete-id');
        if(!id) return;
        // animate removal (we simply remove after a short delay)
        deleteCustomHabit(id);
      });
    });

    // Attach listeners to edit buttons for custom habits
    grid.querySelectorAll('.edit-btn').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const id = btn.getAttribute('data-edit-id');
        if(!id) return;
        editCustomHabit(id);
      });
    });

    // fill streak values and mini charts
    HABITS.filter(h=>!h.isCategory).forEach(h => {
      const sEl = document.querySelector(`[data-streak="${h.id}"]`);
      if(sEl) sEl.textContent = computeStreak(h.id, records);
      const canvas = document.querySelector(`canvas[data-mini="${h.id}"]`);
      if(canvas) renderMiniChart(canvas, h.id, records);
    });

    // update progress and total points
    updateProgressUI();
    
    // Update statistics for habit cards if available
    if (typeof updateAllHabitMiniCharts === 'function') {
      updateAllHabitMiniCharts();
    }
  }

  // Save today's checked habits into localStorage when user clicks Save Day
  function saveToday(){
    // SaveDay now just ensures today's record exists (we persist on every toggle already),
    // but we compute how many points were recorded for today and show a confirmation.
    const records = loadRecords();
    const todayKey = formatDate(new Date());
    const rec = records[todayKey] || {};
    const pointsGained = Object.keys(rec).filter(k=>rec[k]).length;
    // refresh UI (streaks, charts, points)
    buildDashboard();
    showToast(`День сохранён — получено ${pointsGained} очк(ов)`);
  }

  // Build History page
  function buildHistory(){
    const table = document.getElementById('historyTable');
    if(!table) return;
    const tbody = table.querySelector('tbody');
    const records = loadRecords();
    const rows = Object.keys(records).sort((a,b)=>b.localeCompare(a));
    tbody.innerHTML = '';
    rows.forEach(d => {
      const rec = records[d];
      const doneIds = Object.keys(rec).filter(id => rec[id]);
      const tr = document.createElement('tr');
      const tdDate = document.createElement('td'); tdDate.textContent = d;
      const tdDone = document.createElement('td');
      if(doneIds.length===0) tdDone.textContent = '—';
      else{
        doneIds.forEach(id => {
          // find title in base or custom
          const hb = getHabitById(id);
          const span = document.createElement('span');
          span.className = 'badge';
          span.textContent = hb ? hb.title : id;
          tdDone.appendChild(span);
        });
      }
      const tdPoints = document.createElement('td'); tdPoints.textContent = String(doneIds.length);
      tr.appendChild(tdDate); tr.appendChild(tdDone); tr.appendChild(tdPoints);
      tbody.appendChild(tr);
    });
  }

  // Build Analytics page (Chart.js) - show points per day for last 30 days
  function buildAnalytics(){
    const canvas = document.getElementById('pointsChart');
    if(!canvas) return;
    const records = loadRecords();
    const labels = [];
    const data = [];
    const now = new Date();
    for(let i=29;i>=0;i--){
      const d = new Date(now);
      d.setDate(now.getDate()-i);
      const key = formatDate(d);
      labels.push(key);
      const rec = records[key] || {};
      const pts = Object.keys(rec).filter(k=>rec[k]).length; // points per day = count of habits
      data.push(pts);
    }

    // create Chart.js line
    if(window._pointsChart) window._pointsChart.destroy();
    const ctx = canvas.getContext('2d');
    window._pointsChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Очки в день',
          data: data,
          borderColor: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#22c55e',
          backgroundColor: 'rgba(34,197,94,0.12)',
          tension: 0.3,
          fill: true,
          pointRadius: 3
        }]
      },
      options: {
        responsive:true,
        scales: {
          x: { display:true, ticks:{maxRotation:45,minRotation:0}},
          y: { beginAtZero:true, precision:0 }
        }
      }
    });
  }

  // initialize theme toggles across pages
  function initThemeToggle(){
    const saved = localStorage.getItem(LS_KEYS.THEME) || 'light';
    applyTheme(saved);
    // attach to any theme buttons on page
    document.querySelectorAll('#themeToggle, #themeToggle2, #themeToggle3, #themeToggle4').forEach(btn=>{
      btn && btn.addEventListener('click', ()=> toggleTheme());
    });
  }

  // Page router: call appropriate build depending on presence of elements
  function init(){
    initThemeToggle();
    if(document.getElementById('habitsGrid')){
      buildDashboard();
      // Initialize statistics if available
      if (typeof initializeStatistics === 'function') {
        initializeStatistics();
      }
      const saveBtn = document.getElementById('saveDayBtn');
      saveBtn && saveBtn.addEventListener('click', saveToday);
      // add habit input/button hooks
      const addBtn = document.getElementById('addHabitBtn');
      const input = document.getElementById('newHabitInput');
      const catSelect = document.getElementById('newHabitCategory');
      if(addBtn && input){
        addBtn.addEventListener('click', ()=>{
          const category = catSelect ? catSelect.value : 'Пользовательские';
          // open modal to add (pre-fill from quick input)
          const modalTitleInput = document.getElementById('modalHabitTitle');
          const modalCat = document.getElementById('modalHabitCategory');
          if(modalTitleInput && modalCat){ 
            modalTitleInput.value = input.value; 
            modalCat.value = category;
            // Clear the input after copying to modal
            input.value = '';
          }
          modal.open(null);
        });
        // Enter key
        input.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ addBtn.click(); } });
      }
      // initialize modal event handlers
      initModalHandlers();
    }
    if(document.getElementById('historyTable')) buildHistory();
    if(document.getElementById('pointsChart')) buildAnalytics();
    // adjust charts when theme toggles (listen storage event for multi-tab)
    window.addEventListener('storage', (e)=>{ if(e.key===LS_KEYS.THEME) buildAnalytics(); });
  }

  // DOM ready
  document.addEventListener('DOMContentLoaded', init);

})();
