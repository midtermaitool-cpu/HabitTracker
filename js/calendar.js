// Calendar functionality
let currentDate = new Date();
let selectedDate = null;

// Инициализация календаря
function initCalendar() {
  updateCalendarMonth();
  attachEventListeners();
  loadDayNotes();
  showInsights();
}

// Обновление месяца в календаре
function updateCalendarMonth() {
  const monthTitle = document.getElementById('currentMonth');
  const grid = document.getElementById('calendarGrid');
  if (!monthTitle || !grid) return;

  // Обновляем заголовок
  monthTitle.textContent = currentDate.toLocaleString('ru-RU', { 
    month: 'long', 
    year: 'numeric' 
  });

  // Получаем данные для календаря
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startPadding = (firstDay.getDay() + 6) % 7; // Понедельник = 0
  const totalDays = lastDay.getDate();

  // Загружаем данные о привычках
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];

  // Очищаем и заполняем сетку
  grid.innerHTML = '';
  
  // Добавляем пустые ячейки в начале
  for (let i = 0; i < startPadding; i++) {
    grid.appendChild(createEmptyDay());
  }

  // Добавляем дни месяца
  for (let day = 1; day <= totalDays; day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dayStr = HabitTracker.formatDate(date);
    const dayData = records[dayStr] || {};
    
    // Вычисляем статус выполнения
    const completed = habits.filter(h => dayData[h.id]).length;
    const total = habits.length;
    const status = getCompletionStatus(completed, total);

    grid.appendChild(createDayCell(day, status, dayStr));
  }
}

// Создание пустой ячейки
function createEmptyDay() {
  const div = document.createElement('div');
  div.className = 'calendar-day empty';
  return div;
}

// Создание ячейки дня
function createDayCell(day, status, dateStr) {
  const div = document.createElement('div');
  div.className = 'calendar-day';
  div.dataset.date = dateStr;
  
  if (dateStr === selectedDate) {
    div.classList.add('selected');
  }

  const dateDiv = document.createElement('div');
  dateDiv.className = 'date';
  dateDiv.textContent = day;

  const completionDiv = document.createElement('div');
  completionDiv.className = `completion status-${status}`;

  div.appendChild(dateDiv);
  div.appendChild(completionDiv);

  div.addEventListener('click', () => selectDate(dateStr));
  div.addEventListener('mouseover', (e) => showTooltip(e, dateStr));
  div.addEventListener('mouseout', hideTooltip);

  return div;
}

// Получение статуса выполнения
function getCompletionStatus(completed, total) {
  if (completed === 0) return 'missed';
  if (completed === total) return 'success';
  return 'partial';
}

// Выбор даты
function selectDate(dateStr) {
  // Убираем предыдущее выделение
  const prevSelected = document.querySelector('.calendar-day.selected');
  if (prevSelected) {
    prevSelected.classList.remove('selected');
  }

  // Выделяем новый день
  const newSelected = document.querySelector(`.calendar-day[data-date="${dateStr}"]`);
  if (newSelected) {
    newSelected.classList.add('selected');
    newSelected.classList.add('highlight');
    setTimeout(() => newSelected.classList.remove('highlight'), 300);
  }

  selectedDate = dateStr;
  updateDayPanel(dateStr);
}

// Обновление панели дня
function updateDayPanel(dateStr) {
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  const dayData = records[dateStr] || {};

  // Обновляем заголовок
  const selectedDateEl = document.getElementById('selectedDate');
  if (selectedDateEl) {
    selectedDateEl.textContent = new Date(dateStr).toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }

  // Обновляем список привычек
  const habitsContainer = document.getElementById('dayHabits');
  if (habitsContainer) {
    habitsContainer.innerHTML = habits.map(habit => `
      <div class="habit-item">
        <div class="habit-checkbox ${dayData[habit.id] ? 'checked' : ''}" 
             data-habit-id="${habit.id}"></div>
        <div class="habit-info">
          <div class="habit-title">${habit.title}</div>
          <div class="habit-category">${habit.category}</div>
        </div>
      </div>
    `).join('');

    // Добавляем обработчики для чекбоксов
    habitsContainer.querySelectorAll('.habit-checkbox').forEach(checkbox => {
      checkbox.addEventListener('click', () => toggleHabit(checkbox, dateStr));
    });
  }

  // Обновляем статистику дня
  updateDayStats(dateStr, habits, dayData);

  // Загружаем заметки
  loadDayNotes(dateStr);

  // Показываем панель
  const dayPanel = document.getElementById('dayPanel');
  if (dayPanel) {
    dayPanel.style.display = 'block';
  }
}

// Переключение состояния привычки
function toggleHabit(checkbox, dateStr) {
  const habitId = checkbox.dataset.habitId;
  const records = HabitTracker.loadRecords();
  records[dateStr] = records[dateStr] || {};
  records[dateStr][habitId] = !records[dateStr][habitId];
  
  // Сохраняем изменения
  localStorage.setItem(HabitTracker.LS_KEYS.RECORDS, JSON.stringify(records));
  
  // Обновляем UI
  checkbox.classList.toggle('checked');
  updateCalendarMonth();
  updateDayStats(dateStr);
  showInsights();
}

// Обновление статистики дня
function updateDayStats(dateStr, habits = null, dayData = null) {
  if (!habits) {
    habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  }
  if (!dayData) {
    const records = HabitTracker.loadRecords();
    dayData = records[dateStr] || {};
  }

  const completed = habits.filter(h => dayData[h.id]).length;
  const total = habits.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  // Обновляем показатели
  const completionEl = document.getElementById('dayCompletionRate');
  if (completionEl) completionEl.textContent = `${percentage}%`;

  const pointsEl = document.getElementById('dayPoints');
  if (pointsEl) pointsEl.textContent = String(completed);

  const streakEl = document.getElementById('dayStreak');
  if (streakEl) {
    const streak = computeStreakAtDate(dateStr);
    streakEl.textContent = String(streak);
  }
}

// Вычисление стрика на определенную дату
function computeStreakAtDate(dateStr) {
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  
  let streak = 0;
  let currentDate = new Date(dateStr);

  while (true) {
    const key = HabitTracker.formatDate(currentDate);
    const dayData = records[key];
    
    if (!dayData || habits.some(h => !dayData[h.id])) {
      break;
    }
    
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
}

// Работа с заметками
function loadDayNotes(dateStr) {
  const notesTextarea = document.getElementById('dayNotes');
  if (!notesTextarea) return;

  const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '{}');
  notesTextarea.value = notes[dateStr] || '';

  // Сохранение при изменении
  const saveNotesBtn = document.getElementById('saveNotes');
  if (saveNotesBtn) {
    saveNotesBtn.onclick = () => {
      const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '{}');
      notes[dateStr] = notesTextarea.value;
      localStorage.setItem('habitTracker.notes', JSON.stringify(notes));
      showToast('Заметки сохранены');
    };
  }
}

// Показ подсказок
function showInsights() {
  const insightsContainer = document.getElementById('calendarInsights');
  if (!insightsContainer) return;

  const insights = [];
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];

  // Проверяем пропущенные дни
  const missedDays = checkMissedDays(records, habits);
  if (missedDays > 1) {
    insights.push({
      type: 'warning',
      message: `Вы пропустили ${missedDays} дня подряд. Не теряйте мотивацию!`
    });
  }

  // Проверяем идеальную неделю
  if (checkPerfectWeek(records, habits)) {
    insights.push({
      type: 'success',
      message: '🎉 Поздравляем! У вас идеальная неделя!'
    });
  }

  insightsContainer.innerHTML = insights.map(insight => `
    <div class="insight-message ${insight.type}">
      ${insight.message}
    </div>
  `).join('');
}

// Проверка пропущенных дней
function checkMissedDays(records, habits) {
  let missedCount = 0;
  const today = new Date();
  
  for (let i = 1; i <= 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = HabitTracker.formatDate(date);
    const dayData = records[dateStr];

    if (!dayData || habits.some(h => !dayData[h.id])) {
      missedCount++;
    } else {
      break;
    }
  }

  return missedCount;
}

// Проверка идеальной недели
function checkPerfectWeek(records, habits) {
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = HabitTracker.formatDate(date);
    const dayData = records[dateStr];

    if (!dayData || habits.some(h => !dayData[h.id])) {
      return false;
    }
  }

  return true;
}

// Всплывающие подсказки
function showTooltip(event, dateStr) {
  const tooltip = document.getElementById('calendarTooltip');
  if (!tooltip) return;

  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  const dayData = records[dateStr] || {};

  const completed = habits.filter(h => dayData[h.id]).length;
  const total = habits.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  tooltip.innerHTML = `
    <div>Выполнено: ${completed} из ${total}</div>
    <div>Прогресс: ${percentage}%</div>
  `;

  const rect = event.target.getBoundingClientRect();
  tooltip.style.left = `${rect.left + rect.width / 2}px`;
  tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
  tooltip.classList.add('show');
}

function hideTooltip() {
  const tooltip = document.getElementById('calendarTooltip');
  if (tooltip) {
    tooltip.classList.remove('show');
  }
}

// Обработчики событий
function attachEventListeners() {
  const prevMonthBtn = document.getElementById('prevMonth');
  const nextMonthBtn = document.getElementById('nextMonth');
  const closePanelBtn = document.getElementById('closeDayPanel');

  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      currentDate.setMonth(currentDate.getMonth() - 1);
      updateCalendarMonth();
      showInsights();
    });
  }

  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      currentDate.setMonth(currentDate.getMonth() + 1);
      updateCalendarMonth();
      showInsights();
    });
  }

  if (closePanelBtn) {
    closePanelBtn.addEventListener('click', () => {
      const dayPanel = document.getElementById('dayPanel');
      if (dayPanel) {
        dayPanel.style.display = 'none';
      }
      selectedDate = null;
      const selected = document.querySelector('.calendar-day.selected');
      if (selected) {
        selected.classList.remove('selected');
      }
    });
  }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', initCalendar);