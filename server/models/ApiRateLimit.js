const mongoose = require("mongoose");

const apiRateLimitSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, maxlength: 128 },
  count: { type: Number, required: true, min: 0 },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });

apiRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("ApiRateLimit", apiRateLimitSchema);
