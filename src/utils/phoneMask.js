function digitsOf(value) {
  const digits = value.replace(/\D/g, '');
  if (digits === '') return '';
  if (digits.startsWith('8')) return `7${digits.slice(1)}`;
  if (digits.startsWith('7')) return digits;
  return `7${digits}`;
}

export function isPhoneValid(value) {
  const digits = digitsOf(value);
  return digits.length === 11 && digits.startsWith('7');
}

export function formatPhone(value) {
  const digits = digitsOf(value);
  if (!digits) return '';
  const visible = digits.slice(0, 11);
  const extra = digits.slice(11);
  const part = visible.slice(1);
  return (
    '+7' +
    (part ? ` (${part.slice(0, 3)}` : '') +
    (part.length >= 3 ? ')' : '') +
    (part.length > 3 ? ` ${part.slice(3, 6)}` : '') +
    (part.length > 6 ? `-${part.slice(6, 8)}` : '') +
    (part.length > 8 ? `-${part.slice(8, 10)}` : '') +
    (extra ? ` [лишние цифры: ${extra}]` : '')
  );
}