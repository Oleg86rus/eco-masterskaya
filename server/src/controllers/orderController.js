const { notifyAll, formatOrderText } = require("../services/notify");
const Order = require("../models/Order");
const Product = require("../models/Product");
const BanyaService = require("../models/BanyaService");
const { isValidPhone } = require("../lib/phone");
const { applyDiscount, applyServiceDiscount } = require("../lib/discount");
const { upsertCustomer } = require("./crmController");
const { hasPersonalDataConsent, consentRecord } = require("../lib/consent");

async function resolveItemPrice(item) {
  if (item.type === "service" || item.service) {
    const service = await BanyaService.findById(item.service);
    if (!service || service.isActive === false) {
      const err = new Error("Услуга недоступна");
      err.status = 400;
      throw err;
    }
    return applyServiceDiscount(service).current;
  }

  const product = await Product.findById(item.product);
  if (!product || product.isActive === false) {
    const err = new Error("Товар недоступен");
    err.status = 400;
    throw err;
  }
  if (product.inStock === false) {
    const err = new Error("Товар временно отсутствует");
    err.status = 400;
    throw err;
  }

  let base = 0;
  if (item.variantId) {
    const variant = product.variants.id(item.variantId);
    if (!variant) {
      const err = new Error("Вариант товара не найден");
      err.status = 400;
      throw err;
    }
    if (variant.inStock === false) {
      const err = new Error("Этот объём временно отсутствует");
      err.status = 400;
      throw err;
    }
    base = variant.price;
  } else if (product.fixedPrice) {
    base = product.fixedPrice;
  } else {
    const err = new Error("Не выбран вариант товара");
    err.status = 400;
    throw err;
  }
  return applyDiscount(base, product.discountPercent).current;
}

async function create(req, res) {
  try {
    const { customerName, customerPhone, customerEmail, items, comment } = req.body;
    if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "customerName, customerPhone и items[] обязательны",
      });
    }
    if (!isValidPhone(customerPhone)) {
      return res.status(400).json({ message: "Укажите телефон в формате +7 900 000-00-00" });
    }
    const staffRole = req.user && (req.user.role === "admin" || req.user.role === "manager");
    // Корзина всегда присылает personalDataConsent. Заявка из CRM этого поля не содержит.
    const staffOrder = Boolean(staffRole) && req.body.personalDataConsent === undefined;
    if (!staffOrder && !hasPersonalDataConsent(req.body)) {
      return res.status(400).json({ message: "Нужно отдельное согласие на обработку персональных данных" });
    }

    const mappedItems = [];
    for (const i of items) {
      mappedItems.push({
        type: i.type,
        product: i.product || undefined,
        service: i.service || undefined,
        variantId: i.variantId || undefined,
        name: i.name,
        variantLabel: i.variantLabel || "",
        price: await resolveItemPrice(i),
        quantity: Number(i.quantity) || 1,
        status: "new",
      });
    }
    const total = mappedItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const customer = await upsertCustomer({
      name: customerName,
      phone: customerPhone,
      user: req.user?._id,
    });
    const discountPercent = Math.min(100, Math.max(0, Number(customer.discount) || 0));

    const order = await Order.create({
      user: req.user?._id,
      customer: customer._id,
      customerName: String(customerName).trim(),
      customerPhone: customer.phone,
      customerEmail: customerEmail || req.user?.email || "",
      items: mappedItems,
      subtotal: total,
      discountPercent,
      total,
      comment: comment || "",
      ...(hasPersonalDataConsent(req.body)
        ? { ...consentRecord(), consentSource: "site" }
        : { personalDataConsent: false, consentSource: "staff" }),
      status: "new",
      crmStatus: "Новое обращение",
      source: req.body.source || "Сайт",
      due: req.body.due || "",
      delivery: req.body.delivery || "Самовывоз",
    });

    // Уведомление в Telegram (не блокирует ответ при ошибке бота)
    try {
      await notifyAll(formatOrderText(order));
    } catch (err) {
      console.error("[order] notify failed:", err.message);
    }

    res.status(201).json(order);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

/** Список заказов: admin — все, customer — свои */
async function list(req, res) {
  try {
    const filter = {};
    if (req.user.role === "customer") {
      filter.user = req.user._id;
    }
    if (req.query.status) filter.status = req.query.status;

    const orders = await Order.find(filter)
      .populate("user", "name email phone")
      .populate("items.product", "name slug")
      .populate("items.service", "name slug")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function getOne(req, res) {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("items.product", "name slug")
      .populate("items.service", "name slug");

    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    const orderUserId = order.user?._id || order.user;
    if (req.user.role === "customer" && String(orderUserId || "") !== req.user._id.toString()) {
      return res.status(403).json({ message: "Нет доступа к этому заказу" });
    }

    res.json(order);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

/** Сменить общий статус заказа */
async function updateStatus(req, res) {
  try {
    const { status, adminNote } = req.body;
    if (!Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status должен быть одним из: ${Order.ORDER_STATUSES.join(", ")}`,
      });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    order.status = status;
    if (adminNote !== undefined) order.adminNote = adminNote;

    order.items.forEach((item) => {
      item.status = status;
    });

    await order.save();
    res.json(order);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

/**
 * Сменить статус ОДНОЙ позиции в заказе
 * PATCH /api/orders/:id/items/:itemId/status
 * body: { status, statusNote? }
 */
async function updateItemStatus(req, res) {
  try {
    const { status, statusNote } = req.body;
    if (!Order.ITEM_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status должен быть одним из: ${Order.ITEM_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    const item = order.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: "Позиция не найдена" });

    item.status = status;
    if (statusNote !== undefined) item.statusNote = statusNote;

    // Авто-обновление общего статуса заказа по позициям
    const statuses = order.items.map((i) => i.status);
    if (statuses.every((s) => s === "cancelled")) order.status = "cancelled";
    else if (statuses.every((s) => s === "done" || s === "cancelled")) order.status = "done";
    else if (statuses.some((s) => s === "processing" || s === "ready")) order.status = "processing";
    else if (statuses.some((s) => s === "confirmed")) order.status = "confirmed";

    await order.save();
    res.json(order);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function updateItems(req, res) {
  try {
    const { items, customerName, customerPhone, source } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "items[] обязателен" });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });

    order.items = items.map((i) => ({
      type: i.type,
      product: i.product || undefined,
      service: i.service || undefined,
      variantId: i.variantId || undefined,
      name: i.name,
      variantLabel: i.variantLabel || "",
      price: Number(i.price) || 0,
      quantity: Number(i.quantity) || 1,
      status: i.status || "new",
    }));
    const nextPhone = customerPhone && isValidPhone(customerPhone) ? customerPhone : order.customerPhone;
    const nextName = customerName || order.customerName;
    const customer = await upsertCustomer({
      name: nextName,
      phone: nextPhone,
      overwriteExisting: true,
    });
    order.customer = customer._id;
    order.customerName = customer.name;
    order.customerPhone = customer.phone;
    order.discountPercent = Math.min(100, Math.max(0, Number(customer.discount) || 0));
    if (source) order.source = source;
    await order.save();
    res.json(order);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function remove(req, res) {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: "Заказ не найден" });
    res.json({ message: "Удалено", id: order._id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = {
  create,
  list,
  getOne,
  updateStatus,
  updateItemStatus,
  updateItems,
  remove,
};
