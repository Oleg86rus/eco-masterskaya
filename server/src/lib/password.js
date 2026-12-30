const COMMON = new Set([
  "password",
  "password1",
  "12345678",
  "123456789",
  "qwerty123",
  "admin123",
  "client123",
  "11111111",
  "00000000",
]);

function validatePassword(password) {
  if (typeof password !== "string") return "Укажите пароль";
  if (password.length < 8) return "Пароль должен быть не короче 8 символов";
  if (password.length > 72) return "Пароль слишком длинный";
  if (!/[A-Za-zА-Яа-яЁё]/.test(password)) return "Пароль должен содержать букву";
  if (!/\d/.test(password)) return "Пароль должен содержать цифру";
  if (COMMON.has(password.toLowerCase())) return "Этот пароль слишком простой";
  return null;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return email.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateRegisterName(name) {
  const value = String(name || "").trim().replace(/\s+/g, " ");
  if (!value) return "Укажите имя";
  if (value.length < 2) return "Имя должно быть не короче 2 символов";
  if (value.length > 80) return "Имя слишком длинное";
  if (!/^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s'-]*$/.test(value)) {
    return "Имя может содержать только буквы, пробел, дефис и апостроф";
  }
  const letters = value.match(/[A-Za-zА-Яа-яЁё]/g) || [];
  if (letters.length < 2) return "Имя должно содержать не менее 2 букв";
  return null;
}

module.exports = { validatePassword, normalizeEmail, isValidEmail, validateRegisterName };
