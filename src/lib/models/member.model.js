import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  fullName: String,
  lastName: String,
  email: { type: String, unique: true },
  phone: String,
  affiliation: String,
  password: String, // ⚠️ Should be hashed
  role: { type: String, enum: ["member", "admin"], default: "member" },
  billingName: String,
  billingAddress: String,
  createdAt: { type: Date, default: Date.now },
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },
});

export const Member =
  mongoose.models.Member || mongoose.model("Member", memberSchema);
