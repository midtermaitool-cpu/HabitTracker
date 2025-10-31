// Get DOM elements
const pointsChart = document.getElementById('pointsChart');
const categoryPieChart = document.getElementById('categoryPieChart');
const longestStreakEl = document.getElementById('longestStreak');
const weeklyAverageEl = document.getElementById('weeklyAverage');
const monthlyAverageEl = document.getElementById('monthlyAverage');
const insightsList = document.getElementById('insightsList');

// Filter elements
const categoryFilter = document.getElementById('categoryFilter');
const habitFilter = document.getElementById('habitFilter');
const periodFilter = document.getElementById('periodFilter');

// Progress bars
const progressBars = {
  thisWeek: {
    bar: document.getElementById('thisWeekProgress'),
    value: document.getElementById('thisWeekValue')
  },
  lastWeek: {
    bar: document.getElementById('lastWeekProgress'),
    value: document.getElementById('lastWeekValue')
  },
  thisMonth: {
    bar: document.getElementById('thisMonthProgress'),
    value: document.getElementById('thisMonthValue')
  },
  lastMonth: {
    bar: document.getElementById('lastMonthProgress'),
    value: document.getElementById('lastMonthValue')
  }
};

// Load data from localStorage
function loadData() {
  const habits = JSON.parse(localStorage.getItem('habits')) || [];
  const history = JSON.parse(localStorage.getItem('history')) || [];
  return { habits, history };
}

// Initialize charts
function initCharts() {
  const { habits, history } = loadData();
  
  // Points over time chart
  const last30Days = [...Array(30)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  const pointsData = last30Days.map(date => {
    const entry = history.find(h => h.date === date);
    return entry ? entry.points : 0;
  });

  new Chart(pointsChart, {
    type: 'line',
    data: {
      labels: last30Days.map(date => new Date(date).toLocaleDateString('ru-RU')),
      datasets: [{
        label: 'Очки',
        data: pointsData,
        borderColor: getComputedStyle(document.documentElement).getPropertyValue('--accent'),
        tension: 0.4,
        fill: false
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });

  // Category pie chart
  const categories = {};
  habits.forEach(habit => {
    categories[habit.category] = categories[habit.category] || { completed: 0, total: 0 };
    const habitHistory = history.flatMap(h => h.habits.filter(hh => hh.id === habit.id));
    categories[habit.category].completed += habitHistory.filter(h => h.completed).length;
    categories[habit.category].total += habitHistory.length;
  });

  new Chart(categoryPieChart, {
    type: 'pie',
    data: {
      labels: Object.keys(categories),
      datasets: [{
        data: Object.values(categories).map(c => (c.completed / c.total * 100) || 0),
        backgroundColor: [
          '#4CAF50',
          '#2196F3',
          '#FFC107',
          '#9C27B0',
          '#FF5722'
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'right'
        }
      }
    }
  });
}

// Update streak statistics
function updateStreakStats() {
  const { history } = loadData();
  
  // Find longest streak
  let currentStreak = 0;
  let longestStreak = 0;
  
  history.sort((a, b) => new Date(b.date) - new Date(a.date));
  
  history.forEach((day, i) => {
    if (day.habits.every(h => h.completed)) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
  });

  longestStreakEl.textContent = longestStreak;

  // Calculate averages
  const weeklyTotal = history.slice(0, 7).reduce((sum, day) => 
    sum + day.habits.filter(h => h.completed).length, 0);
  const monthlyTotal = history.slice(0, 30).reduce((sum, day) => 
    sum + day.habits.filter(h => h.completed).length, 0);

  weeklyAverageEl.textContent = (weeklyTotal / 7).toFixed(1);
  monthlyAverageEl.textContent = (monthlyTotal / 30).toFixed(1);
}

// Update period comparison
function updatePeriodComparison() {
  const { history } = loadData();
  
  // This week vs last week
  const thisWeek = history.slice(0, 7);
  const lastWeek = history.slice(7, 14);
  
  const thisWeekCompletion = thisWeek.reduce((sum, day) => 
    sum + (day.habits.filter(h => h.completed).length / day.habits.length), 0) / 7 * 100;
  
  const lastWeekCompletion = lastWeek.reduce((sum, day) => 
    sum + (day.habits.filter(h => h.completed).length / day.habits.length), 0) / 7 * 100;

  progressBars.thisWeek.bar.style.setProperty('--progress', `${thisWeekCompletion}%`);
  progressBars.thisWeek.value.textContent = `${thisWeekCompletion.toFixed(0)}%`;
  
  progressBars.lastWeek.bar.style.setProperty('--progress', `${lastWeekCompletion}%`);
  progressBars.lastWeek.value.textContent = `${lastWeekCompletion.toFixed(0)}%`;

  // This month vs last month
  const thisMonth = history.slice(0, 30);
  const lastMonth = history.slice(30, 60);

  const thisMonthCompletion = thisMonth.reduce((sum, day) => 
    sum + (day.habits.filter(h => h.completed).length / day.habits.length), 0) / 30 * 100;
  
  const lastMonthCompletion = lastMonth.reduce((sum, day) => 
    sum + (day.habits.filter(h => h.completed).length / day.habits.length), 0) / 30 * 100;

  progressBars.thisMonth.bar.style.setProperty('--progress', `${thisMonthCompletion}%`);
  progressBars.thisMonth.value.textContent = `${thisMonthCompletion.toFixed(0)}%`;
  
  progressBars.lastMonth.bar.style.setProperty('--progress', `${lastMonthCompletion}%`);
  progressBars.lastMonth.value.textContent = `${lastMonthCompletion.toFixed(0)}%`;
}

// Generate insights
function generateInsights() {
  const { habits, history } = loadData();
  const insights = [];

  // Category performance
  const categoryStats = {};
  habits.forEach(habit => {
    if (!categoryStats[habit.category]) {
      categoryStats[habit.category] = { completed: 0, total: 0 };
    }
    const habitHistory = history.flatMap(h => h.habits.filter(hh => hh.id === habit.id));
    categoryStats[habit.category].completed += habitHistory.filter(h => h.completed).length;
    categoryStats[habit.category].total += habitHistory.length;
  });

  const bestCategory = Object.entries(categoryStats)
    .sort((a, b) => (b[1].completed / b[1].total) - (a[1].completed / a[1].total))[0];

  if (bestCategory) {
    insights.push({
      icon: '🏆',
      title: 'Лучшая категория',
      description: `Вы лучше всего выполняете привычки в категории "${bestCategory[0]}"`
    });
  }

  // Perfect weeks
  const weeks = {};
  history.forEach(day => {
    const weekNum = Math.floor(new Date(day.date).getTime() / (7 * 24 * 60 * 60 * 1000));
    if (!weeks[weekNum]) weeks[weekNum] = [];
    weeks[weekNum].push(day);
  });

  const perfectWeeks = Object.values(weeks)
    .filter(week => week.every(day => day.habits.every(h => h.completed)));

  if (perfectWeeks.length > 0) {
    insights.push({
      icon: '⭐',
      title: 'Идеальные недели',
      description: `У вас ${perfectWeeks.length} ${perfectWeeks.length === 1 ? 'неделя' : 'недели'} со 100% выполнением!`
    });
  }

  // Render insights
  insightsList.innerHTML = insights.map(insight => `
    <div class="insight-card">
      <div class="insight-icon">${insight.icon}</div>
      <div class="insight-content">
        <div class="insight-title">${insight.title}</div>
        <div class="insight-description">${insight.description}</div>
      </div>
    </div>
  `).join('');
}

// Initialize filters
function initFilters() {
  const { habits } = loadData();
  
  // Populate category filter
  const categories = [...new Set(habits.map(h => h.category))];
  categoryFilter.innerHTML = `
    <option value="all">Все категории</option>
    ${categories.map(category => `
      <option value="${category}">${category}</option>
    `).join('')}
  `;

  // Populate habit filter
  habitFilter.innerHTML = `
    <option value="all">Все привычки</option>
    ${habits.map(habit => `
      <option value="${habit.id}">${habit.title}</option>
    `).join('')}
  `;

  // Add event listeners
  [categoryFilter, habitFilter, periodFilter].forEach(filter => {
    filter.addEventListener('change', updateCharts);
  });
}

// Update charts based on filters
function updateCharts() {
  initCharts();
  updateStreakStats();
  updatePeriodComparison();
  generateInsights();
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  updateCharts();
});