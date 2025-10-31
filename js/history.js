// Конфигурация статусов
const STATUS_CONFIG = {
    complete: { class: 'status-complete', label: 'Выполнено', threshold: 1 },
    partial: { class: 'status-partial', label: 'Частично', threshold: 0.5 },
    missed: { class: 'status-missed', label: 'Пропущено', threshold: 0 }
};

// Текущие фильтры
let currentFilters = {
    category: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    sortBy: 'date',
    sortDir: 'desc'
};

// Инициализация страницы
document.addEventListener('DOMContentLoaded', () => {
    initializeFilters();
    updateStatistics();
    renderHistoryTable();
    initializeEventListeners();
});

// Инициализация фильтров
function initializeFilters() {
    // Заполнение категорий
    const categorySelect = document.getElementById('categoryFilter');
    const categories = getAllCategories();
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });

    // Установка дат по умолчанию
    const today = new Date();
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    
    document.getElementById('dateFrom').value = formatDate(monthAgo);
    document.getElementById('dateTo').value = formatDate(today);
}

// Получение всех категорий из привычек
function getAllCategories() {
    const habits = HabitTracker.HABITS_BASE.concat(HabitTracker.loadCustomHabits());
    return [...new Set(habits.map(h => h.category))];
}

// Обновление статистики
function updateStatistics() {
    updateWeeklyProgress();
    updateBestHabit();
    updateMonthlyStats();
}

// Обновление прогресса за неделю
function updateWeeklyProgress() {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    
    const records = HabitTracker.loadRecords();
    let completed = 0;
    let total = 0;
    
    for (let d = new Date(weekStart); d <= new Date(); d.setDate(d.getDate() + 1)) {
        const key = formatDate(d);
        if (records[key]) {
            completed += Object.values(records[key]).filter(Boolean).length;
            total += HABITS.length;
        }
    }
    
    const progress = (completed / total) * 100 || 0;
    document.getElementById('weeklyProgress').textContent = `${Math.round(progress)}%`;
    document.getElementById('weeklyProgressBar').style.width = `${progress}%`;
}

// Определение лучшей привычки
function updateBestHabit() {
    const records = HabitTracker.loadRecords();
    let bestStreak = 0;
    let bestHabit = null;
    
    const allHabits = HabitTracker.HABITS_BASE.concat(HabitTracker.loadCustomHabits());
    allHabits.forEach(habit => {
        const streak = HabitTracker.computeStreak(habit.id, records);
        if (streak > bestStreak) {
            bestStreak = streak;
            bestHabit = habit;
        }
    });
    
    if (bestHabit) {
        document.getElementById('bestHabit').textContent = bestHabit.title;
        document.getElementById('bestStreak').textContent = bestStreak;
    }
}

// Обновление месячной статистики
function updateMonthlyStats() {
    const monthStart = new Date();
    monthStart.setMonth(monthStart.getMonth() - 1);
    
    const records = HabitTracker.loadRecords();
    const stats = {
        daysLogged: 0,
        totalCompleted: 0
    };
    
    for (let d = new Date(monthStart); d <= new Date(); d.setDate(d.getDate() + 1)) {
        const key = formatDate(d);
        if (records[key]) {
            stats.daysLogged++;
            stats.totalCompleted += Object.values(records[key]).filter(Boolean).length;
        }
    }
    
    const average = stats.daysLogged ? (stats.totalCompleted / stats.daysLogged).toFixed(1) : 0;
    document.getElementById('monthlyStats').textContent = `${average} привычек/день`;
}

// Рендеринг таблицы истории
function renderHistoryTable() {
    const tbody = document.querySelector('#historyTable tbody');
    const records = HabitTracker.loadRecords();
    let rows = prepareTableData(records);
    
    // Применение фильтров
    rows = filterRows(rows);
    
    // Сортировка
    rows.sort((a, b) => compareRows(a, b));
    
    tbody.innerHTML = '';
    rows.forEach(row => {
        const tr = createTableRow(row);
        tbody.appendChild(tr);
    });
}

// Подготовка данных для таблицы
function prepareTableData(records) {
    return Object.entries(records).map(([date, habits]) => {
        const completed = Object.values(habits).filter(Boolean).length;
        const total = HABITS.length;
        const status = getCompletionStatus(completed / total);
        
        return {
            date,
            habits,
            completed,
            total,
            status,
            categories: getCompletedCategories(habits),
            trend: getWeeklyTrend(date, records),
            points: completed
        };
    });
}

// Получение статуса выполнения
function getCompletionStatus(ratio) {
    if (ratio >= STATUS_CONFIG.complete.threshold) return 'complete';
    if (ratio >= STATUS_CONFIG.partial.threshold) return 'partial';
    return 'missed';
}

// Получение категорий выполненных привычек
function getCompletedCategories(habits) {
    const categories = new Set();
    Object.entries(habits).forEach(([id, completed]) => {
        if (completed) {
            const habit = getHabitById(id);
            if (habit) categories.add(habit.category);
        }
    });
    return Array.from(categories);
}

// Получение тренда за неделю
function getWeeklyTrend(date, records) {
    const trend = [];
    const d = new Date(date);
    for (let i = 6; i >= 0; i--) {
        d.setDate(d.getDate() - 1);
        const key = formatDate(d);
        if (records[key]) {
            const ratio = Object.values(records[key]).filter(Boolean).length / HABITS.length;
            trend.push(ratio);
        } else {
            trend.push(0);
        }
    }
    return trend;
}

// Создание строки таблицы
function createTableRow(data) {
    const tr = document.createElement('tr');
    tr.className = 'history-row';
    
    // Дата
    tr.innerHTML = `
        <td>${formatDisplayDate(data.date)}</td>
        <td>
            <div class="completion-status">
                <span class="status-indicator ${STATUS_CONFIG[data.status].class}"></span>
                ${STATUS_CONFIG[data.status].label}
            </div>
        </td>
        <td>${data.completed} из ${data.total}</td>
        <td>${formatCategories(data.categories)}</td>
        <td>
            <canvas class="sparkline" width="80" height="20" 
                   data-trend="${JSON.stringify(data.trend)}"></canvas>
        </td>
        <td>${data.points}</td>
        <td>
            <button class="action-btn" onclick="showHabitDetails('${data.date}')">
                Детали
            </button>
        </td>
    `;
    
    // Инициализация спарклайна после добавления в DOM
    requestAnimationFrame(() => {
        const canvas = tr.querySelector('.sparkline');
        if (canvas) renderSparkline(canvas, JSON.parse(canvas.dataset.trend));
    });
    
    return tr;
}

// Форматирование даты для отображения
function formatDisplayDate(dateStr) {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('ru-RU').format(date);
}

// Форматирование категорий
function formatCategories(categories) {
    return categories.map(cat => `
        <span class="category-badge">
            ${getCategoryEmoji(cat)} ${cat}
        </span>
    `).join('');
}

// Получение эмодзи для категории
function getCategoryEmoji(category) {
    const emojis = {
        'Учёба / Работа': '📚',
        'Здоровье / Спорт': '🏃',
        'Ментальное здоровье / Релакс': '🧘',
        'Общее развитие': '🎯',
        'Пользовательские': '✨'
    };
    return emojis[category] || '📝';
}

// Рендеринг спарклайна
function renderSparkline(canvas, data) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const max = Math.max(...data, 1);
    
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    data.forEach((val, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (val / max) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
}

// Фильтрация строк
function filterRows(rows) {
    return rows.filter(row => {
        // Фильтр по категории
        if (currentFilters.category && !row.categories.includes(currentFilters.category)) return false;
        
        // Фильтр по статусу
        if (currentFilters.status && row.status !== currentFilters.status) return false;
        
        // Фильтр по датам
        const rowDate = new Date(row.date);
        if (currentFilters.dateFrom && rowDate < new Date(currentFilters.dateFrom)) return false;
        if (currentFilters.dateTo && rowDate > new Date(currentFilters.dateTo)) return false;
        
        return true;
    });
}

// Сравнение строк для сортировки
function compareRows(a, b) {
    const dir = currentFilters.sortDir === 'desc' ? -1 : 1;
    
    if (currentFilters.sortBy === 'date') {
        return dir * (new Date(a.date) - new Date(b.date));
    }
    
    if (currentFilters.sortBy === 'completion') {
        return dir * (a.completed / a.total - b.completed / b.total);
    }
    
    return 0;
}

// Показ деталей привычки
function showHabitDetails(date) {
    const modal = document.getElementById('habitModal');
    const records = HabitTracker.loadRecords();
    const habitData = records[date] || {};
    
    // Заголовок
    document.getElementById('modalTitle').textContent = `Детали за ${formatDisplayDate(date)}`;
    
    // График
    const ctx = document.getElementById('habitDetailChart').getContext('2d');
    renderDetailChart(ctx, date);
    
    // Статистика
    const statsContainer = modal.querySelector('.habit-details-stats');
    renderDetailStats(statsContainer, habitData);
    
    // История
    const historyContainer = modal.querySelector('.habit-details-history');
    renderDetailHistory(historyContainer, date);
    
    modal.classList.add('active');
}

// Рендеринг графика деталей
function renderDetailChart(ctx, date) {
    const data = getDetailChartData(date);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Выполнено',
                data: data.values,
                backgroundColor: getComputedStyle(document.documentElement)
                    .getPropertyValue('--accent').trim()
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }
    });
}

// Инициализация слушателей событий
function initializeEventListeners() {
    // Фильтры
    document.getElementById('categoryFilter').addEventListener('change', e => {
        currentFilters.category = e.target.value;
        renderHistoryTable();
    });
    
    document.getElementById('statusFilter').addEventListener('change', e => {
        currentFilters.status = e.target.value;
        renderHistoryTable();
    });
    
    document.getElementById('dateFrom').addEventListener('change', e => {
        currentFilters.dateFrom = e.target.value;
        renderHistoryTable();
    });
    
    document.getElementById('dateTo').addEventListener('change', e => {
        currentFilters.dateTo = e.target.value;
        renderHistoryTable();
    });
    
    // Сортировка
    document.getElementById('sortDate').addEventListener('click', e => {
        if (currentFilters.sortBy === 'date') {
            currentFilters.sortDir = currentFilters.sortDir === 'desc' ? 'asc' : 'desc';
        } else {
            currentFilters.sortBy = 'date';
            currentFilters.sortDir = 'desc';
        }
        updateSortButtons();
        renderHistoryTable();
    });
    
    document.getElementById('sortCompletion').addEventListener('click', e => {
        if (currentFilters.sortBy === 'completion') {
            currentFilters.sortDir = currentFilters.sortDir === 'desc' ? 'asc' : 'desc';
        } else {
            currentFilters.sortBy = 'completion';
            currentFilters.sortDir = 'desc';
        }
        updateSortButtons();
        renderHistoryTable();
    });
    
    // Закрытие модального окна
    document.getElementById('modalClose').addEventListener('click', () => {
        document.getElementById('habitModal').classList.remove('active');
    });
    
    // Закрытие модального окна по клику вне него
    document.getElementById('habitModal').addEventListener('click', e => {
        if (e.target === e.currentTarget) {
            e.target.classList.remove('active');
        }
    });
}

// Обновление кнопок сортировки
function updateSortButtons() {
    const dateBtn = document.getElementById('sortDate');
    const completionBtn = document.getElementById('sortCompletion');
    
    dateBtn.classList.toggle('active', currentFilters.sortBy === 'date');
    completionBtn.classList.toggle('active', currentFilters.sortBy === 'completion');
    
    const icon = currentFilters.sortDir === 'desc' ? '↓' : '↑';
    dateBtn.querySelector('.sort-icon').textContent = currentFilters.sortBy === 'date' ? icon : '↓';
    completionBtn.querySelector('.sort-icon').textContent = currentFilters.sortBy === 'completion' ? icon : '↓';
}