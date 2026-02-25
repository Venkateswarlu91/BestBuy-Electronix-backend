const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const OrderHistory = require("../models/OrderHistory");
const Product = require("../models/Product");
const { verifyToken, verifyRole } = require("../middleware/authMiddleware");


// ================= CUSTOMER: Place Order =================
router.post("/place", verifyToken, verifyRole("CUSTOMER"), async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Products cannot be empty" });
    }

    let totalAmount = 0;
    const validatedProducts = [];

    for (const item of products) {
      const quantity = Number(item.quantity || item.qty);

      if (!quantity || quantity <= 0) {
        return res.status(400).json({ message: "Invalid quantity" });
      }

      // 🔥 SUPPORT BOTH _id & productId
      let product = null;

      if (item._id) {
        product = await Product.findById(item._id);
      }

      if (!product && item.productId) {
        product = await Product.findOne({ productId: item.productId });
      }

      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      if (product.status !== "Visible") {
        return res.status(400).json({
          message: `${product.name} is not available`
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Only ${product.stock} left for ${product.name}`
        });
      }

      // Reduce stock
      product.stock -= quantity;
      await product.save();

      totalAmount += product.price * quantity;
validatedProducts.push({
  product: product._id,   // ✅ correct
  quantity,
  price: product.price
});
    }

    const order = new Order({
      customerName: req.user.name,
      customerEmail: req.user.email,
      products: validatedProducts,
      totalAmount,
      status: "Booked"
    });

    await order.save();

    res.status(201).json({
      message: "Order placed successfully",
      order
    });

  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ message: "Server error while placing order" });
  }
});


// ================= CUSTOMER: My Orders =================
router.get("/my-orders", verifyToken, verifyRole("CUSTOMER"), async (req, res) => {
  try {
    const orders = await Order.find({
      customerEmail: req.user.email
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


// ================= SALES LEAD =================
router.get("/sales-lead", verifyToken, verifyRole("SALES_LEAD"), async (req, res) => {
  const orders = await Order.find({ status: "Booked" }).sort({ createdAt: -1 });
  res.json(orders);
});

router.put("/sales-lead/update-status/:id",
  verifyToken,
  verifyRole("SALES_LEAD"),
  async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "Booked")
      return res.status(400).json({ message: "Invalid order state" });

    order.status = "Processing";
    order.products.forEach(p => p.status = "Processing");
    await order.save();

    res.json({ message: "Moved to Processing", order });
  }
);


// ================= PRODUCT LEAD =================
router.get(
  "/product-lead",
  verifyToken,
  verifyRole("PRODUCT_LEAD"),
  async (req, res) => {
    try {
      const orders = await Order.find({ status: "Processing" })
        .populate("products.product");   // ✅ ADD THIS

      res.json(orders);
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.put("/product-lead/update-status/:id",
  verifyToken,
  verifyRole("PRODUCT_LEAD"),
  async (req, res) => {

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status !== "Processing")
      return res.status(400).json({ message: "Invalid order state" });

    order.status = "Shipped";
    order.products.forEach(p => p.status = "Shipped");
    await order.save();

    res.json({ message: "Order shipped", order });
  }
);


// ================= CUSTOMER COMPLETE / RETURN =================
// ================= CUSTOMER COMPLETE / RETURN =================
router.put("/customer/update-status/:id",
  verifyToken,
  verifyRole("CUSTOMER"),
  async (req, res) => {

    const { status } = req.body;

    if (!["Completed", "Returned"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ message: "Order not found" });

    // Restore stock if returned
    if (status === "Returned") {
      for (const item of order.products) {
        const product = await Product.findById(item._id);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }
    }

    order.status = status;
    order.products.forEach(p => p.status = status);

    await order.save();

    res.json({ message: `Order marked as ${status}`, order });
  }
);


// ================= HISTORY =================
router.get("/history",
  verifyToken,
  verifyRole("CUSTOMER"),
  async (req, res) => {

    const history = await OrderHistory.find({
      customerEmail: req.user.email
    }).sort({ completedAt: -1 });

    res.json(history);
  }
);

// ================= CUSTOMER DELETE ORDER =================
router.delete("/delete/:id",
  verifyToken,
  verifyRole("CUSTOMER"),
  async (req, res) => {

    const order = await Order.findById(req.params.id);

    if (!order)
      return res.status(404).json({ message: "Order not found" });

    if (order.customerEmail !== req.user.email)
      return res.status(403).json({ message: "Unauthorized" });

    await Order.findByIdAndDelete(req.params.id);

    res.json({ message: "Order deleted successfully" });
  }
);

// ================= HISTORY For the product Lead=================

router.get(
  "/product-lead/history",
  verifyToken,
  verifyRole("PRODUCT_LEAD"),
  async (req, res) => {
    try {
      const history = await Order.find({
        status: { $in: ["Shipped", "Completed", "Returned"] }
      })
      .populate("products.product");  // ✅ ADD THIS

      res.json(history);
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }
);
module.exports = router;