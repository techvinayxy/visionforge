const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const SellerApplication = require("../models/SellerApplication");
const SellerProduct = require("../models/SellerProduct");

const router = express.Router();
const categories = ["Gaming PCs", "Graphics Cards", "Processors", "Motherboards", "RAM", "Storage", "Laptops", "Mobiles", "Accessories"];
const productCategoryGroup = (category) => ["Graphics Cards", "Processors", "Motherboards", "RAM", "Storage"].includes(category) ? "PC components" : category;

async function requireSeller(req, res, next) {
  try {
    const match = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
    if (!match || !process.env.JWT_SECRET) return res.status(401).json({ message: "Please sign in as a seller." });
    let payload;
    try { payload = jwt.verify(match[1], process.env.JWT_SECRET); }
    catch { return res.status(401).json({ message: "Your seller session has expired. Please sign in again." }); }
    if (payload.role !== "seller" || !mongoose.isValidObjectId(payload.sub)) return res.status(403).json({ message: "Seller access is required." });
    const seller = await SellerApplication.findById(payload.sub).select("_id status approvedCategories");
    if (!seller || seller.status !== "approved") return res.status(403).json({ message: "An approved seller account is required." });
    req.sellerId = seller._id;
    req.sellerCategories = seller.approvedCategories || [];
    return next();
  } catch (error) {
    console.error("Seller authorization failed:", error.message);
    return res.status(500).json({ message: "Unable to verify seller access." });
  }
}

function validateProduct(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const price = Number(body.price);
  const stock = Number(body.stock);
  const images = Array.isArray(body.images) ? body.images.map((url) => String(url).trim()).filter(Boolean) : [];
  if (!name || name.length > 160 || !categories.includes(category) ||
      !description || description.length > 3000 ||
      !Number.isSafeInteger(price) || price < 1 || price > 100000000 ||
      !Number.isSafeInteger(stock) || stock < 0 || stock > 1000000 ||
      images.length > 8 || images.some((url) => {
        try { const parsed = new URL(url); return !["https:", "http:"].includes(parsed.protocol) || url.length > 1000; }
        catch { return true; }
      })) return null;
  const specifications = {};
  if (body.specifications && typeof body.specifications === "object" && !Array.isArray(body.specifications)) {
    for (const [key, value] of Object.entries(body.specifications).slice(0, 20)) {
      const safeKey = key.trim().slice(0, 60);
      const safeValue = String(value).trim().slice(0, 250);
      if (safeKey && safeValue) specifications[safeKey] = safeValue;
    }
  }
  return { name, category, description, price, stock, images, specifications };
}

router.get("/approved", async (_req, res) => {
  try {
    const products = await SellerProduct.find({ status: "approved" })
      .select("name category description price images specifications stock seller createdAt")
      .populate("seller", "businessName")
      .sort({ reviewedAt: -1, createdAt: -1 })
      .lean();
    return res.json({
      products: products.map((product) => ({
        ...product,
        id: `seller_${product._id.toString()}`,
        seller: { name: product.seller?.businessName || "Verified seller", verified: true },
        rating: null,
        reviews: 0,
      })),
      total: products.length,
    });
  } catch (error) {
    console.error("Approved seller marketplace feed failed:", error.message);
    return res.status(500).json({ message: "Unable to load marketplace listings." });
  }
});

router.get("/mine", requireSeller, async (req, res) => {
  try {
    const products = await SellerProduct.find({ seller: req.sellerId }).sort({ createdAt: -1 }).lean();
    return res.json({ products, total: products.length });
  } catch (error) {
    console.error("Seller products lookup failed:", error.message);
    return res.status(500).json({ message: "Unable to load your products right now." });
  }
});

router.post("/", requireSeller, async (req, res) => {
  const product = validateProduct(req.body || {});
  if (!product) return res.status(400).json({ message: "Enter a valid product name, category, description, price, stock and up to 8 valid image URLs." });
  if (req.sellerCategories.length && !req.sellerCategories.includes(productCategoryGroup(product.category))) return res.status(403).json({ message: "This product category is not included in the categories approved for your seller account. Contact VISIONFORGE support to request a category change." });
  if (!req.sellerCategories.length) return res.status(403).json({ message: "Your seller account has no approved marketplace categories. Please contact VISIONFORGE support." });
  try {
    const created = await SellerProduct.create({ ...product, seller: req.sellerId, status: "pending" });
    return res.status(201).json({ message: "Product submitted for VISIONFORGE review. It will not appear in the marketplace until approved.", product: created });
  } catch (error) {
    console.error("Seller product submission failed:", error.message);
    return res.status(500).json({ message: "Unable to submit this product right now." });
  }
});

router.patch("/:id", requireSeller, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "A valid product ID is required." });
  const product = validateProduct(req.body || {});
  if (!product) return res.status(400).json({ message: "Enter valid product details." });
  if (!req.sellerCategories.length || !req.sellerCategories.includes(productCategoryGroup(product.category))) return res.status(403).json({ message: "This product category is not included in the categories approved for your seller account. Contact VISIONFORGE support to request a category change." });
  try {
    const updated = await SellerProduct.findOneAndUpdate(
      { _id: req.params.id, seller: req.sellerId, status: { $in: ["pending", "rejected", "approved"] } },
      { $set: { ...product, status: "pending", reviewNote: "", reviewedAt: null } },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Product not found for this seller." });
    return res.json({ message: "Product updated and resubmitted for review.", product: updated });
  } catch (error) {
    console.error("Seller product update failed:", error.message);
    return res.status(500).json({ message: "Unable to update this product right now." });
  }
});

router.delete("/:id", requireSeller, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "A valid product ID is required." });
  try {
    const removed = await SellerProduct.findOneAndDelete({ _id: req.params.id, seller: req.sellerId, status: { $in: ["pending", "rejected"] } });
    if (!removed) return res.status(404).json({ message: "Only your pending or rejected products can be deleted." });
    return res.json({ message: "Product deleted." });
  } catch (error) {
    console.error("Seller product deletion failed:", error.message);
    return res.status(500).json({ message: "Unable to delete this product right now." });
  }
});

// Private moderation API. Protected by a dedicated deployment secret, not seller JWTs.
function requireReviewer(req, res, next) {
  const expectedValue = process.env.SELLER_REVIEW_SECRET || "";
  const suppliedValue = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (expectedValue.length < 32) return res.status(503).json({ message: "Seller product review is not configured." });
  const expected = Buffer.from(expectedValue), supplied = Buffer.from(suppliedValue);
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return res.status(403).json({ message: "Reviewer authorization failed." });
  return next();
}

router.get("/review/pending", requireReviewer, async (_req, res) => {
  try {
    const products = await SellerProduct.find({ status: "pending" }).populate("seller", "businessName email").sort({ createdAt: 1 }).lean();
    return res.json({ products, total: products.length });
  } catch (error) {
    console.error("Pending seller product review failed:", error.message);
    return res.status(500).json({ message: "Unable to load pending products." });
  }
});

router.patch("/review/:id", requireReviewer, async (req, res) => {
  const { status, reviewNote = "" } = req.body || {};
  if (!mongoose.isValidObjectId(req.params.id) || !["approved", "rejected"].includes(status) || typeof reviewNote !== "string" || reviewNote.length > 1000) {
    return res.status(400).json({ message: "Provide a valid product ID, review status and note (up to 1000 characters)." });
  }
  try {
    const product = await SellerProduct.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { $set: { status, reviewNote: reviewNote.trim(), reviewedAt: new Date() } },
      { new: true, runValidators: true }
    ).populate("seller", "businessName email");
    if (!product) return res.status(404).json({ message: "Pending product not found." });
    return res.json({ message: status === "approved" ? "Product approved." : "Product rejected.", product });
  } catch (error) {
    console.error("Seller product moderation failed:", error.message);
    return res.status(500).json({ message: "Unable to review this product right now." });
  }
});

module.exports = router;
