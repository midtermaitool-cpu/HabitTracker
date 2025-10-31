document.addEventListener('DOMContentLoaded', () => {
  initAnimations();
  initCounters();
  setupContactForm();
});

// Initialize animations
function initAnimations() {
  // Animate on scroll
  const animatedElements = document.querySelectorAll('.feature-card, .benefit-card, .step-card');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, {
    threshold: 0.1
  });

  animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'all 0.6s ease-out';
    observer.observe(el);
  });
}

// Initialize counters
function initCounters() {
  const totalUsers = document.getElementById('totalUsers');
  const habitsTracked = document.getElementById('habitsTracked');
  const streakRecord = document.getElementById('streakRecord');

  if (totalUsers) animateCounter(totalUsers, 0, 1000, 2000);
  if (habitsTracked) animateCounter(habitsTracked, 0, 50000, 2000);
  if (streakRecord) animateCounter(streakRecord, 0, 365, 2000);
}

// Animate counter from start to end value
function animateCounter(element, start, end, duration) {
  const range = end - start;
  const increment = end > start ? 1 : -1;
  const stepTime = Math.abs(Math.floor(duration / range));
  let current = start;
  
  const timer = setInterval(() => {
    current += increment;
    element.textContent = current.toLocaleString();
    
    if (current === end) {
      clearInterval(timer);
      element.textContent = end.toLocaleString() + '+';
    }
  }, stepTime);
}

// Setup contact form
function setupContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = form.querySelector('input[type="email"]').value;
    const message = form.querySelector('textarea').value;
    
    // Here you would typically send the data to a server
    // For now, we'll just show a success message
    showToast('Спасибо за ваше сообщение! Мы свяжемся с вами в ближайшее время.');
    
    form.reset();
  });
}

// Show toast notification
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  // Trigger reflow
  toast.offsetHeight;
  
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}