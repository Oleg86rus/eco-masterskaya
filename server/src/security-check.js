/**
 * Проверки защитных функций без MongoDB.
 * Запуск: node src/security-check.js
 */
const assert = require("assert");
const { jwtSecretProblem } = require("./lib/secrets");
const { asQueryString, escapeRegex, pick } = require("./lib/query");
const { parseCookies, originAllowed } = require("./lib/session");
const { sanitizeOrder, parseQuantity } = require("./lib/orderView");
const { validatePassword } = require("./lib/password");
const { canUseCustomerDiscount } = require("./controllers/orderController");
const { pickVariant } = require("./controllers/productController");

assert.ok(jwtSecretProblem(""));
assert.ok(jwtSecretProblem("short"));
assert.ok(jwtSecretProblem("change_me_to_long_random_string"));
assert.ok(jwtSecretProblem("замените_на_длинную_случайную_строку"));
assert.equal(jwtSecretProblem("a".repeat(32)), null);

assert.equal(asQueryString({ $ne: "x" }), "");
assert.equal(asQueryString("oils"), "oils");
assert.equal(escapeRegex("a+b"), "a\\+b");
assert.deepEqual(pick({ name: "x", role: "admin" }, ["name"]), { name: "x" });
assert.equal(pickVariant({ _id: "64b7f0c2a1b2c3d4e5f60718", price: 100, role: "admin" })._id, "64b7f0c2a1b2c3d4e5f60718");
assert.equal(pickVariant({ _id: { $ne: "x" }, price: 100 })._id, undefined);
assert.equal(pickVariant({ price: 100 }).role, undefined);

assert.equal(parseCookies("eco_session=abc; other=1").eco_session, "abc");
assert.equal(parseQuantity(2), 2);
assert.equal(parseQuantity(0), null);
assert.equal(parseQuantity(1.5), null);
assert.equal(parseQuantity(100), null);

const hidden = sanitizeOrder(
  { adminNote: "внутр", crmStatus: "Новое", customer: "1", items: [{ name: "лён", statusNote: "x" }] },
  { role: "customer" }
);
assert.equal(hidden.adminNote, undefined);
assert.equal(hidden.items[0].statusNote, undefined);
assert.equal(hidden.items[0].name, "лён");

const staff = sanitizeOrder({ adminNote: "внутр", items: [] }, { role: "admin" });
assert.equal(staff.adminNote, "внутр");

assert.equal(validatePassword("short1"), "Пароль должен быть не короче 8 символов");

process.env.CLIENT_URL = "http://localhost:3000";
assert.equal(originAllowed("http://localhost:3000"), true);
assert.equal(originAllowed("http://evil.example"), false);

const customer = { discount: 15, user: null };
assert.equal(canUseCustomerDiscount({ user: null }, customer, "+7 900 000-00-00"), 0);
assert.equal(
  canUseCustomerDiscount({ user: { role: "manager", _id: "staff", phone: "" } }, customer, "+7 900 000-00-00"),
  15
);
assert.equal(
  canUseCustomerDiscount(
    { user: { role: "customer", _id: "u1", phone: "+7 (900) 000-00-00" } },
    customer,
    "+79000000000"
  ),
  15
);
assert.equal(
  canUseCustomerDiscount(
    { user: { role: "customer", _id: "u1", phone: "+7 900 111-11-11" } },
    customer,
    "+79000000000"
  ),
  0
);
assert.equal(
  canUseCustomerDiscount(
    { user: { role: "customer", _id: "u1", phone: "+79000000000" } },
    { discount: 15, user: "other" },
    "+79000000000"
  ),
  0
);

console.log("security-check: ok");
