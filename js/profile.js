// Profile functionality
(function(){
  // Constants
  const LS_KEYS = {
    PROFILE: 'habitTracker.profile',
    CHALLENGES: 'habitTracker.challenges',
    SETTINGS: 'habitTracker.settings'
  };

  // Level thresholds
  const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000];

  // Categories configuration
  const CATEGORIES = {
    health: { icon: '💪', color: '#22c55e' },
    mind: { icon: '🧠', color: '#8b5cf6' },
    productivity: { icon: '⚡', color: '#f59e0b' },
    social: { icon: '🤝', color: '#3b82f6' },
    creativity: { icon: '🎨', color: '#ec4899' }
  };

  // Default emojis for avatar selection
  const DEFAULT_EMOJIS = ['😊', '🌟', '🚀', '🎯', '💪', '🌱', '🎨', '📚', '🎮', '🎵', '🏃', '⭐'];

  // Sample challenges
  const CHALLENGES = [
    {
      id: 'c1',
      title: '7 дней без соцсетей',
      icon: '📱',
      duration: 7,
      points: 50,
      description: 'Проведите неделю без социальных сетей'
    },
    {
      id: 'c2',
      title: '30 дней медитации',
      icon: '🧘',
      duration: 30,
      points: 150,
      description: 'Медитируйте по 10 минут каждый день'
    },
    {
      id: 'c3',
      title: 'Ранний подъем',
      icon: '🌅',
      duration: 14,
      points: 100,
      description: 'Просыпайтесь в 6:00 две недели подряд'
    }
  ];

  // Profile data structure
  class Profile {
    constructor(data = {}) {
      this.name = data.name || 'Гость';
      this.avatar = data.avatar || '😊';
      this.points = data.points || 0;
      this.streakDays = data.streakDays || 0;
      this.completedChallenges = data.completedChallenges || [];
      this.activeChallenges = data.activeChallenges || [];
      this.settings = data.settings || {
        theme: 'light',
        waterUnit: 'ml',
        pushNotifications: false,
        emailNotifications: false,
        email: ''
      };
    }

    save() {
      localStorage.setItem(LS_KEYS.PROFILE, JSON.stringify(this));
    }

    static load() {
      try {
        const data = JSON.parse(localStorage.getItem(LS_KEYS.PROFILE));
        return new Profile(data);
      } catch (e) {
        return new Profile();
      }
    }

    getLevel() {
      let level = 1;
      let progress = 0;
      let pointsToNext = 0;

      for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
        if (this.points >= LEVEL_THRESHOLDS[i]) {
          level = i + 1;
        } else {
          const current = LEVEL_THRESHOLDS[i - 1];
          const next = LEVEL_THRESHOLDS[i];
          progress = (this.points - current) / (next - current);
          pointsToNext = next - this.points;
          break;
        }
      }

      return { level, progress, pointsToNext };
    }
  }

  // UI Elements
  const elements = {
    avatar: document.getElementById('avatarDisplay'),
    name: document.getElementById('profileName'),
    editBtn: document.getElementById('editProfileBtn'),
    form: document.getElementById('profileForm'),
    nameInput: document.getElementById('nameInput'),
    emojiGrid: document.getElementById('emojiGrid'),
    saveBtn: document.getElementById('saveProfileBtn'),
    activeChallenges: document.getElementById('activeChallenges'),
    availableChallenges: document.getElementById('availableChallenges'),
    userLevel: document.getElementById('userLevel'),
    levelProgress: document.getElementById('levelProgress'),
    pointsToNext: document.getElementById('pointsToNext'),
    categoryProgress: document.getElementById('categoryProgress'),
    exportBtn: document.getElementById('exportData'),
    importBtn: document.getElementById('importData'),
    resetBtn: document.getElementById('resetData'),
    settings: {
      waterUnit: document.getElementById('waterUnit'),
      pushNotifications: document.getElementById('pushNotifications'),
      emailNotifications: document.getElementById('emailNotifications'),
      email: document.getElementById('emailInput'),
      themeButtons: document.querySelectorAll('.theme-btn')
    },
    stats: {
      totalHabits: document.getElementById('totalHabits'),
      totalPoints: document.getElementById('totalPoints'),
      currentStreak: document.getElementById('currentStreak'),
      completedHabits: document.getElementById('completedHabits'),
      totalChallenges: document.getElementById('totalChallenges')
    }
  };

  // Current profile instance
  let currentProfile = Profile.load();

  // Initialize emoji grid
  function initEmojiGrid() {
    elements.emojiGrid.innerHTML = DEFAULT_EMOJIS.map(emoji => 
      `<div class="emoji-option" data-emoji="${emoji}">${emoji}</div>`
    ).join('');

    elements.emojiGrid.addEventListener('click', (e) => {
      const emoji = e.target.closest('.emoji-option');
      if (emoji) {
        currentProfile.avatar = emoji.dataset.emoji;
        elements.avatar.textContent = currentProfile.avatar;
      }
    });
  }

  // Update profile display
  function updateProfileDisplay() {
    elements.avatar.textContent = currentProfile.avatar;
    elements.name.textContent = currentProfile.name;
    updateStats();
  }

  // Update statistics
  function updateStats() {
    // Get data from localStorage (assuming main.js provides these functions)
    const habits = JSON.parse(localStorage.getItem('habitTracker.records') || '{}');
    const today = new Date().toISOString().split('T')[0];
    const todayHabits = habits[today] || {};
    
    elements.stats.totalHabits.textContent = `${Object.keys(habits).length} привычек`;
    elements.stats.totalPoints.textContent = `${currentProfile.points} очков`;
    elements.stats.currentStreak.textContent = currentProfile.streakDays;
    elements.stats.completedHabits.textContent = Object.values(todayHabits).filter(Boolean).length;
    elements.stats.totalChallenges.textContent = currentProfile.completedChallenges.length;

    // Update level info
    const levelInfo = currentProfile.getLevel();
    elements.userLevel.textContent = `Уровень ${levelInfo.level}`;
    elements.levelProgress.querySelector('.progress-fill').style.width = `${levelInfo.progress * 100}%`;
    elements.pointsToNext.textContent = levelInfo.pointsToNext;

    // Update category progress
    updateCategoryProgress();
  }

  // Update category progress
  function updateCategoryProgress() {
    if (!elements.categoryProgress) return;

    const habits = JSON.parse(localStorage.getItem('habitTracker.records') || '{}');
    const categories = {};

    // Calculate completion for each category
    Object.values(habits).forEach(dayData => {
      Object.entries(dayData).forEach(([habitId, completed]) => {
        const habit = HabitTracker.HABITS_BASE.find(h => h.id === habitId) || 
                     HabitTracker.loadCustomHabits().find(h => h.id === habitId);
        
        if (habit) {
          const category = habit.category || 'other';
          if (!categories[category]) {
            categories[category] = { total: 0, completed: 0 };
          }
          categories[category].total++;
          if (completed) categories[category].completed++;
        }
      });
    });

    // Render category progress
    elements.categoryProgress.innerHTML = Object.entries(categories).map(([category, data]) => {
      const percentage = Math.round((data.completed / data.total) * 100);
      const categoryInfo = CATEGORIES[category] || { icon: '📌', color: '#64748b' };
      
      return `
        <div class="category-card">
          <div class="category-header">
            <div class="category-icon" style="background: ${categoryInfo.color}20; color: ${categoryInfo.color}">
              ${categoryInfo.icon}
            </div>
            <h4>${category.charAt(0).toUpperCase() + category.slice(1)}</h4>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${percentage}%; background: ${categoryInfo.color}"></div>
          </div>
          <div class="category-stats">
            <span>${data.completed}/${data.total} выполнено</span>
            <span>${percentage}%</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render challenges
  function renderChallenges() {
    // Active challenges
    elements.activeChallenges.innerHTML = currentProfile.activeChallenges.map(challenge => {
      const ch = CHALLENGES.find(c => c.id === challenge.id);
      if (!ch) return '';
      const progress = Math.min(100, (challenge.days / ch.duration) * 100);
      return `
        <div class="challenge-card">
          <div class="challenge-header">
            <div class="challenge-icon">${ch.icon}</div>
            <div>
              <h3 class="challenge-title">${ch.title}</h3>
              <div class="challenge-duration">${challenge.days} из ${ch.duration} дней</div>
            </div>
          </div>
          <div class="challenge-progress">
            <div class="progress-bar">
              <div class="progress-fill" style="width:${progress}%"></div>
            </div>
          </div>
          <div class="challenge-info">
            <span>Прогресс: ${Math.round(progress)}%</span>
            <span>${ch.duration - challenge.days} дней осталось</span>
          </div>
          <div class="challenge-reward">
            <div class="reward-badge">+${ch.points} очков</div>
            <div style="margin-left:auto;display:flex;gap:8px;">
              <button class="btn-mark-day" data-challenge="${ch.id}">Отметить день</button>
              <button class="btn-leave" data-challenge="${ch.id}">Покинуть</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Available challenges
    const availableChallenges = CHALLENGES.filter(ch => 
      !currentProfile.activeChallenges.find(ac => ac.id === ch.id)
    );

    elements.availableChallenges.innerHTML = availableChallenges.map(ch => `
      <div class="challenge-card">
        <div class="challenge-header">
          <div class="challenge-icon">${ch.icon}</div>
          <div>
            <h3 class="challenge-title">${ch.title}</h3>
            <div class="challenge-duration">${ch.duration} дней</div>
          </div>
        </div>
        <p>${ch.description}</p>
        <div class="challenge-reward">
          <div class="reward-badge">+${ch.points} очков</div>
          <button class="btn-join" data-challenge="${ch.id}">Присоединиться</button>
        </div>
      </div>
    `).join('');
  }

  // Join challenge
  function joinChallenge(challengeId) {
    const challenge = CHALLENGES.find(ch => ch.id === challengeId);
    if (!challenge) return;
    // prevent duplicate
    if (currentProfile.activeChallenges.find(ac => ac.id === challengeId)) {
      showToast('Вы уже участвуете в этом челлендже');
      return;
    }

    currentProfile.activeChallenges.push({
      id: challengeId,
      startDate: new Date().toISOString(),
      days: 0
    });

    currentProfile.save();
    renderChallenges();
    showToast('Вы присоединились к челленджу!');
  }

  // Advance a challenge by one day (mark progress)
  function advanceChallengeDay(challengeId) {
    const ac = currentProfile.activeChallenges.find(c => c.id === challengeId);
    const ch = CHALLENGES.find(c => c.id === challengeId);
    if (!ac || !ch) return;

    ac.days = (ac.days || 0) + 1;

    // if completed
    if (ac.days >= ch.duration) {
      // award points and move to completed
      currentProfile.points = (currentProfile.points || 0) + (ch.points || 0);
      currentProfile.completedChallenges = currentProfile.completedChallenges || [];
      currentProfile.completedChallenges.push({ id: ch.id, finishedAt: new Date().toISOString() });

      // remove from active
      currentProfile.activeChallenges = currentProfile.activeChallenges.filter(x => x.id !== challengeId);
      showToast(`Челлендж "${ch.title}" завершён! +${ch.points} очков`);
    } else {
      showToast('День отмечен');
    }

    currentProfile.save();
    renderChallenges();
  }

  // Leave / cancel a challenge
  function leaveChallenge(challengeId) {
    const ac = currentProfile.activeChallenges.find(c => c.id === challengeId);
    if (!ac) return;

    if (!confirm('Покинуть челлендж? Прогресс будет потерян.')) return;

    currentProfile.activeChallenges = currentProfile.activeChallenges.filter(x => x.id !== challengeId);
    currentProfile.save();
    renderChallenges();
    showToast('Вы покинули челлендж');
  }

  // Event listeners
  function initEventListeners() {
    // Edit profile button
    elements.editBtn.addEventListener('click', () => {
      elements.form.style.display = 'block';
      elements.nameInput.value = currentProfile.name;
      
      // Set current settings values
      elements.settings.waterUnit.value = currentProfile.settings.waterUnit;
      elements.settings.pushNotifications.checked = currentProfile.settings.pushNotifications;
      elements.settings.emailNotifications.checked = currentProfile.settings.emailNotifications;
      elements.settings.email.value = currentProfile.settings.email;
    });

    // Save profile button
    elements.saveBtn.addEventListener('click', () => {
      currentProfile.name = elements.nameInput.value.trim() || 'Гость';
      currentProfile.settings = {
        waterUnit: elements.settings.waterUnit.value,
        pushNotifications: elements.settings.pushNotifications.checked,
        emailNotifications: elements.settings.emailNotifications.checked,
        email: elements.settings.email.value
      };
      currentProfile.save();
      elements.form.style.display = 'none';
      updateProfileDisplay();
      showToast('Профиль обновлен!');
    });

    // Theme buttons
    elements.settings.themeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        document.documentElement.classList.toggle('dark-theme', theme === 'dark');
        elements.settings.themeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentProfile.settings.theme = theme;
        currentProfile.save();
      });
    });

    // Data management
    elements.exportBtn?.addEventListener('click', exportData);
    elements.importBtn?.addEventListener('click', importData);
    elements.resetBtn?.addEventListener('click', resetData);

    // Join challenge buttons
    elements.availableChallenges.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-join');
      if (btn) {
        joinChallenge(btn.dataset.challenge);
      }
    });

    // Active challenge controls (mark day / leave)
    elements.activeChallenges.addEventListener('click', (e) => {
      const mark = e.target.closest('.btn-mark-day');
      const leave = e.target.closest('.btn-leave');
      if (mark) {
        advanceChallengeDay(mark.dataset.challenge);
      }
      if (leave) {
        leaveChallenge(leave.dataset.challenge);
      }
    });
  }

  // Export user data
  function exportData() {
    const data = {
      profile: currentProfile,
      records: JSON.parse(localStorage.getItem('habitTracker.records') || '{}'),
      customHabits: JSON.parse(localStorage.getItem('habitTracker.customHabits') || '[]'),
      notes: JSON.parse(localStorage.getItem('habitTracker.notes') || '[]')
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'habit-tracker-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Данные экспортированы');
  }

  // Import user data
  function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = function(e) {
        try {
          const data = JSON.parse(e.target.result);
          
          if (data.profile) {
            currentProfile = new Profile(data.profile);
            currentProfile.save();
          }
          if (data.records) localStorage.setItem('habitTracker.records', JSON.stringify(data.records));
          if (data.customHabits) localStorage.setItem('habitTracker.customHabits', JSON.stringify(data.customHabits));
          if (data.notes) localStorage.setItem('habitTracker.notes', JSON.stringify(data.notes));
          
          updateProfileDisplay();
          renderChallenges();
          showToast('Данные импортированы');
        } catch (err) {
          showToast('Ошибка при импорте данных', 'error');
        }
      };
      
      reader.readAsText(file);
    };
    
    input.click();
  }

  // Reset user data
  function resetData() {
    if (confirm('Вы уверены? Все данные будут удалены безвозвратно.')) {
      localStorage.removeItem(LS_KEYS.PROFILE);
      localStorage.removeItem('habitTracker.records');
      localStorage.removeItem('habitTracker.customHabits');
      localStorage.removeItem('habitTracker.notes');
      
      currentProfile = new Profile();
      updateProfileDisplay();
      renderChallenges();
      showToast('Данные сброшены');
    }
  }

  // Toast notification
  function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Initialize everything
  function init() {
    initEmojiGrid();
    updateProfileDisplay();
    renderChallenges();
    initEventListeners();

    // Initialize theme
    const theme = currentProfile.settings.theme || 'light';
    document.documentElement.classList.toggle('dark-theme', theme === 'dark');
    elements.settings.themeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
  }

  // expose join function and challenges list globally so other pages can reuse
  window.joinChallenge = joinChallenge;
  window.CHALLENGES = CHALLENGES;
  window.advanceChallengeDay = advanceChallengeDay;
  window.leaveChallenge = leaveChallenge;

  // Start when DOM is ready
  document.addEventListener('DOMContentLoaded', init);
})();