const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
  }
});

const orderSchema = new mongoose.Schema(
  {
    customerName: String,
    customerEmail: String,
    products: [orderItemSchema],
    totalAmount: Number,
    status: {
      type: String,
      enum: ["Booked", "Processing", "Shipped", "Completed", "Returned"],
      default: "Booked"
    }
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Order || mongoose.model("Order", orderSchema);