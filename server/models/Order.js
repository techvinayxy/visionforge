const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true, trim: true, maxlength: 180 },
  image: { type: String, default: "" },
  category: { type: String, default: "" },
  quantity: { type: Number, required: true, min: 1, max: 99 },
  unitPrice: { type: Number, required: true, min: 0 },
  lineTotal: { type: Number, required: true, min: 0 },
}, { _id: false });

const addressSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  addressLine1: { type: String, required: true, trim: true, maxlength: 200 },
  addressLine2: { type: String, default: "", trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 80 },
  state: { type: String, required: true, trim: true, maxlength: 80 },
  postalCode: { type: String, required: true, trim: true, maxlength: 12 },
  country: { type: String, default: "India", trim: true, maxlength: 60 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  checkoutKey: { type: String, required: true, unique: true },
  items: { type: [orderItemSchema], required: true, validate: [(items) => items.length > 0, "An order must contain at least one item."] },
  shippingAddress: { type: addressSchema, required: true },
  subtotal: { type: Number, required: true, min: 0 },
  shippingFee: { type: Number, required: true, min: 0, default: 0 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["pending_payment", "paid", "processing", "shipped", "delivered", "cancelled", "payment_failed", "refunded"], default: "pending_payment", index: true },
  paymentStatus: { type: String, enum: ["not_started", "pending", "paid", "failed", "refunded"], default: "not_started" },
  stockReserved: { type: Boolean, default: false, index: true },
  stockReservedAt: { type: Date, default: null },
  stockReleasedAt: { type: Date, default: null },
  paymentProvider: { type: String, default: null },
  paymentReference: { type: String, default: null },
  notes: { type: String, default: "" },
}, { timestamps: true });

orderSchema.index({ customer: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
