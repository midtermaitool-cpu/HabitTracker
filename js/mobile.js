// Инициализация Sortable для drag & drop
function initSortable() {
    const habitsList = document.getElementById('habitsGrid');
    
    Sortable.create(habitsList, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        dragClass: 'sortable-drag',
        handle: '.habit-card', // Перетаскивание за всю карточку
        onEnd: function(evt) {
            const habits = JSON.parse(localStorage.getItem('habits') || '[]');
            const item = habits.splice(evt.oldIndex, 1)[0];
            habits.splice(evt.newIndex, 0, item);
            localStorage.setItem('habits', JSON.stringify(habits));
            showToast('Порядок привычек обновлен');
        }
    });
}

// Инициализация свайпов для мобильных устройств
function initSwipeGestures() {
    const habitCards = document.querySelectorAll('.habit-card');
    
    habitCards.forEach(card => {
        const hammer = new Hammer(card);
        const checkbox = card.querySelector('input[type="checkbox"]');
        
        // Настройка распознавания горизонтального свайпа
        hammer.get('swipe').set({ direction: Hammer.DIRECTION_HORIZONTAL });
        
        // Обработка свайпа влево и вправо
        hammer.on('swipe', function(ev) {
            if (ev.direction === Hammer.DIRECTION_RIGHT) {
                // Свайп вправо - отметить как выполненное
                if (!checkbox.checked) {
                    checkbox.checked = true;
                    checkbox.dispatchEvent(new Event('change'));
                    
                    // Анимация подтверждения
                    card.classList.add('swipe-complete');
                    setTimeout(() => card.classList.remove('swipe-complete'), 500);
                }
            } else if (ev.direction === Hammer.DIRECTION_LEFT) {
                // Свайп влево - отменить выполнение
                if (checkbox.checked) {
                    checkbox.checked = false;
                    checkbox.dispatchEvent(new Event('change'));
                    
                    // Анимация отмены
                    card.classList.add('swipe-cancel');
                    setTimeout(() => card.classList.remove('swipe-cancel'), 500);
                }
            }
        });
    });
}

// Обновление привычек с поддержкой мобильных функций
function refreshHabitsWithMobileSupport() {
    // Вызывается после обновления списка привычек
    initSwipeGestures();
}

// Определение мобильного устройства
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Инициализация мобильных функций
document.addEventListener('DOMContentLoaded', function() {
    if (isMobileDevice()) {
        // Добавляем класс для мобильной версии
        document.body.classList.add('mobile-device');
    }
    
    initSortable();
    initSwipeGestures();
    
    // Наблюдатель за изменениями в списке привычек
    const habitsGrid = document.getElementById('habitsGrid');
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                refreshHabitsWithMobileSupport();
            }
        });
    });
    
    observer.observe(habitsGrid, { childList: true });
});