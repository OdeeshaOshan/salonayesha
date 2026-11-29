const menuToggle = document.querySelector('#menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
const form = document.querySelector('#consultation-form');
const confirmation = document.querySelector('#confirmation');
const formOpener = document.querySelector('#form-opener');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function closeMenu() {
  mobileMenu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.textContent = 'Menu ☰';
}

menuToggle.addEventListener('click', () => {
  const opening = mobileMenu.hidden;
  mobileMenu.hidden = !opening;
  menuToggle.setAttribute('aria-expanded', String(opening));
  menuToggle.textContent = opening ? 'Close ×' : 'Menu ☰';
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMenu);
});

function openEnquiry(service = 'Bridal beauty') {
  form.hidden = false;
  confirmation.hidden = true;
  formOpener.hidden = true;
  form.elements.service.value = service;
  closeMenu();
  document.querySelector('#consultation').scrollIntoView({
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
    block: 'start',
  });
  form.elements.name.focus({ preventScroll: true });
}

document.querySelectorAll('[data-book]').forEach(button => {
  button.addEventListener('click', () => openEnquiry(button.dataset.book || 'Bridal beauty'));
});

document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => {
      const active = item === button;
      item.setAttribute('aria-pressed', String(active));
    });
    let visible = 0;
    document.querySelectorAll('[data-category]').forEach(card => {
      card.hidden = filter !== 'All' && card.dataset.category !== filter;
      if (!card.hidden) visible += 1;
    });
    document.querySelector('#gallery-status').textContent =
      `Showing ${visible} beauty ${visible === 1 ? 'look' : 'looks'}`;
  });
});

const today = new Date();
form.elements.date.min = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-');

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const enquiry = Object.fromEntries(new FormData(form));
  let saved = false;
  try {
    const existing = JSON.parse(localStorage.getItem('belle-enquiries') || '[]');
    const enquiries = Array.isArray(existing) ? existing : [];
    enquiries.push({ ...enquiry, createdAt: new Date().toISOString() });
    localStorage.setItem('belle-enquiries', JSON.stringify(enquiries));
    saved = true;
  } catch {
    // The confirmation stays honest when browser storage is unavailable.
  }
  document.querySelector('#confirmation-message').textContent =
    (saved ? 'Your enquiry is saved on this device. ' : 'Your enquiry was captured for this session but could not be saved on this device. ') +
    'This is a website preview; no appointment has been booked or sent to a salon.';
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.focus();
});

document.querySelector('#another-enquiry').addEventListener('click', () => {
  form.reset();
  openEnquiry();
});

document.querySelector('#year').textContent = new Date().getFullYear();

function imageFallback(image) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 80 80');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', image.alt);
  svg.setAttribute('class', image.getAttribute('class') || '');
  svg.style.backgroundColor = '#e8dfd3';
  svg.style.color = '#79614c';
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', 'M40 65V25m0 25C15 50 15 20 40 35c25-15 25 15 0 15Zm0-20C20 10 60 10 40 30Z');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  svg.append(path);
  image.replaceWith(svg);
}

document.querySelectorAll('img').forEach(image => {
  image.addEventListener('error', () => imageFallback(image), { once: true });
  if (image.complete && image.naturalWidth === 0) imageFallback(image);
});
