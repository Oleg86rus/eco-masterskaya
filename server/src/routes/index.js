const express = require("express");
const { protect, optionalAuth, restrictTo } = require("../middleware/auth");

const auth = require("../controllers/authController");
const categories = require("../controllers/categoryController");
const products = require("../controllers/productController");
const banya = require("../controllers/banyaController");
const orders = require("../controllers/orderController");
const contact = require("../controllers/contactController");
const crm = require("../controllers/crmController");
const { upload, uploadSingle } = require("../controllers/uploadController");
const { rateLimit } = require("../middleware/rateLimit");

const router = express.Router();
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Слишком много попыток. Подождите 15 минут.",
});
const orderLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: "Слишком много заказов. Подождите 15 минут.",
});
const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Слишком много заявок. Подождите 15 минут.",
});

// ——— Auth ———
const catalogSearchLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "Слишком много поисковых запросов. Подождите немного.",
});

function limitCatalogSearch(req, res, next) {
  const q = req.query && typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!q) return next();
  return catalogSearchLimit(req, res, next);
}
const uploadLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Слишком много загрузок. Подождите немного.",
});

router.post("/auth/register", authLimit, auth.register);
router.post("/auth/login", authLimit, auth.login);
router.post("/auth/forgot-password", authLimit, auth.forgotPassword);
router.post("/auth/reset-password", authLimit, auth.resetPassword);
router.get("/auth/me", protect, auth.me);
router.post("/auth/logout", optionalAuth, auth.logout);
router.post("/auth/change-password", protect, authLimit, auth.changePassword);

// ——— Categories (public read, admin write) ———
router.get("/categories", optionalAuth, categories.list);
router.get("/categories/:id", optionalAuth, categories.getOne);
router.post("/categories", protect, restrictTo("admin", "manager"), categories.create);
router.patch("/categories/:id", protect, restrictTo("admin", "manager"), categories.update);
router.delete("/categories/:id", protect, restrictTo("admin"), categories.remove);

// ——— Products ———
router.get("/products", limitCatalogSearch, optionalAuth, products.list);
router.get("/products/:id", optionalAuth, products.getOne);
router.post("/products", protect, restrictTo("admin", "manager"), products.create);
router.patch("/products/:id", protect, restrictTo("admin", "manager"), products.update);
router.delete("/products/:id", protect, restrictTo("admin"), products.remove);
router.post("/products/:id/variants", protect, restrictTo("admin", "manager"), products.addVariant);
router.patch(
  "/products/:id/variants/:variantId",
  protect,
  restrictTo("admin", "manager"),
  products.updateVariant
);
router.delete(
  "/products/:id/variants/:variantId",
  protect,
  restrictTo("admin", "manager"),
  products.removeVariant
);

// ——— Banya services ———
router.get("/banya", optionalAuth, banya.list);
router.get("/banya/:id", optionalAuth, banya.getOne);
router.post("/banya", protect, restrictTo("admin", "manager"), banya.create);
router.patch("/banya/:id", protect, restrictTo("admin", "manager"), banya.update);
router.delete("/banya/:id", protect, restrictTo("admin"), banya.remove);

// ——— Orders ———
// Создать заказ может гость (optionalAuth) или авторизованный
router.post("/orders", orderLimit, optionalAuth, orders.create);
router.get("/orders", protect, orders.list);
router.get("/orders/:id", protect, orders.getOne);
router.patch("/orders/:id/status", protect, restrictTo("admin", "manager"), orders.updateStatus);
router.patch("/orders/:id/items", protect, restrictTo("admin", "manager"), orders.updateItems);
router.patch(
  "/orders/:id/items/:itemId/status",
  protect,
  restrictTo("admin", "manager"),
  orders.updateItemStatus
);

router.get("/crm/customers", protect, restrictTo("admin", "manager"), crm.listCustomers);
router.post("/crm/customers", protect, restrictTo("admin", "manager"), crm.saveCustomer);
router.get("/crm/materials", protect, restrictTo("admin", "manager"), crm.listMaterials);
router.post("/crm/materials", protect, restrictTo("admin", "manager"), crm.saveMaterial);
router.delete("/crm/materials/:id", protect, restrictTo("admin", "manager"), crm.deleteMaterial);
router.get("/crm/cost-settings", protect, restrictTo("admin", "manager"), crm.getCostSettings);
router.post("/crm/cost-settings", protect, restrictTo("admin", "manager"), crm.saveCostSettings);
router.get("/crm/materials/:id/calc", protect, restrictTo("admin", "manager"), crm.calculate);
router.get("/crm/catalog", protect, restrictTo("admin", "manager"), crm.catalog);
router.delete("/orders/:id", protect, restrictTo("admin"), orders.remove);

// ——— Contact form ———
router.post("/contact", contactLimit, contact.submitContact);

// ——— Upload images (admin) ———
router.post(
  "/upload",
  protect,
  restrictTo("admin", "manager"),
  uploadLimit,
  upload.single("file"),
  uploadSingle
);

// Health
router.get("/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

module.exports = router;
