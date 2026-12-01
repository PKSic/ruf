// ==========================================
// 1. КУРСЫ (добавляй или меняй сколько нужно)
// ==========================================
const COURSES = [
  {
    name: '[ВСТАВИТЬ НАЗВАНИЕ КУРСА 1]',
    price: '[ВСТАВИТЬ ЦЕНУ]',
    description: '[ВСТАВИТЬ ОПИСАНИЕ КУРСА 1]',
    image: '' // путь к картинке, например: 'img/course1.jpg'
  },
  {
    name: '[ВСТАВИТЬ НАЗВАНИЕ КУРСА 2]',
    price: '[ВСТАВИТЬ ЦЕНУ]',
    description: '[ВСТАВИТЬ ОПИСАНИЕ КУРСА 2]',
    image: ''
  },
  {
    name: '[ВСТАВИТЬ НАЗВАНИЕ КУРСА 3]',
    price: '[ВСТАВИТЬ ЦЕНУ]',
    description: '[ВСТАВИТЬ ОПИСАНИЕ КУРСА 3]',
    image: ''
  }
];

// ==========================================
// 2. ЦЕНЫ ЗА 1 ЗАНЯТИЕ ДЛЯ КАЛЬКУЛЯТОРА
// ==========================================
const TARIFF_PRICES = {
  profitable: 1000,  // Выгодный
  comfortable: 1500, // Комфортный
  intensive: 2000    // Усиленный
};

const STORAGE_KEY = 'patrik_english_purchases';

// --- СЛАЙДЕР ОТЗЫВОВ (Главная) ---
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevReview');
const nextBtn = document.getElementById('nextReview');

if (slides.length && prevBtn && nextBtn) {
  let currentSlide = 0;

  function showSlide(index) {
    slides.forEach((s) => s.classList.remove('active'));
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
  }

  prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));
}

// --- КАТАЛОГ КУРСОВ И КАЛЬКУЛЯТОР (Каталог) ---
const coursesList = document.getElementById('coursesList');
if (coursesList) {
  coursesList.innerHTML = COURSES.map((course) => {
    const imgHtml = course.image
      ? `<img src="${course.image}" alt="${course.name}" class="course-img">`
      : `<div class="course-img">[ВСТАВИТЬ ФОТО]</div>`;

    return `
      <div class="card">
        ${imgHtml}
        <h3>${course.name}</h3>
        <p>${course.description}</p>
        <div class="course-price">${course.price}</div>
        <a href="enroll.html?course=${encodeURIComponent(course.name)}" class="btn btn-green">Записаться</a>
      </div>
    `;
  }).join('');
}

const calcDuration = document.getElementById('calcDuration');
const calcCount = document.getElementById('calcCount');
const calcTariff = document.getElementById('calcTariff');
const calcTotal = document.getElementById('calcTotal');

if (calcDuration && calcCount && calcTariff && calcTotal) {
  function updateCalc() {
    const durationCoef = parseFloat(calcDuration.value);
    const count = Math.max(1, parseInt(calcCount.value, 10) || 1);
    const basePrice = TARIFF_PRICES[calcTariff.value] || 0;
    const total = Math.round(basePrice * durationCoef * count);
    calcTotal.textContent = total.toLocaleString('ru-RU');
  }

  calcDuration.addEventListener('change', updateCalc);
  calcCount.addEventListener('input', updateCalc);
  calcTariff.addEventListener('change', updateCalc);
  updateCalc();
}

// --- СТРАНИЦА ЗАПИСИ И ВАЛИДАЦИЯ (Запись) ---
const enrollForm = document.getElementById('enrollForm');
const courseSelect = document.getElementById('course');

if (enrollForm && courseSelect) {
  courseSelect.innerHTML = '<option value="">-- Выберите курс --</option>' +
    COURSES.map((c) => `<option value="${c.name}">${c.name}</option>`).join('');

  const urlCourse = new URLSearchParams(window.location.search).get('course');
  if (urlCourse) {
    courseSelect.value = urlCourse;
  }

  const phoneInput = document.getElementById('phone');
  phoneInput.addEventListener('input', () => {
    let digits = phoneInput.value.replace(/\D/g, '');
    if (digits.startsWith('7') || digits.startsWith('8')) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 10);

    let formatted = '';
    if (digits.length > 0) formatted = '+7(' + digits.slice(0, 3);
    if (digits.length >= 4) formatted += ')-' + digits.slice(3, 6);
    if (digits.length >= 7) formatted += '-' + digits.slice(6, 8);
    if (digits.length >= 9) formatted += '-' + digits.slice(8, 10);
    phoneInput.value = formatted;
  });

  enrollForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fio = document.getElementById('fio').value.trim();
    const phone = phoneInput.value.trim();
    const email = document.getElementById('email').value.trim();
    const course = courseSelect.value;

    const fioError = document.getElementById('fioError');
    const phoneError = document.getElementById('phoneError');
    const emailError = document.getElementById('emailError');
    const courseError = document.getElementById('courseError');
    const successMsg = document.getElementById('successMsg');

    fioError.textContent = '';
    phoneError.textContent = '';
    emailError.textContent = '';
    courseError.textContent = '';
    successMsg.textContent = '';

    let valid = true;

    if (!/^[А-Яа-яЁё\s]+$/.test(fio)) {
      fioError.textContent = 'Только кириллица и пробелы';
      valid = false;
    }

    if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(phone)) {
      phoneError.textContent = 'Формат: +7(XXX)-XXX-XX-XX';
      valid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailError.textContent = 'Некорректный email';
      valid = false;
    }

    if (!course) {
      courseError.textContent = 'Выберите курс';
      valid = false;
    }

    if (!valid) return;

    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    list.push({ fio, phone, email, course });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));

    enrollForm.reset();
    successMsg.textContent = 'Заявка сохранена в базу покупок.';
  });
}

// --- БАЗА ПОКУПОК И УДАЛЕНИЕ С ПОВОРОТОМ 360° ---
const dbBody = document.getElementById('dbBody');
const deleteAllBtn = document.getElementById('deleteAllBtn');

if (dbBody) {
  function renderDatabase() {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (list.length === 0) {
      dbBody.innerHTML = '<tr><td colspan="4">Записей пока нет</td></tr>';
      return;
    }

    dbBody.innerHTML = list.map((item) => `
      <tr>
        <td>${item.fio}</td>
        <td>${item.phone}</td>
        <td>${item.email}</td>
        <td>${item.course}</td>
      </tr>
    `).join('');
  }

  renderDatabase();

  if (deleteAllBtn) {
    deleteAllBtn.addEventListener('click', () => {
      document.body.classList.add('spin-page');
      setTimeout(() => {
        localStorage.removeItem(STORAGE_KEY);
        renderDatabase();
        document.body.classList.remove('spin-page');
      }, 800);
    });
  }
}
