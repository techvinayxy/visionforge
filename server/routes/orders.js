const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Order = require("../models/Order");
const StockInventory = require("../models/StockInventory");
const SellerProduct = require("../models/SellerProduct");

const router = express.Router();
const cataloguePromise = import("../../shared/catalogue.mjs").then(({ default: products }) => products);

async function requireCustomer(req, res, next) {
  const match = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ message: "Please sign in to continue." });
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: "Authentication is temporarily unavailable." });

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (!payload.sub || payload.role === "seller") return res.status(403).json({ message: "Customer access is required." });
    const user = await User.findById(payload.sub).select("_id firstName surname email");
    if (!user) return res.status(401).json({ message: "Your session is no longer valid. Please sign in again." });
    req.customer = user;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

function cleanAddress(value) {
  const address = value && typeof value === "object" ? value : {};
  const fields = ["fullName", "phone", "addressLine1", "addressLine2", "city", "state", "postalCode", "country"];
  const clean = {};
  for (const field of fields) {
    clean[field] = typeof address[field] === "string" ? address[field].trim() : "";
  }
  if (!clean.country) clean.country = "India";
  if (!clean.fullName || clean.fullName.length > 100 ||
      !/^[+0-9()\s-]{7,20}$/.test(clean.phone) ||
      !clean.addressLine1 || clean.addressLine1.length > 200 ||
      clean.addressLine2.length > 200 ||
      !clean.city || clean.city.length > 80 ||
      !clean.state || clean.state.length > 80 ||
      !/^[A-Za-z0-9 -]{4,12}$/.test(clean.postalCode) ||
      clean.country.length > 60) return null;
  return clean;
}

function publicOrder(order) {
  return {
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    items: order.items,
    shippingAddress: order.shippingAddress,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

router.use(requireCustomer);

// Create an order record. The server ignores all client-supplied names and prices.
router.post("/", async (req, res) => {
  const session = await require("mongoose").startSession();
  let createdOrder;
  let reused = false;
  try {
    const checkoutKey = typeof req.headers["idempotency-key"] === "string"
      ? req.headers["idempotency-key"].trim()
      : "";
    if (!/^[a-z0-9-]{20,80}$/i.test(checkoutKey)) {
      return res.status(400).json({ message: "A valid checkout request key is required. Please retry checkout." });
    }

    const address = cleanAddress(req.body?.shippingAddress);
    if (!address) return res.status(400).json({ message: "Please provide a complete and valid delivery address." });

    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!rawItems.length || rawItems.length > 30) {
      return res.status(400).json({ message: "Your cart is empty or contains too many items." });
    }

    const quantities = new Map();
    for (const item of rawItems) {
      const productId = String(item?.productId ?? "").trim();
      const quantity = Number(item?.quantity);
      const validId = /^[1-9]\d*$/.test(productId) || /^seller_[a-f\d]{24}$/i.test(productId);
      if (!validId || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
        return res.status(400).json({ message: "One or more cart items are invalid. Please refresh your cart." });
      }
      quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }
    for (const quantity of quantities.values()) {
      if (quantity > 99) return res.status(400).json({ message: "A product quantity cannot exceed 99." });
    }

    const catalogue = await cataloguePromise;
    const productsById = new Map(catalogue.map((product) => [String(product.id), product]));
    const items = [];
    for (const [productId, quantity] of quantities) {
      let product = productsById.get(productId);
      if (!product && productId.startsWith("seller_")) {
        product = await SellerProduct.findOne({ _id: productId.slice(7), status: "approved" }).lean();
      }
      if (!product) return res.status(400).json({ message: "A product in your cart is no longer available." });
      const unitPrice = Number(product.price);
      if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
        return res.status(503).json({ message: "A product price is temporarily unavailable. Please try again." });
      }
      items.push({
        productId,
        name: product.name,
        image: Array.isArray(product.images) ? (product.images[0] || "") : "",
        category: product.category || "",
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      return res.status(400).json({ message: "The order total is invalid." });
    }

    await session.withTransaction(async () => {
      const existing = await Order.findOne({ checkoutKey, customer: req.customer._id }).session(session);
      if (existing) {
        createdOrder = existing;
        reused = true;
        return;
      }

      // Each decrement is conditional and atomic. The transaction makes all
      // product reservations and the order record succeed or roll back together.
      for (const item of items) {
        if (item.productId.startsWith("seller_")) {
          const reserved = await SellerProduct.findOneAndUpdate(
            { _id: item.productId.slice(7), status: "approved", stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
            { new: true, session }
          );
          if (!reserved) {
            const current = await SellerProduct.findOne({ _id: item.productId.slice(7), status: "approved" }).session(session).lean();
            const error = new Error(current
              ? `${item.name} has only ${current.stock} item(s) available. Please update your cart.`
              : "A seller product is no longer available.");
            error.statusCode = 409;
            throw error;
          }
        } else {
          const reserved = await StockInventory.findOneAndUpdate(
            { productId: Number(item.productId), stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
            { new: true, session }
          );
          if (!reserved) {
            const current = await StockInventory.findOne({ productId: Number(item.productId) }).session(session).lean();
            const error = new Error(current
              ? `${item.name} has only ${current.stock} item(s) available. Please update your cart.`
              : "Stock is not configured for one of the products. Please contact support.");
            error.statusCode = 409;
            throw error;
          }
        }
      }

      const orderNumber = `VF-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const [order] = await Order.create([{
        orderNumber,
        customer: req.customer._id,
        checkoutKey,
        items,
        shippingAddress: address,
        subtotal,
        shippingFee: 0,
        total: subtotal,
        status: "pending_payment",
        paymentStatus: "not_started",
        stockReserved: true,
        stockReservedAt: new Date(),
      }], { session });
      createdOrder = order;
    });

    return res.status(reused ? 200 : 201).json({
      message: reused ? "Existing checkout order returned." : "Order created and stock reserved. Payment is not available yet; your order is pending payment.",
      order: publicOrder(createdOrder),
      reused,
      paymentEnabled: false,
    });
  } catch (error) {
    if (error.code === 11000) {
      const existing = await Order.findOne({ checkoutKey: req.headers["idempotency-key"], customer: req.customer._id });
      if (existing) return res.status(200).json({ order: publicOrder(existing), reused: true, paymentEnabled: false });
    }
    console.error("Order creation failed:", error.message);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Unable to create your order right now. Please try again.",
    });
  } finally {
    await session.endSession();
  }
});


// Cancel an unpaid pending order and release its reserved stock exactly once.
router.post("/:orderId/cancel", async (req, res) => {
  if (!/^[a-f0-9]{24}$/i.test(req.params.orderId)) {
    return res.status(400).json({ message: "A valid order ID is required." });
  }

  const session = await require("mongoose").startSession();
  let cancelledOrder;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.orderId,
        customer: req.customer._id,
      }).session(session);
      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (order.status === "cancelled") {
        cancelledOrder = order;
        return;
      }
      if (order.status !== "pending_payment" || order.paymentStatus !== "not_started") {
        const error = new Error("Only unpaid pending orders can be cancelled.");
        error.statusCode = 409;
        throw error;
      }

      if (order.stockReserved) {
        for (const item of order.items) {
          if (String(item.productId).startsWith("seller_")) {
            const restored = await SellerProduct.updateOne(
              { _id: String(item.productId).slice(7) },
              { $inc: { stock: item.quantity } },
              { session }
            );
            if (restored.matchedCount !== 1) {
              const error = new Error("Unable to release seller product stock. Please contact support.");
              error.statusCode = 503;
              throw error;
            }
          } else {
            const restored = await StockInventory.updateOne(
              { productId: Number(item.productId) },
              { $inc: { stock: item.quantity } },
              { session }
            );
            if (restored.matchedCount !== 1) {
              const error = new Error("Unable to release reserved stock. Please contact support.");
              error.statusCode = 503;
              throw error;
            }
          }
        }
        order.stockReserved = false;
        order.stockReleasedAt = new Date();
      }

      order.status = "cancelled";
      await order.save({ session });
      cancelledOrder = order;
    });

    return res.json({
      message: "Order cancelled. Reserved stock has been released where applicable.",
      order: publicOrder(cancelledOrder),
    });
  } catch (error) {
    console.error("Order cancellation failed:", error.message);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Unable to cancel this order right now. Please try again.",
    });
  } finally {
    await session.endSession();
  }
});

router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.customer._id })
      .select("-checkoutKey -paymentReference")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return res.json({ orders: orders.map((order) => publicOrder(order)), total: orders.length });
  } catch (error) {
    console.error("Order history failed:", error.message);
    return res.status(500).json({ message: "Unable to load your orders right now." });
  }
});

router.get("/:orderId", async (req, res) => {
  try {
    if (!/^[a-f0-9]{24}$/i.test(req.params.orderId)) {
      return res.status(400).json({ message: "A valid order ID is required." });
    }
    const order = await Order.findOne({ _id: req.params.orderId, customer: req.customer._id })
      .select("-checkoutKey -paymentReference")
      .lean();
    if (!order) return res.status(404).json({ message: "Order not found." });
    return res.json({ order: publicOrder(order) });
  } catch (error) {
    console.error("Order detail failed:", error.message);
    return res.status(500).json({ message: "Unable to load this order right now." });
  }
});

module.exports = router;
