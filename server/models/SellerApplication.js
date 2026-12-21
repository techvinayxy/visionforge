const mongoose = require("mongoose");

const sellerApplicationSchema = new mongoose.Schema(
  {
    ownerName: { type: String, required: true, trim: true, maxlength: 100 },
    businessName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    businessType: {
      type: String,
      required: true,
      enum: ["Retailer", "Manufacturer / Brand", "Distributor / Wholesaler", "Individual seller", "Other"],
    },
    address: { type: String, required: true, trim: true, maxlength: 500 },
    legalBusinessName: { type: String, required: true, trim: true, maxlength: 150 },
    registrationType: { type: String, required: true, enum: ["Sole proprietorship", "Partnership", "LLP", "Private limited", "Public limited", "Individual", "Other"] },
    registrationNumber: { type: String, trim: true, maxlength: 80, default: "" },
    gstin: { type: String, trim: true, uppercase: true, maxlength: 15, default: "" },
    productCategories: { type: String, required: true, trim: true, maxlength: 500 },
    approvedCategories: { type: [String], enum: ["Gaming PCs", "PC components", "Laptops", "Mobiles", "Accessories"], default: [] },
    yearsInBusiness: { type: Number, required: true, min: 0, max: 100 },
    warehouseAddress: { type: String, required: true, trim: true, maxlength: 500 },
    returnPolicy: { type: String, required: true, trim: true, maxlength: 1500 },
    supportContact: { type: String, required: true, trim: true, maxlength: 120 },
    proofDocument: {
      fileId: { type: mongoose.Schema.Types.ObjectId, default: null },
      fileName: { type: String, default: "" },
      mimeType: { type: String, default: "" },
      size: { type: Number, default: 0 },
    },
    website: { type: String, trim: true, maxlength: 300, default: "" },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    reviewerNote: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    reviewedAt: { type: Date, default: null },
    reviewReminderSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

sellerApplicationSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model("SellerApplication", sellerApplicationSchema);
