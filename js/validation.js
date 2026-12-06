/**
 * ELORA — Form Validation Helpers
 */

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim());
}

export function isValidPhone(value) {
  const digits = String(value).replace(/[\s\-+()]/g, '');
  return digits.length >= 10 && digits.length <= 15 && /^\d+$/.test(digits);
}

export function isValidPostal(value) {
  const clean = String(value).trim();
  return clean.length >= 4 && clean.length <= 10;
}

export function setFieldError(inputEl, message) {
  if (!inputEl) return;
  const group = inputEl.closest('.form-group');
  const errorEl = group ? group.querySelector('.form-error') : null;
  if (message) {
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    if (errorEl) errorEl.textContent = message;
  } else {
    inputEl.classList.remove('is-invalid');
    inputEl.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  }
}

export function clearFormErrors(formEl) {
  if (!formEl) return;
  formEl.querySelectorAll('.is-invalid').forEach((el) => {
    el.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
  });
  formEl.querySelectorAll('.form-error').forEach((el) => {
    el.textContent = '';
  });
}
