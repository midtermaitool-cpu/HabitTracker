document.addEventListener('DOMContentLoaded', () => {
  renderChallengesPage();
});

function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem('habitTracker.profile')) || {};
    return p;
  } catch (e) {
    return {};
  }
}

function saveProfile(profile) {
  localStorage.setItem('habitTracker.profile', JSON.stringify(profile));
}

function renderChallengesPage() {
  const availableEl = document.getElementById('availableChallenges');
  const activeEl = document.getElementById('activeChallenges');
  if (!availableEl || !activeEl) return;

  // prefer shared CHALLENGES if provided by profile.js
  const CHS = window.CHALLENGES || [
    { id: 'c1', title: '7 дней без соцсетей', icon: '📱', duration: 7, points: 50, description: 'Проведите неделю без социальных сетей' },
    { id: 'c2', title: '30 дней медитации', icon: '🧘', duration: 30, points: 150, description: 'Медитируйте по 10 минут каждый день' },
    { id: 'c3', title: 'Ранний подъем', icon: '🌅', duration: 14, points: 100, description: 'Просыпайтесь в 6:00 две недели подряд' }
  ];

  const profile = loadProfile();
  profile.activeChallenges = profile.activeChallenges || [];

  const available = CHS.filter(ch => !profile.activeChallenges.find(ac => ac.id === ch.id));

  availableEl.innerHTML = available.map(ch => `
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

  activeEl.innerHTML = profile.activeChallenges.map(ac => {
    const ch = CHS.find(c => c.id === ac.id) || { title: ac.id, duration: ac.duration || 0, points: 0 };
    const progress = Math.min(100, ((ac.days || 0) / ch.duration) * 100);
    return `
      <div class="challenge-card">
        <div class="challenge-header">
          <div class="challenge-icon">${ch.icon || '🏅'}</div>
          <div>
            <h3 class="challenge-title">${ch.title}</h3>
            <div class="challenge-duration">${ac.days || 0} из ${ch.duration} дней</div>
          </div>
        </div>
        <div class="challenge-progress">
          <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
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

  // wire join buttons
  document.querySelectorAll('.btn-join').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.dataset.challenge;
      if (window.joinChallenge) {
        // prefer central join implementation
        window.joinChallenge(id);
        // re-render after short delay to allow profile.js to update UI
        setTimeout(renderChallengesPage, 200);
      } else {
        // local join
        profile.activeChallenges.push({ id, startDate: new Date().toISOString(), days: 0 });
        saveProfile(profile);
        showToast('Вы присоединились к челленджу!');
        renderChallengesPage();
      }
    });
  });

  // wire active controls: mark day and leave
  document.querySelectorAll('.btn-mark-day').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.challenge;
      if (window.advanceChallengeDay) {
        window.advanceChallengeDay(id);
        setTimeout(renderChallengesPage, 200);
      } else {
        const ac = profile.activeChallenges.find(x => x.id === id);
        if (ac) {
          ac.days = (ac.days || 0) + 1;
          // if finished move to completed
          const ch = CHS.find(c => c.id === id);
          if (ch && ac.days >= ch.duration) {
            profile.points = (profile.points || 0) + (ch.points || 0);
            profile.completedChallenges = profile.completedChallenges || [];
            profile.completedChallenges.push({ id, finishedAt: new Date().toISOString() });
            profile.activeChallenges = profile.activeChallenges.filter(x => x.id !== id);
            showToast('Челлендж завершён');
          } else {
            showToast('День отмечен');
          }
          saveProfile(profile);
          renderChallengesPage();
        }
      }
    });
  });

  document.querySelectorAll('.btn-leave').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.challenge;
      if (window.leaveChallenge) {
        window.leaveChallenge(id);
        setTimeout(renderChallengesPage, 200);
      } else {
        if (!confirm('Покинуть челлендж?')) return;
        profile.activeChallenges = profile.activeChallenges.filter(x => x.id !== id);
        saveProfile(profile);
        showToast('Вы покинули челлендж');
        renderChallengesPage();
      }
    });
  });
}

function showToast(message) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = message;
  t.className = 'toast show';
  setTimeout(() => t.className = 'toast', 2500);
}
