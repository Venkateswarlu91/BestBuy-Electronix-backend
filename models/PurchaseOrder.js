const mongoose = require("mongoose");

const purchaseOrderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true }, // auto-generated
  supplierName: { type: String, required: true },
  supplierAddress: { type: String, required: true },
  products: [
    {
      productId: { type: String, required: true },
      productName: { type: String, required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true }
    }
  ],
  status: { type: String, default: "On-order" }, // On-order, Received, Cancelled
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("PurchaseOrder", purchaseOrderSchema);