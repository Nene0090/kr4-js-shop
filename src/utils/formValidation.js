export function validateName(value) {
  const trimmed = value.trim();
  if (trimmed.length < 2) return 'Введите имя не короче 2 символов.';
  return '';
}

export function validateEmail(value) {
  const trimmed = value.trim();
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(trimmed)) return 'Введите корректный e-mail.';
  return '';
}

export function validatePhone(value) {
  const digits = value.replace(/\D/g, '');
  const normalized = digits.startsWith('8') ? `7${digits.slice(1)}` : digits;
  if (normalized.length !== 11 || !normalized.startsWith('7')) {
    return 'Введите корректный номер телефона.';
  }
  return '';
}

export function validateProduct(value) {
  if (value === '') return 'Выберите товар.';
  return '';
}

export function validateAgreement(checked) {
  if (!checked) return 'Подтвердите согласие на обработку данных.';
  return '';
}