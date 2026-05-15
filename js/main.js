// Мобильное меню
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
const heroText = document.getElementById('heroText');

burger.addEventListener('click', () => {
  nav.classList.toggle('open');
  heroText.classList.toggle('shifted');
});

// Закрытие меню при клике на ссылку
const menuLinks = document.querySelectorAll('.menu a');
menuLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    // Проверяем, не является ли ссылка специальной (для слайдера)
    if (!link.hasAttribute('onclick')) {
      if (window.innerWidth <= 991) {
        nav.classList.remove('open');
        heroText.classList.remove('shifted');
      }
    }
  });
});

// Слайдер услуг
class ServicesSlider {
  constructor() {
    this.slides = document.querySelectorAll('.service-card');
    this.dots = document.querySelectorAll('.slider-dot');
    this.prevBtn = document.querySelector('.prev-btn');
    this.nextBtn = document.querySelector('.next-btn');
    this.currentSlide = 0;
    this.totalSlides = this.slides.length;
    
    this.init();
  }
  
  init() {
    // Инициализация первого слайда
    this.updateSlide();
    
    // Обработчики для кнопок
    this.prevBtn.addEventListener('click', () => this.prevSlide());
    this.nextBtn.addEventListener('click', () => this.nextSlide());
    
    // Обработчики для точек
    this.dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        const slideIndex = parseInt(e.target.dataset.slide);
        this.showSlide(slideIndex);
      });
    });
    
    // Автопрокрутка каждые 5 секунд
    this.startAutoSlide();
    
    // Остановка автопрокрутки при наведении
    const sliderContainer = document.querySelector('.services-slider');
    sliderContainer.addEventListener('mouseenter', () => this.stopAutoSlide());
    sliderContainer.addEventListener('mouseleave', () => this.startAutoSlide());
  }
  
  updateSlide() {
    // Убираем класс active со всех слайдов и точек
    this.slides.forEach(slide => {
      slide.classList.remove('active', 'prev', 'next');
    });
    this.dots.forEach(dot => dot.classList.remove('active'));
    
    // Добавляем классы для текущего, предыдущего и следующего слайдов
    this.slides[this.currentSlide].classList.add('active');
    
    const prevIndex = this.currentSlide === 0 ? this.totalSlides - 1 : this.currentSlide - 1;
    const nextIndex = this.currentSlide === this.totalSlides - 1 ? 0 : this.currentSlide + 1;
    
    this.slides[prevIndex].classList.add('prev');
    this.slides[nextIndex].classList.add('next');
    
    // Активируем соответствующую точку
    this.dots[this.currentSlide].classList.add('active');
  }
  
  showSlide(index) {
    this.currentSlide = index;
    this.updateSlide();
    this.restartAutoSlide();
  }
  
  prevSlide() {
    this.currentSlide = this.currentSlide === 0 ? this.totalSlides - 1 : this.currentSlide - 1;
    this.updateSlide();
    this.restartAutoSlide();
  }
  
  nextSlide() {
    this.currentSlide = this.currentSlide === this.totalSlides - 1 ? 0 : this.currentSlide + 1;
    this.updateSlide();
    this.restartAutoSlide();
  }
  
  startAutoSlide() {
    this.autoSlideInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }
  
  stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }
  
  restartAutoSlide() {
    this.stopAutoSlide();
    this.startAutoSlide();
  }
}

// Функция для плавной прокрутки
function smoothScrollTo(element) {
  const targetPosition = element.getBoundingClientRect().top + window.pageYOffset;
  const startPosition = window.pageYOffset;
  const distance = targetPosition - startPosition;
  const duration = 800;
  let start = null;

  function animation(currentTime) {
    if (start === null) start = currentTime;
    const timeElapsed = currentTime - start;
    const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
    window.scrollTo(0, run);
    if (timeElapsed < duration) requestAnimationFrame(animation);
  }

  function easeInOutQuad(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return c / 2 * t * t + b;
    t--;
    return -c / 2 * (t * (t - 2) - 1) + b;
  }

  requestAnimationFrame(animation);
}

// Глобальная функция для показа слайда из меню
window.showSlide = function(index) {
  slider.showSlide(index);
  
  // Прокрутка к секции услуг на всех устройствах
  const servicesSection = document.getElementById('services');
  if (servicesSection) {
    smoothScrollTo(servicesSection);
  }
  
  // Закрытие меню на мобильном
  if (window.innerWidth <= 991) {
    nav.classList.remove('open');
    heroText.classList.remove('shifted');
  }
  
  return false;
};

// Инициализация слайдера после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  window.slider = new ServicesSlider();
});

// Закрытие меню при изменении размера окна
window.addEventListener('resize', () => {
  if (window.innerWidth > 991) {
    nav.classList.remove('open');
    heroText.classList.remove('shifted');
  }
});

// Обработка кликов по ссылкам в подменю услуг
document.querySelectorAll('.submenu a[onclick]').forEach(link => {
  link.addEventListener('click', function(e) {
    // Получаем индекс слайда из onclick атрибута
    const match = this.getAttribute('onclick').match(/showSlide\((\d+)\)/);
    if (match) {
      const slideIndex = parseInt(match[1]);
      showSlide(slideIndex);
      e.preventDefault();
    }
  });
});

// Форма обратной связи (простая локальная версия)
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('feedbackForm');
  const serviceTags = document.querySelectorAll('.service-tag');
  const selectedServiceInput = document.getElementById('selectedService');
  const submitBtn = document.getElementById('submitBtn');
  const successMessage = document.getElementById('successMessage');
  
  // Массив для хранения выбранных услуг
  let selectedServices = [];
  
  // Обработчик выбора услуг (множественный выбор)
  serviceTags.forEach(tag => {
    tag.addEventListener('click', function() {
      const service = this.getAttribute('data-service');
      
      // Проверяем, выбрана ли уже эта услуга
      const index = selectedServices.indexOf(service);
      
      if (index === -1) {
        // Добавляем услугу
        selectedServices.push(service);
        this.classList.add('selected');
      } else {
        // Удаляем услугу
        selectedServices.splice(index, 1);
        this.classList.remove('selected');
      }
      
      // Обновляем скрытое поле (через запятую)
      selectedServiceInput.value = selectedServices.join(', ');
    });
  });
  
  // Обработчик отправки формы
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Получаем данные формы
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const message = document.getElementById('userMessage').value.trim();
    const services = selectedServices; // Используем массив
    
    // Проверяем обязательные поля
    if (!name) {
      alert('Пожалуйста, введите ваше имя');
      document.getElementById('userName').focus();
      return;
    }
    
    if (!email) {
      alert('Пожалуйста, введите ваш email');
      document.getElementById('userEmail').focus();
      return;
    }
    
    // Проверяем формат email
    if (!isValidEmail(email)) {
      alert('Пожалуйста, введите корректный email адрес\nПример: user@example.com');
      document.getElementById('userEmail').focus();
      return;
    }
    
    // Блокируем кнопку отправки
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';
    
    // Имитация задержки отправки (1 секунда)
    setTimeout(function() {
      // Показываем сообщение об успехе
      successMessage.classList.add('show');
      
      // Очищаем форму
      form.reset();
      
      // Сбрасываем выбранные услуги
      serviceTags.forEach(t => t.classList.remove('selected'));
      selectedServices = [];
      selectedServiceInput.value = '';
      
      // Возвращаем кнопку в исходное состояние
      submitBtn.disabled = false;
      submitBtn.textContent = 'Отправить заявку';
      
      // Скрываем сообщение через 5 секунд
      setTimeout(function() {
        successMessage.classList.remove('show');
      }, 5000);
      
      // Выводим в консоль для проверки (опционально)
      console.log('Форма отправлена:');
      console.log('Имя:', name);
      console.log('Email:', email);
      console.log('Сообщение:', message);
      console.log('Выбранные услуги:', services);
      
    }, 1000);
  });
  
  // Функция проверки email
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
});