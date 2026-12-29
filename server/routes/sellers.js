const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const SellerApplication = require("../models/SellerApplication");
const { sendTransactionalEmail, sellerEmailTemplate, escapeHtml } = require("../utils/sellerEmail");

const router = express.Router();

const MARKETPLACE_CATEGORIES = ["Gaming PCs", "PC components", "Laptops", "Mobiles", "Accessories"];

function parseMarketplaceCategories(value) {
  const entries = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  return [...new Set(entries.map((item) => String(item).trim()).filter(Boolean))];
}

function validEmail(value) {
  return typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function requireSellerReviewer(req, res, next) {
  const configuredSecret = process.env.SELLER_REVIEW_SECRET;

  // Fail closed until the reviewer secret has been configured in the deployment.
  if (!configuredSecret || configuredSecret.length < 32) {
    return res.status(503).json({
      message: "Seller review is not configured. Please contact the site operator.",
    });
  }

  const match = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ message: "Reviewer authorization is required." });
  }

  const supplied = Buffer.from(match[1], "utf8");
  const expected = Buffer.from(configuredSecret, "utf8");
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    return res.status(403).json({ message: "Reviewer authorization failed." });
  }

  return next();
}

function createSellerToken(seller) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign(
    { sub: seller._id.toString(), role: "seller" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

router.post("/apply", async (req, res) => {
  try {
    const body = req.body || {};
    const ownerName = typeof body.ownerName === "string" ? body.ownerName.trim() : "";
    const businessName = typeof body.businessName === "string" ? body.businessName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const businessType = typeof body.businessType === "string" ? body.businessType : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const website = typeof body.website === "string" ? body.website.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const legalBusinessName = typeof body.legalBusinessName === "string" ? body.legalBusinessName.trim() : "";
    const registrationType = typeof body.registrationType === "string" ? body.registrationType : "";
    const registrationNumber = typeof body.registrationNumber === "string" ? body.registrationNumber.trim() : "";
    const gstin = typeof body.gstin === "string" ? body.gstin.trim().toUpperCase() : "";
    const requestedCategories = parseMarketplaceCategories(body.productCategories);
    const productCategories = requestedCategories.join(", ");
    const yearsInBusiness = Number(body.yearsInBusiness);
    const warehouseAddress = typeof body.warehouseAddress === "string" ? body.warehouseAddress.trim() : "";
    const returnPolicy = typeof body.returnPolicy === "string" ? body.returnPolicy.trim() : "";
    const supportContact = typeof body.supportContact === "string" ? body.supportContact.trim() : "";
    const proofDocument = body.proofDocument && typeof body.proofDocument === "object" ? body.proofDocument : null;
    const allowedRegistrationTypes = ["Sole proprietorship", "Partnership", "LLP", "Private limited", "Public limited", "Individual", "Other"];
    const allowedTypes = ["Retailer", "Manufacturer / Brand", "Distributor / Wholesaler", "Individual seller", "Other"];

    if (
      !ownerName || ownerName.length > 100 ||
      !businessName || businessName.length > 120 ||
      !validEmail(email) ||
      password.length < 8 || password.length > 128 ||
      !phone || phone.length < 7 || phone.length > 20 ||
      !allowedTypes.includes(businessType) ||
      !address || address.length > 500 ||
      !legalBusinessName || legalBusinessName.length > 150 ||
      !allowedRegistrationTypes.includes(registrationType) ||
      registrationNumber.length > 80 ||
      (gstin && !/^[0-9A-Z]{15}$/.test(gstin)) ||
      !requestedCategories.length || requestedCategories.some((category) => !MARKETPLACE_CATEGORIES.includes(category)) || productCategories.length > 500 ||
      !Number.isFinite(yearsInBusiness) || yearsInBusiness < 0 || yearsInBusiness > 100 ||
      !warehouseAddress || warehouseAddress.length > 500 ||
      !returnPolicy || returnPolicy.length > 1500 ||
      !supportContact || supportContact.length > 120 ||
      website.length > 300 || description.length > 1000
    ) {
      return res.status(400).json({ message: "Please provide valid details. Choose only VISIONFORGE marketplace categories: Gaming PCs, PC components, Laptops, Mobiles or Accessories. Password must be at least 8 characters." });
    }

    for (const [field, value] of [["website", website]]) {
      if (!value) continue;
      try {
        const parsedUrl = new URL(value);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("Invalid protocol");
      } catch {
        return res.status(400).json({ message: "Please enter a valid " + field + " beginning with https:// or http://." });
      }
    }

    const existing = await SellerApplication.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "A seller application already exists for this email. Please contact support if you need help." });
    }

    let proofBuffer = null;
    let proofMimeType = "";
    let proofFileName = "";
    if (proofDocument) {
      if (typeof proofDocument.data !== "string" || typeof proofDocument.fileName !== "string" || typeof proofDocument.mimeType !== "string") {
        return res.status(400).json({ message: "Please upload a valid business proof document." });
      }
      proofMimeType = proofDocument.mimeType;
      proofFileName = proofDocument.fileName.replace(/[\r\n"]/g, "").slice(0, 120);
      if (!["application/pdf", "image/jpeg", "image/png"].includes(proofMimeType)) {
        return res.status(400).json({ message: "Business proof must be a PDF, JPG, or PNG file." });
      }
      const encoded = proofDocument.data.replace(/^data:[^;]+;base64,/, "");
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)) {
        return res.status(400).json({ message: "The uploaded proof document could not be read." });
      }
      proofBuffer = Buffer.from(encoded, "base64");
      if (!proofBuffer.length || proofBuffer.length > 3 * 1024 * 1024) {
        return res.status(400).json({ message: "Business proof must be no larger than 3 MB." });
      }
      const validSignature =
        (proofMimeType === "application/pdf" && proofBuffer.subarray(0, 5).toString() === "%PDF-") ||
        (proofMimeType === "image/jpeg" && proofBuffer[0] === 0xff && proofBuffer[1] === 0xd8) ||
        (proofMimeType === "image/png" && proofBuffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])));
      if (!validSignature) return res.status(400).json({ message: "The uploaded file does not match its file type." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const application = await SellerApplication.create({
      ownerName, businessName, email, passwordHash, phone, businessType, address,
      legalBusinessName, registrationType, registrationNumber, gstin, productCategories,
      yearsInBusiness, warehouseAddress, returnPolicy, supportContact, website, description,
    });

    if (proofBuffer) {
      try {
        const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "sellerProofs" });
        const upload = bucket.openUploadStream(proofFileName || "business-proof", {
          contentType: proofMimeType,
          metadata: { applicationId: application._id.toString(), mimeType: proofMimeType },
        });
        await new Promise((resolve, reject) => {
          upload.once("finish", resolve);
          upload.once("error", reject);
          upload.end(proofBuffer);
        });
        application.proofDocument = {
          fileId: upload.id, fileName: proofFileName, mimeType: proofMimeType, size: proofBuffer.length,
        };
        await application.save();
      } catch (uploadError) {
        await SellerApplication.deleteOne({ _id: application._id });
        console.error("Seller proof upload failed:", uploadError.message);
        return res.status(503).json({ message: "Unable to securely store the proof document. Please try again." });
      }
    }

    let emailSent = true;
    try {
      const subject = "We received your VISIONFORGE seller application";
      const text = "Hello " + ownerName + ",\n\nYour seller application for " + businessName + " has been received and is currently under review. Our team will contact you when the review is complete.\n\nVISIONFORGE\nBuild. Power. Create.";
      const html = sellerEmailTemplate({
        title: "Your application is under review",
        greeting: ownerName,
        message: "We have successfully received your seller application for <strong>" + escapeHtml(businessName) + "</strong>. Its current status is <strong>Under review</strong>. Our team will verify the information and contact you when a decision is made.",
        details: "Application status: <strong>Under review</strong>",
      });
      await sendTransactionalEmail({ to: email, subject, text, html });
    } catch (emailError) {
      emailSent = false;
      console.error("Seller application confirmation email failed:", emailError.message);
    }

    return res.status(201).json({
      message: "Your seller application has been received and is currently under review.",
      status: "pending",
      emailSent,
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A seller application already exists for this email." });
    console.error("Seller application submission failed:", error.message);
    return res.status(500).json({ message: "Unable to submit your application right now. Please try again later." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!validEmail(email) || !password || password.length > 128) {
      return res.status(400).json({ message: "Enter a valid business email and password." });
    }

    const seller = await SellerApplication.findOne({ email }).select("+passwordHash");
    if (!seller || !seller.passwordHash || !(await bcrypt.compare(password, seller.passwordHash))) {
      return res.status(401).json({ message: "Invalid business email or password." });
    }
    if (seller.status === "pending") {
      return res.status(403).json({ message: "Your seller application is still under review. You can log in after approval." });
    }
    if (seller.status !== "approved") {
      return res.status(403).json({ message: "This seller application has not been approved. Please contact support." });
    }

    const token = createSellerToken(seller);
    return res.json({
      token,
      seller: {
        id: seller._id.toString(),
        ownerName: seller.ownerName,
        businessName: seller.businessName,
        email: seller.email,
        status: seller.status,
        approvedCategories: seller.approvedCategories || [],
        role: "seller",
      },
    });
  } catch (error) {
    console.error("Seller login failed:", error.message);
    return res.status(500).json({ message: "Unable to sign in right now. Please try again later." });
  }
});


router.get("/me", async (req, res) => {
  try {
    const authorization = req.headers.authorization || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return res.status(401).json({ message: "Please sign in as a seller." });
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");

    let payload;
    try {
      payload = jwt.verify(match[1], process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Your seller session has expired. Please sign in again." });
    }
    if (payload.role !== "seller" || !payload.sub) {
      return res.status(403).json({ message: "Seller access is required." });
    }

    const seller = await SellerApplication.findById(payload.sub);
    if (!seller || seller.status !== "approved") {
      return res.status(403).json({ message: "This seller account is not approved for access." });
    }

    return res.json({
      seller: {
        id: seller._id.toString(),
        ownerName: seller.ownerName,
        businessName: seller.businessName,
        email: seller.email,
        status: seller.status,
        approvedCategories: seller.approvedCategories || [],
        role: "seller",
      },
    });
  } catch (error) {
    console.error("Seller session verification failed:", error.message);
    return res.status(500).json({ message: "Unable to verify your seller session right now." });
  }
});


/**
 * Private seller-review operations. These routes are intended for a trusted
 * operator's server-side/API client, not for calls from the public frontend.
 * Protect them with a long random SELLER_REVIEW_SECRET stored as a deployment
 * environment variable. No admin panel is exposed by these endpoints.
 */
router.get("/review/pending", requireSellerReviewer, async (_req, res) => {
  try {
    const applications = await SellerApplication.find({ status: "pending" })
      .select("ownerName businessName email phone businessType address legalBusinessName registrationType registrationNumber gstin productCategories approvedCategories yearsInBusiness warehouseAddress returnPolicy supportContact proofDocument website description status createdAt reviewReminderSentAt")
      .sort({ createdAt: 1 })
      .lean();

    return res.json({ applications, total: applications.length });
  } catch (error) {
    console.error("Listing pending seller applications failed:", error.message);
    return res.status(500).json({ message: "Unable to load seller applications right now." });
  }
});

router.get("/review/:id/document", requireSellerReviewer, async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({ message: "A valid seller application ID is required." });
    }
    const application = await SellerApplication.findById(req.params.id).select("proofDocument").lean();
    if (!application || !application.proofDocument?.fileId) {
      return res.status(404).json({ message: "No proof document was uploaded for this application." });
    }
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "sellerProofs" });
    const file = await bucket.find({ _id: application.proofDocument.fileId }).next();
    if (!file) return res.status(404).json({ message: "The proof document could not be found." });
    const storedMimeType = file.contentType || file.metadata?.mimeType;
    const mimeType = ["application/pdf", "image/jpeg", "image/png"].includes(storedMimeType) ? storedMimeType : "application/octet-stream";
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Disposition", 'inline; filename="seller-proof-' + req.params.id + '"');
    res.setHeader("Cache-Control", "no-store, private");
    return bucket.openDownloadStream(file._id).pipe(res);
  } catch (error) {
    console.error("Seller proof download failed:", error.message);
    return res.status(500).json({ message: "Unable to open the proof document right now." });
  }
});

router.post("/review/:id/send-reminder", requireSellerReviewer, async (req, res) => {
  let claimedAt = null;
  try {
    const { id } = req.params;
    if (!/^[a-f\\d]{24}$/i.test(id)) return res.status(400).json({ message: "A valid seller application ID is required." });

    const application = await SellerApplication.findOne({ _id: id, status: "pending" })
      .select("ownerName businessName email createdAt reviewReminderSentAt")
      .lean();
    if (!application) return res.status(404).json({ message: "Pending seller application not found." });

    const overdueAt = new Date(application.createdAt).getTime() + 12 * 60 * 60 * 1000;
    if (Date.now() < overdueAt) return res.status(409).json({ message: "This application has not reached the 12-hour review deadline yet." });

    // Claim the reminder before sending so concurrent reviewer requests cannot
    // send duplicate emails. A stale claim can be recovered after 15 minutes
    // if the server crashes between claiming and completing the send.
    claimedAt = new Date();
    const staleClaimBefore = new Date(Date.now() - 15 * 60 * 1000);
    const claimed = await SellerApplication.findOneAndUpdate(
      {
        _id: id,
        status: "pending",
        createdAt: { $lte: new Date(Date.now() - 12 * 60 * 60 * 1000) },
        $or: [
          { reviewReminderSentAt: null },
          { reviewReminderSentAt: { $lte: staleClaimBefore } },
        ],
      },
      { $set: { reviewReminderSentAt: claimedAt } },
      { new: true }
    ).select("_id reviewReminderSentAt");

    if (!claimed) return res.status(409).json({ message: "A review reminder was already sent or is currently being processed. Refresh the dashboard." });

    const subject = "Update on your VISIONFORGE seller application";
    const text = "Hello " + application.ownerName + ",\\n\\nYour seller application for " + application.businessName + " is still under review. Our team is reviewing your details and will share an update as soon as possible.\\n\\nVISIONFORGE\\nBuild. Power. Create.";
    const html = sellerEmailTemplate({
      title: "Your seller application is still under review",
      greeting: application.ownerName,
      message: "Your application for <strong>" + escapeHtml(application.businessName) + "</strong> is still awaiting a decision. We appreciate your patience while our team completes the review.",
      details: "Status: <strong>Pending review</strong>",
    });

    await sendTransactionalEmail({ to: application.email, subject, text, html });
    return res.json({ message: "Review reminder email sent to " + application.email + ".", reviewReminderSentAt: claimedAt });
  } catch (error) {
    if (claimedAt) {
      await SellerApplication.updateOne(
        { _id: req.params.id, status: "pending", reviewReminderSentAt: claimedAt },
        { $set: { reviewReminderSentAt: null } }
      ).catch((cleanupError) => {
        console.error("Seller review reminder claim cleanup failed:", cleanupError.message);
      });
    }
    console.error("Seller review reminder failed:", error.message);
    return res.status(502).json({ message: "Unable to send the seller reminder email. Check the email provider configuration." });
  }
});

router.patch("/review/:id", requireSellerReviewer, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const reviewerNote = typeof req.body?.reviewerNote === "string" ? req.body.reviewerNote.trim() : "";

    if (!/^[a-f\d]{24}$/i.test(id)) {
      return res.status(400).json({ message: "A valid seller application ID is required." });
    }
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be either approved or rejected." });
    }
    if (reviewerNote.length > 1000 || (status === "rejected" && !reviewerNote)) {
      return res.status(400).json({ message: "Please provide a rejection reason (maximum 1000 characters)." });
    }

    // Category eligibility is checked once as part of the seller application decision.
    // Product moderation later checks listing quality/policy, not seller category eligibility.
    const pendingApplication = await SellerApplication.findOne({ _id: id, status: "pending" })
      .select("productCategories")
      .lean();
    const approvedCategories = status === "approved"
      ? parseMarketplaceCategories(pendingApplication?.productCategories)
      : [];
    if (status === "approved" && (!approvedCategories.length || approvedCategories.some((category) => !MARKETPLACE_CATEGORIES.includes(category)))) {
      return res.status(400).json({ message: "This application has invalid marketplace categories. Ask the seller to correct the application before approval." });
    }

    // Only pending applications can be reviewed. This prevents a later request
    // from silently reversing a decision already recorded for the application.
    const application = await SellerApplication.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: { status, reviewerNote, approvedCategories, reviewedAt: new Date() } },
      { new: true, runValidators: true }
    )
      .select("ownerName businessName email phone businessType address legalBusinessName registrationType registrationNumber gstin productCategories approvedCategories yearsInBusiness warehouseAddress returnPolicy supportContact proofDocument website description reviewerNote status createdAt reviewedAt")
      .lean();

    if (!application) {
      const existing = await SellerApplication.findById(id).select("status").lean();
      if (!existing) {
        return res.status(404).json({ message: "Seller application not found." });
      }
      return res.status(409).json({
        message: "This application has already been reviewed and cannot be changed by this endpoint.",
        status: existing.status,
      });
    }

    let emailSent = true;
    try {
      const approved = status === "approved";
      const subject = approved ? "Your VISIONFORGE seller application is approved" : "Update on your VISIONFORGE seller application";
      const safeNote = reviewerNote.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
      const message = approved
        ? "Your seller application for <strong>" + escapeHtml(application.businessName) + "</strong> has been approved. You can now sign in to your seller account."
        : "After reviewing your application for <strong>" + escapeHtml(application.businessName) + "</strong>, we are unable to approve it at this time.";
      const text = approved
        ? "Hello " + application.ownerName + ",\n\nYour VISIONFORGE seller application for " + application.businessName + " has been approved. Sign in at https://visionforge-lemon.vercel.app/seller/login.\n\nVISIONFORGE"
        : "Hello " + application.ownerName + ",\n\nYour VISIONFORGE seller application for " + application.businessName + " was not approved at this time. Review note: " + reviewerNote + "\n\nVISIONFORGE";
      const html = sellerEmailTemplate({
        title: approved ? "Your seller application is approved" : "An update about your seller application",
        greeting: application.ownerName,
        message,
        details: approved ? "Status: <strong>Approved</strong>" : "Status: <strong>Not approved</strong><br/><br/>Review note: " + safeNote,
      });
      await sendTransactionalEmail({ to: application.email, subject, text, html });
    } catch (emailError) {
      emailSent = false;
      console.error("Seller decision email failed:", emailError.message);
    }

    return res.json({
      message: status === "approved"
        ? "Seller application approved. The seller can now sign in."
        : "Seller application rejected.",
      application,
      emailSent,
    });
  } catch (error) {
    console.error("Reviewing seller application failed:", error.message);
    return res.status(500).json({ message: "Unable to review this seller application right now." });
  }
});

module.exports = router;
