const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    productType: { type: String, required: true },
    productCategory: { type: String, required: true },
    catalogType: { type: String, required: true },
    color: { type: String, required: true },
    material: { type: String, required: true },
    price: { type: Number, required: true },
    postalCode: { type: String, required: true },
    stock: { type: Number, required: true, default: 0 },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Visible", "Invisible"],
      default: "Visible",
    },
    onOrder: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 10 },
    damaged: { type: Number, default: 0 },
    shrinkage: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Product || mongoose.model("Product", productSchema);