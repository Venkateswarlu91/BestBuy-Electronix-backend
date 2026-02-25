const express = require("express");
const router = express.Router();
const ProductLeadOrder = require("../models/ProductLeadOrder");
const { verifyToken, verifyRole } = require("../middleware/authMiddleware");

/* =====================================================
   PRODUCT LEAD - VIEW ALL RECEIVED ORDERS
===================================================== */
router.get(
  "/orders",
  verifyToken,
  verifyRole("PRODUCT_LEAD"),
  async (req, res) => {
    try {
      const orders = await ProductLeadOrder.find()
        .sort({ createdAt: -1 });

      res.status(200).json(orders);

    } catch (err) {
      console.error("FETCH PRODUCT LEAD ORDERS ERROR:", err);
      res.status(500).json({
        message: "Server error while fetching product lead orders"
      });
    }
  }
);

/* =====================================================
   PRODUCT LEAD - DELETE ORDER (Optional)
===================================================== */
router.delete(
  "/orders/:id",
  verifyToken,
  verifyRole("PRODUCT_LEAD"),
  async (req, res) => {
    try {
      const order = await ProductLeadOrder.findByIdAndDelete(req.params.id);

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json({ message: "Order deleted successfully" });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* =====================================================
   PRODUCT LEAD - MARK AS PROCESSED (Optional Advanced)
===================================================== */
router.put(
  "/orders/:id/process",
  verifyToken,
  verifyRole("PRODUCT_LEAD"),
  async (req, res) => {
    try {
      const order = await ProductLeadOrder.findById(req.params.id);

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      order.status = "Processed";
      await order.save();

      res.json({
        message: "Order marked as processed",
        order
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;