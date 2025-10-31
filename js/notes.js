// Глобальные переменные
let currentMood = null;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  initNoteEditor();
  loadNotes();
  showInsights();
  attachEventListeners();
});

// Инициализация редактора
function initNoteEditor() {
  // Установка текущей даты
  const dateInput = document.getElementById('noteDate');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  // Загрузка сводки по привычкам
  updateHabitsSummary();
}

// Обновление сводки по привычкам
function updateHabitsSummary() {
  const summaryEl = document.getElementById('habitsSummary');
  if (!summaryEl) return;

  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  const records = HabitTracker.loadRecords();
  const today = HabitTracker.formatDate(new Date());
  const todayData = records[today] || {};

  const completed = habits.filter(h => todayData[h.id]).length;
  const total = habits.length;
  const percentage = Math.round((completed / total) * 100);

  summaryEl.innerHTML = `
    <h4>Сводка за сегодня:</h4>
    <div class="habits-stats">
      <div class="habit-stat">
        <div class="stat-value">${completed}/${total}</div>
        <div class="stat-label">Привычек выполнено</div>
      </div>
      <div class="habit-stat">
        <div class="stat-value">${percentage}%</div>
        <div class="stat-label">Процент выполнения</div>
      </div>
      <div class="habit-stat">
        <div class="stat-value">${computeCurrentStreak()}</div>
        <div class="stat-label">Дней подряд</div>
      </div>
    </div>
  `;
}

// Вычисление текущего стрика
function computeCurrentStreak() {
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  let streak = 0;
  let date = new Date();

  while (true) {
    const dateStr = HabitTracker.formatDate(date);
    const dayData = records[dateStr];
    if (!dayData || habits.some(h => !dayData[h.id])) break;
    streak++;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

// Загрузка заметок
function loadNotes() {
  const notesList = document.getElementById('notesList');
  if (!notesList) return;

  const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '[]');
  const sortSelect = document.getElementById('sortNotes');
  const sortBy = sortSelect ? sortSelect.value : 'newest';

  // Сортировка заметок
  notes.sort((a, b) => {
    if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
    if (sortBy === 'mood') return b.mood?.localeCompare(a.mood);
    return new Date(b.date) - new Date(a.date);
  });

  notesList.innerHTML = notes.map(note => createNoteCard(note)).join('');
}

// Создание карточки заметки
function createNoteCard(note) {
  const date = new Date(note.date).toLocaleDateString('ru-RU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const moodEmoji = {
    great: '😊',
    good: '🙂',
    neutral: '😐',
    bad: '😕',
    awful: '😫'
  }[note.mood] || '';

  return `
    <div class="note-card">
      <div class="note-header">
        <div class="note-meta">
          <div class="note-date">${date}</div>
          <div class="note-mood">${moodEmoji}</div>
        </div>
        <div class="note-actions">
          <button class="btn secondary" onclick="editNote('${note.id}')">✎</button>
          <button class="btn secondary" onclick="deleteNote('${note.id}')">✕</button>
        </div>
      </div>
      <div class="note-body">
        <div class="note-text">${note.text}</div>
        ${note.photos ? `
          <div class="note-photos">
            ${note.photos.map((photo, index) => `
              <img src="${photo}" class="note-photo" 
                   onclick="showPhoto('${photo}')" 
                   alt="Фото ${index + 1}">
            `).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// Сохранение заметки
function saveNote() {
  const dateInput = document.getElementById('noteDate');
  const textArea = document.getElementById('noteText');
  const photoInput = document.getElementById('photoInput');

  if (!dateInput || !textArea) return;

  const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '[]');
  const noteId = Date.now().toString();

  // Подготовка фотографий
  const photos = [];
  if (photoInput && photoInput.files.length > 0) {
    for (const file of photoInput.files) {
      const reader = new FileReader();
      reader.onload = function(e) {
        photos.push(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  const newNote = {
    id: noteId,
    date: dateInput.value,
    text: textArea.value,
    mood: currentMood,
    photos: photos,
    timestamp: Date.now()
  };

  notes.push(newNote);
  localStorage.setItem('habitTracker.notes', JSON.stringify(notes));

  // Очистка формы и обновление списка
  clearNoteForm();
  loadNotes();
  showToast('Запись сохранена');
}

// Очистка формы заметки
function clearNoteForm() {
  const editor = document.getElementById('noteEditor');
  const dateInput = document.getElementById('noteDate');
  const textArea = document.getElementById('noteText');
  const photoInput = document.getElementById('photoInput');
  const previewDiv = document.getElementById('attachmentPreview');
  const moodButtons = document.querySelectorAll('.mood-btn');

  if (editor) editor.style.display = 'none';
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
  if (textArea) textArea.value = '';
  if (photoInput) photoInput.value = '';
  if (previewDiv) previewDiv.innerHTML = '';
  moodButtons.forEach(btn => btn.classList.remove('selected'));
  currentMood = null;
}

// Отображение фото в модальном окне
function showPhoto(src) {
  const modal = document.getElementById('photoModal');
  const modalImg = document.getElementById('modalImage');
  if (!modal || !modalImg) return;

  modalImg.src = src;
  modal.classList.add('show');
}

// Генерация инсайтов
function showInsights() {
  const insightsList = document.getElementById('insightsList');
  if (!insightsList) return;

  const insights = generateInsights();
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

// Генерация инсайтов на основе данных
function generateInsights() {
  const insights = [];
  const records = HabitTracker.loadRecords();
  const habits = [...HabitTracker.HABITS_BASE, ...HabitTracker.loadCustomHabits()];
  
  // Проверяем сегодняшний прогресс
  const today = HabitTracker.formatDate(new Date());
  const todayData = records[today] || {};
  const completed = habits.filter(h => todayData[h.id]).length;
  const percentage = Math.round((completed / habits.length) * 100);

  if (percentage >= 80) {
    insights.push({
      icon: '🎯',
      title: 'Отличный день!',
      description: `Вы выполнили ${percentage}% привычек сегодня — прекрасный результат!`
    });
  }

  // Проверяем стрик
  const streak = computeCurrentStreak();
  if (streak >= 3) {
    insights.push({
      icon: '🔥',
      title: 'Серия продолжается',
      description: `У вас уже ${streak} дней подряд с выполненными привычками!`
    });
  }

  // Анализируем тренды
  const lastWeek = getLastWeekData(records, habits);
  const avgCompletion = Math.round(
    lastWeek.reduce((sum, day) => sum + day.percentage, 0) / lastWeek.length
  );

  if (avgCompletion > 70) {
    insights.push({
      icon: '📈',
      title: 'Стабильный прогресс',
      description: `Средний процент выполнения за неделю: ${avgCompletion}%`
    });
  }

  return insights;
}

// Получение данных за последнюю неделю
function getLastWeekData(records, habits) {
  const result = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = HabitTracker.formatDate(date);
    const dayData = records[dateStr] || {};
    
    const completed = habits.filter(h => dayData[h.id]).length;
    const percentage = Math.round((completed / habits.length) * 100);
    
    result.push({ date: dateStr, completed, percentage });
  }

  return result;
}

// Обработчики событий
function attachEventListeners() {
  // Кнопка новой записи
  document.getElementById('newNoteBtn')?.addEventListener('click', () => {
    const editor = document.getElementById('noteEditor');
    if (editor) {
      editor.style.display = 'block';
      editor.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Закрытие редактора
  document.getElementById('closeEditor')?.addEventListener('click', clearNoteForm);
  document.getElementById('cancelNote')?.addEventListener('click', clearNoteForm);

  // Сохранение записи
  document.getElementById('saveNote')?.addEventListener('click', saveNote);

  // Кнопки настроения
  document.getElementById('moodPicker')?.addEventListener('click', e => {
    if (e.target.classList.contains('mood-btn')) {
      document.querySelectorAll('.mood-btn').forEach(btn => 
        btn.classList.remove('selected'));
      e.target.classList.add('selected');
      currentMood = e.target.dataset.mood;
    }
  });

  // Подсказки
  document.querySelectorAll('.prompt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const textArea = document.getElementById('noteText');
      if (!textArea) return;
      const prompt = btn.dataset.prompt;
      textArea.value += (textArea.value ? '\n\n' : '') + prompt + '\n';
      textArea.focus();
    });
  });

  // Предпросмотр фото
  document.getElementById('photoInput')?.addEventListener('change', function(e) {
    const preview = document.getElementById('attachmentPreview');
    if (!preview) return;

    preview.innerHTML = '';
    for (const file of this.files) {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = document.createElement('img');
        img.src = e.target.result;
        img.className = 'attachment-thumbnail';
        preview.appendChild(img);
      };
      reader.readAsDataURL(file);
    }
  });

  // Закрытие модального окна с фото
  document.querySelector('.close-modal')?.addEventListener('click', () => {
    const modal = document.getElementById('photoModal');
    if (modal) modal.classList.remove('show');
  });

  // Сортировка заметок
  document.getElementById('sortNotes')?.addEventListener('change', loadNotes);

  // Поиск по заметкам
  document.getElementById('searchNotes')?.addEventListener('input', function(e) {
    const query = e.target.value.toLowerCase();
    const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '[]');
    const filtered = notes.filter(note => 
      note.text.toLowerCase().includes(query) || 
      new Date(note.date).toLocaleDateString().includes(query)
    );

    const notesList = document.getElementById('notesList');
    if (notesList) {
      notesList.innerHTML = filtered.map(createNoteCard).join('');
    }
  });
}

// Делаем функции глобальными
window.deleteNote = function(noteId) {
  if (!confirm('Вы уверены, что хотите удалить эту заметку?')) {
    return;
  }

  const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '[]');
  const updatedNotes = notes.filter(note => note.id !== noteId);
  
  localStorage.setItem('habitTracker.notes', JSON.stringify(updatedNotes));
  
  // Обновляем отображение
  loadNotes();
  showToast('Заметка удалена');
};

// Также делаем глобальной функцию редактирования
window.editNote = function(noteId) {
  const notes = JSON.parse(localStorage.getItem('habitTracker.notes') || '[]');
  const note = notes.find(n => n.id === noteId);
  if (!note) return;

  // Показываем редактор
  const editor = document.getElementById('noteEditor');
  if (editor) {
    editor.style.display = 'block';
    editor.scrollIntoView({ behavior: 'smooth' });
  }

  // Заполняем поля данными заметки
  const dateInput = document.getElementById('noteDate');
  const textArea = document.getElementById('noteText');
  
  if (dateInput) dateInput.value = note.date;
  if (textArea) textArea.value = note.text;

  // Устанавливаем настроение
  if (note.mood) {
    const moodBtn = document.querySelector(`.mood-btn[data-mood="${note.mood}"]`);
    if (moodBtn) {
      document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
      moodBtn.classList.add('selected');
      currentMood = note.mood;
    }
  }

  // Показываем фотографии если есть
  const previewDiv = document.getElementById('attachmentPreview');
  if (previewDiv && note.photos) {
    previewDiv.innerHTML = note.photos.map(photo => `
      <img src="${photo}" class="attachment-thumbnail" alt="Фото">
    `).join('');
  }
};

// Отображение уведомления
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  
  toast.textContent = message;
  toast.className = 'toast show';
  setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}