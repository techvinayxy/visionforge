const mongoose = require("mongoose");

const sellerProductSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "SellerApplication", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, enum: ["Gaming PCs", "Graphics Cards", "Processors", "Motherboards", "RAM", "Storage", "Laptops", "Mobiles", "Accessories"] },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  price: { type: Number, required: true, min: 1, max: 100000000 },
  images: [{ type: String, trim: true, maxlength: 1000 }],
  specifications: { type: Map, of: String, default: {} },
  stock: { type: Number, required: true, min: 0, default: 0 },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  reviewNote: { type: String, trim: true, maxlength: 1000, default: "" },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });

sellerProductSchema.index({ seller: 1, createdAt: -1 });
sellerProductSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("SellerProduct", sellerProductSchema);
