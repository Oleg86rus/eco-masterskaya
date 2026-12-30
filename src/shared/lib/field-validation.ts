export function validateRequired(value: string, message: string) {
  if (!String(value || "").trim()) return message;
  return null;
}

export const DEFAULT_CONTACT_MESSAGE = "прошу перезвонить для уточнения заказа.";
export const PHONE_INPUT_MAX_LENGTH = 18;

export function validateName(name: string, emptyMessage = "Укажите имя") {
  const value = name.trim();
  if (!value) return emptyMessage;
  if (value.length < 2) return "Имя должно быть не короче 2 символов";
  if (value.length > 80) return "Имя слишком длинное";
  return null;
}

export function validateContactName(name: string) {
  const value = name.trim();
  if (!value) return "Укажите имя";
  const letters = value.match(/[A-Za-zА-Яа-яЁё]/g) || [];
  if (letters.length < 3) return "Имя должно содержать не менее 3 букв";
  if (value.length > 80) return "Имя слишком длинное";
  return null;
}

function phoneDigits(raw: string) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  return digits.slice(0, 11);
}

export function formatPhoneInput(raw: string) {
  const digits = phoneDigits(raw);
  if (!digits) return "";
  const rest = digits.slice(1);
  let out = "+7";
  if (!rest) return out;
  out += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) out += ")";
  if (rest.length > 3) out += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) out += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) out += `-${rest.slice(8, 10)}`;
  return out;
}

export function applyPhoneInput(previous: string, next: string) {
  let formatted = formatPhoneInput(next);
  if (next.length < previous.length && formatted === previous) {
    const digits = phoneDigits(previous).slice(0, -1);
    formatted = digits ? formatPhoneInput(digits) : "";
  }
  return formatted;
}

export function validateEmail(email: string) {
  const value = email.trim();
  if (!value) return "Укажите email";
  if (value.length > 120) return "Email слишком длинный";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Некорректный email";
  return null;
}

export function validateRegisterName(name: string) {
  const value = name.trim().replace(/\s+/g, " ");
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

export function validatePhone(phone: string, required = true) {
  const raw = String(phone || "").trim();
  if (!raw) return required ? "Укажите телефон" : null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return null;
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) return null;
  return "Укажите телефон в формате +7 900 000-00-00";
}

export function validatePercent(value: string, label = "Значение") {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100) {
    return `${label}: укажите значение от 0 до 100`;
  }
  return null;
}

export function validateNonNegative(value: string, label = "Значение") {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount < 0) {
    return `${label}: укажите число не меньше 0`;
  }
  return null;
}

export function validatePrice(value: string, emptyMessage = "Укажите цену") {
  const raw = String(value || "").trim();
  if (!raw) return emptyMessage;
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount < 0) return "Цена должна быть числом не меньше 0";
  return null;
}

export function firstError(errors: Record<string, string | null | undefined>) {
  return Object.values(errors).some(Boolean);
}
