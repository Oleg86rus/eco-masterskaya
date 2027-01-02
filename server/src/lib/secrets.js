const WEAK_SECRETS = new Set([
  "change_me_to_long_random_string",
  "замените_на_длинную_случайную_строку",
  "замените",
  "secret",
  "jwt_secret",
  "jwt-secret",
  "changeme",
  "password",
]);

function jwtSecretProblem(secret) {
  const value = String(secret || "");
  if (!value) return "Укажите JWT_SECRET в .env";
  if (WEAK_SECRETS.has(value) || WEAK_SECRETS.has(value.toLowerCase()) || /^(замените|change[_-]?me)/i.test(value)) {
    return "JWT_SECRET совпадает с шаблоном. Задайте случайную строку: openssl rand -hex 32";
  }
  if (value.length < 32) return "JWT_SECRET должен быть не короче 32 символов";
  return null;
}

function assertJwtSecret(secret = process.env.JWT_SECRET) {
  const problem = jwtSecretProblem(secret);
  if (problem) {
    const err = new Error(problem);
    err.code = "WEAK_JWT_SECRET";
    throw err;
  }
}

function mongoUriProblem(uri) {
  const value = String(uri || "");
  if (!value) return "Укажите MONGODB_URI в .env";
  return null;
}

module.exports = { jwtSecretProblem, assertJwtSecret, mongoUriProblem, WEAK_SECRETS };
