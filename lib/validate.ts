// Shared form checks for the public forms (Register, Feedback).
// Each function returns an error message, or '' when the value is fine.

// Built at runtime so any letter counts (Malayalam, Hindi, accented names...)
const LETTERS = new RegExp('\\p{L}', 'gu');
const NAME_SHAPE = new RegExp("^[\\p{L}\\p{M}][\\p{L}\\p{M} .'’-]*$", 'u');

export function checkName(raw: string): string {
  const v = raw.trim().replace(/\s+/g, ' ');
  if (!v) return 'Please enter your name.';
  if (/\d/.test(v)) return 'Names can’t contain numbers.';
  if (!NAME_SHAPE.test(v)) return 'Please use letters only (spaces, dots, apostrophes and hyphens are fine).';
  if ((v.match(LETTERS) || []).length < 2) return 'Please enter your full name.';
  if (v.length > 60) return 'Please keep your name under 60 characters.';
  return '';
}

export function checkEmail(raw: string): string {
  const v = raw.trim();
  if (!v) return 'Please enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v)) return 'Please enter a valid email address, like name@example.com.';
  return '';
}

export function checkPhone(raw: string): string {
  const v = raw.trim();
  const digits = v.replace(/\D/g, '');
  if (!digits || digits === '91') return 'Please enter your WhatsApp number.';
  if (/[^\d\s+()-]/.test(v)) return 'Phone numbers can only contain digits.';
  // Indian numbers: +91 followed by 10 digits, or just the 10 digits
  if (v.startsWith('+91') || !v.startsWith('+')) {
    const local = v.startsWith('+91') ? digits.slice(2) : digits.replace(/^0/, '');
    if (!/^[6-9]\d{9}$/.test(local)) return 'Please enter a valid 10-digit mobile number.';
    return '';
  }
  // Other countries: country code plus 7 to 14 digits
  if (digits.length < 8 || digits.length > 15) return 'Please enter a valid number with its country code.';
  return '';
}

export function checkAge(raw: string): string {
  const v = String(raw).trim();
  if (!v) return 'Please enter your age.';
  if (!/^\d+$/.test(v)) return 'Please enter your age as a whole number.';
  const n = Number(v);
  if (n < 5 || n > 100) return 'Please enter an age between 5 and 100.';
  return '';
}

export function checkText(raw: string, label = 'This answer', max = 1000): string {
  if (raw.trim().length > max) return `${label} is too long (max ${max} characters).`;
  return '';
}
