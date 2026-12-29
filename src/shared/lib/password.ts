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

export const PASSWORD_HINT =
  "Не короче 8 символов, нужны буква и цифра.";

export function validatePassword(password: string) {
  if (password.length < 8) return "Пароль должен быть не короче 8 символов";
  if (password.length > 72) return "Пароль слишком длинный";
  if (!/[A-Za-zА-Яа-яЁё]/.test(password)) return "Пароль должен содержать букву";
  if (!/\d/.test(password)) return "Пароль должен содержать цифру";
  if (COMMON.has(password.toLowerCase())) return "Этот пароль слишком простой";
  return null;
}
