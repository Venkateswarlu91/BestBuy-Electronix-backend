const mongoose = require("mongoose");

const productLeadSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
      required: true
    },
    role: {
      type: String,
      default: "PRODUCT_LEAD",
      enum: ["PRODUCT_LEAD"]
    }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ProductLead ||
  mongoose.model("ProductLead", productLeadSchema);