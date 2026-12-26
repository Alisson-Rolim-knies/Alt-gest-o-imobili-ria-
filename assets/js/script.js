'use strict';

// Informações que podem ser ajustadas sem alterar as funções abaixo.
const ALT_CONFIG = {
  whatsapp: '5555991016243',
  carouselInterval: 5500,
  condominiums: [
    'DI TRENTO',
    'BELLA VISTA',
    'SOL DA MONTANHA',
    'EDIFÍCIO RESIDENCIAL OCEAN',
    'RESIDENCIAL VISTA DO VALE',
    'RESIDENCIAL VALE DAS PEDRAS',
    'RESIDENCIAL OLIVEIRAS',
    'TASSIA',
    'TORRE DE VICENZA',
    'MALBEC',
    'RESIDENCIAL VÓ LURDES',
  ],
};

function initializeMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('navigation');
  if (!toggle || !navigation) return;

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    navigation.classList.toggle('open', open);
  }

  toggle.addEventListener('click', () => {
    setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });
  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!navigation.contains(event.target) && !toggle.contains(event.target)) setMenuOpen(false);
  });
  navigation.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (next && !navigation.contains(next) && next !== toggle) setMenuOpen(false);
  });
}

function initializeContactForm() {
  const form = document.getElementById('proposal');
  if (!form) return;

  function fieldValue(id) {
    return document.getElementById(id)?.value.trim() || '';
  }

  // Impede o envio de campos só com espaços e de telefones sem DDD.
  function validateField(field) {
    let message = '';
    if (field.required && !field.value.trim()) message = 'Preencha este campo.';
    else if (field.id === 'phone' && !/^(?:55)?[1-9]{2}\d{8,9}$/.test(field.value.replace(/\D/g, ''))) {
      message = 'Informe o telefone com DDD.';
    }
    field.setCustomValidity(message);
  }

  form.addEventListener('input', (event) => event.target.setCustomValidity(''));
  // A verificação roda no clique porque o navegador só dispara o envio de um formulário válido.
  form.querySelector('button[type="submit"]').addEventListener('click', () => {
    form.querySelectorAll('input, select, textarea').forEach(validateField);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const lines = [
      'Olá, equipe Alt!',
      '',
      `Assunto: ${fieldValue('subject')}`,
      `Nome: ${fieldValue('name')}`,
      `Telefone: ${fieldValue('phone')}`,
    ];
    const optionalFields = [
      ['condo', 'Condomínio'],
    ];
    optionalFields.forEach(([id, label]) => {
      const value = fieldValue(id);
      if (value) lines.push(`${label}: ${value}`);
    });
    lines.push('', fieldValue('message'));

    const message = encodeURIComponent(lines.join('\n'));
    window.location.href = `https://wa.me/${ALT_CONFIG.whatsapp}?text=${message}`;
  });
}

function initializeCarousel() {
  const carousel = document.querySelector('.hero-carousel');
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll('.hero-slide')];
  const dots = [...carousel.querySelectorAll('.carousel-dot')];
  const name = document.getElementById('hero-condo-name');
  const count = carousel.querySelector('.carousel-count');
  const pauseButton = carousel.querySelector('.carousel-pause');
  if (!slides.length || dots.length !== slides.length || !name || !count || !pauseButton) return;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const unavailable = new Set();
  let current = 0;
  let paused = motionPreference.matches;
  let hovered = false;
  let focused = false;
  let timer = null;

  // Cada foto só é baixada quando está para aparecer, para abrir o site mais rápido.
  function loadSlide(index) {
    const slide = slides[index];
    if (!slide.dataset.src) return;
    slide.src = slide.dataset.src;
    delete slide.dataset.src;
  }

  function nextAvailableIndex() {
    for (let offset = 1; offset <= slides.length; offset += 1) {
      const index = (current + offset) % slides.length;
      if (!unavailable.has(index)) return index;
    }
    return current;
  }

  function showSlide(index) {
    if (unavailable.has(index)) return;
    loadSlide(index);
    current = index;
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, position) => {
      const active = position === index;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', String(active));
    });
    name.textContent = `${ALT_CONFIG.condominiums[index]} · SANTA MARIA`;
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }

  function scheduleNextSlide() {
    window.clearTimeout(timer);
    timer = null;
    if (paused || hovered || focused || document.hidden || slides.length - unavailable.size < 2) return;
    loadSlide(nextAvailableIndex());
    timer = window.setTimeout(() => {
      showSlide(nextAvailableIndex());
      scheduleNextSlide();
    }, ALT_CONFIG.carouselInterval);
  }

  function updatePlayback() {
    pauseButton.textContent = paused ? 'Reproduzir' : 'Pausar';
    pauseButton.setAttribute('aria-label', paused
      ? 'Iniciar troca automática de fotos'
      : 'Pausar troca automática de fotos');
    scheduleNextSlide();
  }

  function markUnavailable(index) {
    unavailable.add(index);
    dots[index].disabled = true;
    dots[index].setAttribute('aria-label', `${ALT_CONFIG.condominiums[index]}: foto indisponível`);
    if (current === index && unavailable.size < slides.length) showSlide(nextAvailableIndex());
    if (unavailable.size === slides.length) {
      name.textContent = 'ALT GESTÃO DE CONDOMÍNIOS · SANTA MARIA';
      paused = true;
      pauseButton.disabled = true;
    }
    updatePlayback();
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      scheduleNextSlide();
    });
  });
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    updatePlayback();
  });
  // Só o mouse e o foco pelo teclado pausam: no celular, um toque não trava o carrossel.
  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    scheduleNextSlide();
  });
  carousel.addEventListener('pointerleave', () => {
    hovered = false;
    scheduleNextSlide();
  });
  carousel.addEventListener('focusin', (event) => {
    focused = event.target.matches(':focus-visible');
    scheduleNextSlide();
  });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      focused = false;
      scheduleNextSlide();
    }
  });
  document.addEventListener('visibilitychange', scheduleNextSlide);
  motionPreference.addEventListener('change', (event) => {
    if (event.matches) {
      paused = true;
      updatePlayback();
    }
  });
  slides.forEach((slide, index) => {
    slide.addEventListener('error', () => markUnavailable(index));
    if (slide.hasAttribute('src') && slide.complete && slide.naturalWidth === 0) markUnavailable(index);
  });

  if (document.readyState === 'complete') updatePlayback();
  else window.addEventListener('load', updatePlayback, { once: true });
}

// Botão flutuante do WhatsApp: fica oculto enquanto o topo da página está
// visível, para não cobrir o carrossel. Sem JavaScript, ele aparece sempre.
function initializeFloatingButton() {
  const button = document.querySelector('.floating');
  const hero = document.querySelector('.hero');
  if (!button || !hero || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    button.classList.toggle('is-hidden', entry.isIntersecting);
  }, { threshold: 0.15 });
  observer.observe(hero);
}

initializeMenu();
initializeContactForm();
initializeCarousel();
initializeFloatingButton();
