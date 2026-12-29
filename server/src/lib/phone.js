function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return "7" + digits.slice(1);
  }
  if (digits.length === 10) return "7" + digits;
  return "";
}

function isValidPhone(raw) {
  return normalizePhone(raw).length === 11;
}

function formatPhone(norm) {
  if (!norm || norm.length !== 11) return rawSafe(norm);
  return `+7 (${norm.slice(1, 4)}) ${norm.slice(4, 7)}-${norm.slice(7, 9)}-${norm.slice(9, 11)}`;
}

function rawSafe(v) {
  return String(v || "");
}

module.exports = { normalizePhone, isValidPhone, formatPhone };
