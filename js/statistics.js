// Константы для временных периодов
const TIME_PERIODS = {
    MORNING: { start: 5, end: 11, label: 'Утро' },
    AFTERNOON: { start: 12, end: 17, label: 'День' },
    EVENING: { start: 18, end: 23, label: 'Вечер' }
};

// Инициализация всех графиков
function initializeStatistics() {
    initTimeDistributionChart();
    initDayComparisonChart();
    initMissedHabitsList();
    updateAllHabitMiniCharts();
}

// График распределения по времени дня
function initTimeDistributionChart() {
    const ctx = document.getElementById('timeDistributionChart').getContext('2d');
    const timeData = getTimeDistributionData();
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.values(TIME_PERIODS).map(period => period.label),
            datasets: [{
                data: timeData,
                backgroundColor: ['#FFA726', '#66BB6A', '#42A5F5'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Получение данных о распределении по времени
function getTimeDistributionData() {
    const habits = JSON.parse(localStorage.getItem('habits') || '[]');
    const completions = JSON.parse(localStorage.getItem('completions') || '[]');
    const today = new Date().toISOString().split('T')[0];
    
    const todayCompletions = completions.filter(c => c.date === today);
    
    return Object.values(TIME_PERIODS).map(period => {
        return todayCompletions.filter(c => {
            const hour = new Date(c.timestamp).getHours();
            return hour >= period.start && hour <= period.end;
        }).length;
    });
}

// График сравнения с предыдущим днем
function initDayComparisonChart() {
    const ctx = document.getElementById('dayComparisonChart').getContext('2d');
    const comparisonData = getDayComparisonData();
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Вчера', 'Сегодня'],
            datasets: [{
                data: comparisonData,
                backgroundColor: ['#E0E0E0', '#42A5F5'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Получение данных для сравнения дней
function getDayComparisonData() {
    const completions = JSON.parse(localStorage.getItem('completions') || '[]');
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    const yesterdayCount = completions.filter(c => c.date === yesterday).length;
    const todayCount = completions.filter(c => c.date === today).length;
    
    return [yesterdayCount, todayCount];
}

// Обновление списка часто пропускаемых привычек
function initMissedHabitsList() {
    const missedHabits = getMissedHabitsStats();
    const container = document.getElementById('missedHabitsList');
    container.innerHTML = '';
    
    missedHabits.forEach(habit => {
        const element = document.createElement('div');
        element.className = 'missed-habit-item';
        element.innerHTML = `
            <span class="habit-name">${habit.title}</span>
            <div class="missed-stats">
                <span class="miss-rate">${Math.round(habit.missRate * 100)}%</span>
                <div class="miss-bar">
                    <div class="miss-fill" style="width: ${habit.missRate * 100}%"></div>
                </div>
            </div>
        `;
        container.appendChild(element);
    });
}

// Получение статистики пропусков
function getMissedHabitsStats() {
    const habits = JSON.parse(localStorage.getItem('habits') || '[]');
    const completions = JSON.parse(localStorage.getItem('completions') || '[]');
    
    return habits.map(habit => {
        const totalDays = getDaysSinceCreation(habit);
        const completedDays = completions.filter(c => c.habitId === habit.id).length;
        const missRate = (totalDays - completedDays) / totalDays;
        
        return {
            id: habit.id,
            title: habit.title,
            missRate: missRate
        };
    })
    .filter(habit => habit.missRate > 0)
    .sort((a, b) => b.missRate - a.missRate)
    .slice(0, 5);
}

// Получение количества дней с создания привычки
function getDaysSinceCreation(habit) {
    const creationDate = new Date(habit.createdAt);
    const today = new Date();
    return Math.ceil((today - creationDate) / (1000 * 60 * 60 * 24));
}

// Мини-график для карточки привычки
function initHabitMiniChart(canvas, habitId) {
    const ctx = canvas.getContext('2d');
    const weeklyData = getWeeklyProgressData(habitId);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
            datasets: [{
                data: weeklyData,
                borderColor: '#42A5F5',
                borderWidth: 2,
                pointRadius: 3,
                pointBackgroundColor: '#42A5F5',
                fill: true,
                backgroundColor: 'rgba(66, 165, 245, 0.1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    display: false,
                    min: 0,
                    max: 1
                },
                x: {
                    display: false
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Получение данных о прогрессе за неделю
function getWeeklyProgressData(habitId) {
    const completions = JSON.parse(localStorage.getItem('completions') || '[]');
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    
    return Array(7).fill(0).map((_, index) => {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + index);
        const dateString = date.toISOString().split('T')[0];
        
        return completions.some(c => c.habitId === habitId && c.date === dateString) ? 1 : 0;
    });
}

// Обновление всех мини-графиков
function updateAllHabitMiniCharts() {
    const habits = JSON.parse(localStorage.getItem('habits') || '[]');
    habits.forEach(habit => {
        const canvas = document.querySelector(`#habit-${habit.id} .weekly-progress`);
        if (canvas) {
            initHabitMiniChart(canvas, habit.id);
        }
    });
}

// Обновление статистики при изменениях
function updateStatistics() {
    const timeChart = Chart.getChart('timeDistributionChart');
    const comparisonChart = Chart.getChart('dayComparisonChart');
    
    if (timeChart) {
        const timeData = getTimeDistributionData();
        timeChart.data.datasets[0].data = timeData;
        timeChart.update();
    }
    
    if (comparisonChart) {
        const comparisonData = getDayComparisonData();
        comparisonChart.data.datasets[0].data = comparisonData;
        comparisonChart.update();
    }
    
    initMissedHabitsList();
    updateAllHabitMiniCharts();
}

// Экспорт функций
export {
    initializeStatistics,
    updateStatistics
};