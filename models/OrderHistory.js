const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  status: { type: String, default: "Booked" } // Product-level status
});

const OrderHistorySchema = new mongoose.Schema(
  {
    originalOrderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    status: { type: String, required: true }, // Completed / Returned
    products: [ProductSchema],
    completedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("OrderHistory", OrderHistorySchema);