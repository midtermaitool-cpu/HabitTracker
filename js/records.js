// Функции для работы со страницей рекордов

// Загрузка и отображение рекордов
function loadAndDisplayRecords() {
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  
  displayStreakRecords(records, habits);
  displayBestDays(records, habits);
  updateBadges(records, habits);
}

// Отображение рекордов по стрикам
function displayStreakRecords(records, habits) {
  const streaksList = document.getElementById('streakRecords');
  if (!streaksList) return;

  // Вычисляем максимальные стрики для каждой привычки
  const streaks = habits.map(habit => {
    const maxStreak = computeMaxStreak(habit.id, records);
    return {
      id: habit.id,
      title: habit.title,
      streak: maxStreak,
      category: habit.category
    };
  }).sort((a, b) => b.streak - a.streak);

  streaksList.innerHTML = streaks.map(record => `
    <div class="record-item">
      <div class="record-icon">🔥</div>
      <div class="record-info">
        <div class="record-title">${record.title}</div>
        <div class="record-details">${record.category}</div>
      </div>
      <div class="record-value">${record.streak} дней</div>
    </div>
  `).join('');
}

// Отображение лучших дней
function displayBestDays(records, habits) {
  const bestDaysList = document.getElementById('bestDaysList');
  if (!bestDaysList) return;

  // Находим дни с максимальным количеством выполненных привычек
  const days = Object.keys(records).map(date => {
    const completed = Object.values(records[date]).filter(Boolean).length;
    const total = habits.length;
    const percentage = (completed / total) * 100;
    return { date, completed, total, percentage };
  }).sort((a, b) => b.percentage - a.percentage).slice(0, 5);

  bestDaysList.innerHTML = days.map(day => `
    <div class="record-item">
      <div class="record-icon">📅</div>
      <div class="record-info">
        <div class="record-title">${formatDate(day.date)}</div>
        <div class="record-details">${day.completed} из ${day.total} привычек</div>
      </div>
      <div class="record-value">${Math.round(day.percentage)}%</div>
    </div>
  `).join('');
}

// Обновление бейджей
function updateBadges(records, habits) {
  updateStreakBadges(records, habits);
  updateHabitCountBadges(habits);
  updateSpecialBadges(records, habits);
}

// Обновление бейджей за стрики
function updateStreakBadges(records, habits) {
  const streakGoals = {
    7: { id: 'streak7Badge', progress: 'streak7Progress' },
    14: { id: 'streak14Badge', progress: 'streak14Progress' },
    30: { id: 'streak30Badge', progress: 'streak30Progress' }
  };

  // Находим максимальный стрик среди всех привычек
  const maxStreak = Math.max(...habits.map(h => computeMaxStreak(h.id, records)));

  Object.entries(streakGoals).forEach(([goal, elements]) => {
    const badge = document.getElementById(elements.id);
    const progress = document.getElementById(elements.progress);
    if (!badge || !progress) return;

    const percentage = Math.min((maxStreak / parseInt(goal)) * 100, 100);
    progress.style.width = `${percentage}%`;

    if (maxStreak >= parseInt(goal)) {
      badge.classList.add('achieved');
    } else {
      badge.classList.remove('achieved');
    }
  });
}

// Обновление бейджей за количество привычек
function updateHabitCountBadges(habits) {
  const countGoals = {
    5: { id: 'habits5Badge', progress: 'habits5Progress' },
    10: { id: 'habits10Badge', progress: 'habits10Progress' },
    20: { id: 'habits20Badge', progress: 'habits20Progress' }
  };

  const habitCount = habits.length;

  Object.entries(countGoals).forEach(([goal, elements]) => {
    const badge = document.getElementById(elements.id);
    const progress = document.getElementById(elements.progress);
    if (!badge || !progress) return;

    const percentage = Math.min((habitCount / parseInt(goal)) * 100, 100);
    progress.style.width = `${percentage}%`;

    if (habitCount >= parseInt(goal)) {
      badge.classList.add('achieved');
    } else {
      badge.classList.remove('achieved');
    }
  });
}

// Обновление особых бейджей
function updateSpecialBadges(records, habits) {
  // Проверка на идеальную неделю
  const perfectWeek = checkPerfectWeek(records, habits);
  const perfectWeekBadge = document.getElementById('perfectWeekBadge');
  if (perfectWeekBadge) {
    perfectWeekBadge.classList.toggle('achieved', perfectWeek);
  }

  // Проверка на мастера категории
  const categoryMaster = checkCategoryMaster(records, habits);
  const categoryMasterBadge = document.getElementById('categoryMasterBadge');
  if (categoryMasterBadge) {
    categoryMasterBadge.classList.toggle('achieved', categoryMaster);
  }

  // Проверка на чемпиона месяца
  const monthlyChampion = checkMonthlyChampion(records, habits);
  const monthlyChampionBadge = document.getElementById('monthlyChampionBadge');
  if (monthlyChampionBadge) {
    monthlyChampionBadge.classList.toggle('achieved', monthlyChampion);
  }
}

// Вспомогательные функции

// Вычисление максимального стрика для привычки
function computeMaxStreak(habitId, records) {
  let maxStreak = 0;
  let currentStreak = 0;

  const dates = Object.keys(records).sort();
  
  dates.forEach((date, index) => {
    if (records[date][habitId]) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  });

  return maxStreak;
}

// Проверка на идеальную неделю
function checkPerfectWeek(records, habits) {
  const lastWeek = getLastWeekDates();
  return lastWeek.every(date => {
    const dayRecord = records[date] || {};
    return habits.every(habit => dayRecord[habit.id]);
  });
}

// Проверка на мастера категории
function checkCategoryMaster(records, habits) {
  const categories = {};
  habits.forEach(habit => {
    if (!categories[habit.category]) {
      categories[habit.category] = {
        total: 0,
        completed: 0
      };
    }
    
    Object.values(records).forEach(day => {
      categories[habit.category].total++;
      if (day[habit.id]) {
        categories[habit.category].completed++;
      }
    });
  });

  return Object.values(categories).some(cat => 
    cat.total > 0 && (cat.completed / cat.total) >= 0.9
  );
}

// Проверка на чемпиона месяца
function checkMonthlyChampion(records, habits) {
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  
  const monthRecords = Object.entries(records)
    .filter(([date]) => {
      const recordDate = new Date(date);
      return recordDate.getMonth() === thisMonth && 
             recordDate.getFullYear() === thisYear;
    });

  const completionRate = monthRecords.reduce((sum, [_, day]) => {
    const completed = Object.values(day).filter(Boolean).length;
    return sum + (completed / habits.length);
  }, 0) / (monthRecords.length || 1);

  return completionRate >= 0.8; // 80% выполнение за месяц
}

// Показ всплывающего уведомления о новом рекорде
function showRecordPopup(message) {
  const popup = document.getElementById('recordPopup');
  const messageEl = document.getElementById('recordMessage');
  
  if (!popup || !messageEl) return;
  
  messageEl.textContent = message;
  popup.classList.add('show');
  
  setTimeout(() => {
    popup.classList.remove('show');
  }, 3000);
}

// Форматирование даты
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// Получение дат последней недели
function getLastWeekDates() {
  const dates = [];
  const now = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    dates.push(HabitTracker.formatDate(date));
  }
  
  return dates;
}

// Обработчик изменения сортировки
document.getElementById('sortSelect')?.addEventListener('change', function(e) {
  loadAndDisplayRecords();
});

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  loadAndDisplayRecords();
});