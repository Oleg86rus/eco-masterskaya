function asQueryString(value, max = 120) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pick(source, keys) {
  const out = {};
  if (!source || typeof source !== "object" || Array.isArray(source)) return out;
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) out[key] = source[key];
  }
  return out;
}

function isStaff(user) {
  return Boolean(user && (user.role === "admin" || user.role === "manager"));
}

module.exports = { asQueryString, escapeRegex, pick, isStaff };
