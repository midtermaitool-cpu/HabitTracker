// Profile functionality
(function(){
  // Constants
  const LS_KEYS = {
    PROFILE: 'habitTracker.profile',
    CHALLENGES: 'habitTracker.challenges'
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

    currentProfile.activeChallenges.push({
      id: challengeId,
      startDate: new Date().toISOString(),
      days: 0
    });

    currentProfile.save();
    renderChallenges();
    showToast('Вы присоединились к челленджу!');
  }

  // Event listeners
  function initEventListeners() {
    // Edit profile button
    elements.editBtn.addEventListener('click', () => {
      elements.form.style.display = 'block';
      elements.nameInput.value = currentProfile.name;
    });

    // Save profile button
    elements.saveBtn.addEventListener('click', () => {
      currentProfile.name = elements.nameInput.value.trim() || 'Гость';
      currentProfile.save();
      elements.form.style.display = 'none';
      updateProfileDisplay();
      showToast('Профиль обновлен!');
    });

    // Join challenge buttons
    elements.availableChallenges.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-join');
      if (btn) {
        joinChallenge(btn.dataset.challenge);
      }
    });
  }

  // Toast notification
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => {
      toast.style.display = 'none';
    }, 3000);
  }

  // Initialize everything
  function init() {
    initEmojiGrid();
    updateProfileDisplay();
    renderChallenges();
    initEventListeners();
  }

  // Start when DOM is ready
  document.addEventListener('DOMContentLoaded', init);
})();