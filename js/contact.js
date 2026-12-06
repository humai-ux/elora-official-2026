/**
 * ELORA — Contact Form Validation & FAQ Accordion
 */
import { isValidEmail, setFieldError, clearFormErrors } from './validation.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(form);
    if (feedback) feedback.hidden = true;

    const nameEl = document.getElementById('ct-name');
    const emailEl = document.getElementById('ct-email');
    const subjectEl = document.getElementById('ct-subject');
    const msgEl = document.getElementById('ct-message');

    let valid = true;
    if (!nameEl.value.trim()) {
      setFieldError(nameEl, 'Please enter your name.');
      valid = false;
    }
    if (!isValidEmail(emailEl.value)) {
      setFieldError(emailEl, 'Please enter a valid email address.');
      valid = false;
    }
    if (!subjectEl.value.trim()) {
      setFieldError(subjectEl, 'Please enter a subject.');
      valid = false;
    }
    if (!msgEl.value.trim() || msgEl.value.trim().length < 10) {
      setFieldError(msgEl, 'Please enter a message of at least 10 characters.');
      valid = false;
    }

    if (!valid) return;

    if (feedback) {
      feedback.className = 'form-feedback is-success';
      feedback.textContent = `Thank you, ${nameEl.value.trim()}. Your message has been recorded in this front-end prototype.`;
      feedback.hidden = false;
    }
    form.reset();
  });

  // FAQ Accordion
  document.querySelectorAll('[data-faq-accordion] .accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      const icon = trigger.querySelector('.faq-symbol');
      if (icon) icon.textContent = isOpen ? '−' : '+';
    });
  });
});
